use crate::{model::*, parse};
use serde_json::json;
fn pool() -> Pool {
    Pool {
        id: "one".into(),
        wallet: "alice".into(),
        name: "Draw".into(),
        buy_in: 1000,
        haircut: 5,
        created_at: 10,
        closing_date: 60,
        state: json!(State::Open).to_string(),
    }
}
fn ticket(id: &str) -> Ticket {
    Ticket {
        id: id.into(),
        pool: "one".into(),
        address: format!("{id}@example.invalid"),
        paid: false,
        failed: false,
    }
}
#[test]
fn validate_creation() {
    let mut p: Create = parse(json!(pool())).unwrap();
    let wallet = [json!({"value":"alice"})];
    assert!(p.validate(&wallet, 10).is_ok());
    assert!(p.validate(&wallet, 60).is_err());
    assert!(p.validate(&[], 10).is_err());
    p.haircut = 51;
    assert!(p.validate(&wallet, 10).is_err());
    p.haircut = 50;
    p.buy_in = 1;
    assert!(p.validate(&wallet, 10).is_err())
}
#[test]
fn net_floors_and_limits() {
    assert_eq!(payouts(101, 1, 1), Ok((99, 0)));
    assert_eq!(payouts(101, 2, 50), Ok((101, 2)));
    assert_eq!(payouts(1000, 3, 5), Ok((2850, 3)));
    assert!(payouts(u64::MAX, 2, 1).is_err());
    assert!(payouts(1, 1, 51).is_err());
}
#[test]
fn verify_settlement() {
    let mut ticket = ticket("first");
    assert!(ticket.update(true, false, false, 999999, 1000).is_err());
    assert!(!ticket.update(false, true, false, 1000000, 1000).unwrap());
    assert!(ticket.update(true, false, false, 1000000, 1000).unwrap());
    assert!(!ticket.update(true, false, false, 1000000, 1000).unwrap());
    assert!(ticket.paid)
}
#[test]
fn wait_for_unconfirmed_tickets() {
    let first = ticket("first");
    let mut second = ticket("second");
    second.paid = true;
    assert!(matches!(
        select(&pool(), &[first, second], 9),
        Ok(State::Open)
    ));
    assert!(matches!(select(&pool(), &[], 9), Ok(State::Empty)));
}
#[test]
fn exclude_failed_tickets() {
    let mut first = ticket("first");
    first.failed = true;
    let mut second = ticket("second");
    second.paid = true;
    let state = select(&pool(), &[first, second], 0).unwrap();
    let mut restored: State = parse(json!(state)).unwrap();
    let (address, amount, stage) = restored.transfer().unwrap();
    assert_eq!(address, "second@example.invalid");
    assert_eq!(amount, 950);
    assert_eq!(*stage, Transfer::Ready)
}
#[test]
fn ambiguous_payment_is_never_reissued() {
    let mut stage = Transfer::Submitted { hash: "h".into() };
    stage.confirm("h", false, true, false, 1000, 1).unwrap();
    assert!(stage.confirm("other", true, false, false, 1000, 1).is_err());
    assert!(stage.confirm("h", true, false, false, 2000, 1).is_err());
    assert!(matches!(stage, Transfer::Submitted { .. }));
    stage.confirm("h", true, false, false, 1000, 1).unwrap();
    assert!(stage.confirm("h", true, false, false, 1000, 1).is_err());
    assert!(matches!(stage, Transfer::Paid { .. }))
}
#[test]
fn tribute_after_prize() {
    let mut state = State::Drawn {
        winner: "first".into(),
        prize: 950,
        tribute: 1,
        payout: Transfer::Submitted { hash: "h".into() },
        support: Transfer::Ready,
    };
    let (address, amount, payout) = state.transfer().unwrap();
    assert_eq!(address, "first");
    payout
        .confirm("h", true, false, false, 950000, amount)
        .unwrap();
    assert!(!state.finished());
    let (address, amount, support) = state.transfer().unwrap();
    assert_eq!(address, "lnbits@nostr.com");
    assert_eq!(amount, 1);
    *support = Transfer::Paid { hash: "x".into() };
    assert!(state.finished());
    assert!(state.transfer().is_none())
}

#[test]
fn failed_payment_requires_owner_review() {
    let mut stage = Transfer::Submitted {
        hash: "pending".into(),
    };
    stage
        .confirm("pending", false, false, true, 1000, 1)
        .unwrap();
    assert!(matches!(stage, Transfer::Failed { .. }));
    assert!(
        stage
            .confirm("pending", true, false, false, 1000, 1)
            .is_err()
    );
}

#[test]
fn payout_claim_is_bound_and_survives_reload() {
    let mut t = ticket("first");
    t.paid = true;
    let mut draw = select(&pool(), &[t], 1).unwrap();
    let hash = "a".repeat(64);
    assert!(draw.claim("other@example.invalid", 950, &hash).is_err());
    assert!(draw.claim("first@example.invalid", 949, &hash).is_err());
    assert!(draw.claim("first@example.invalid", 950, "").is_err());
    draw.claim("first@example.invalid", 950, &hash).unwrap();
    let mut resumed: State = serde_json::from_str(&serde_json::to_string(&draw).unwrap()).unwrap();
    assert!(
        resumed
            .claim("first@example.invalid", 950, &"b".repeat(64))
            .is_err()
    );
    assert_eq!(*resumed.transfer().unwrap().2, Transfer::Submitted { hash });
}
