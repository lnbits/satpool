use crate::{
    Result,
    host::*,
    lnbits::extension::{host as wit, utils_lnurl},
    model::*,
    parse,
};
use serde_json::{Value, json};

pub fn list_wallets(_: Value) -> Result {
    Ok(json!(wallets()))
}
pub fn pools(_: Value) -> Result {
    let all = list::<Pool>("pools", json!({}))?;
    let rows = all
        .iter()
        .map(|p| details(p, true))
        .collect::<Result<Vec<_>>>()?;
    Ok(json!(rows))
}
pub fn create_pool(v: Value) -> Result {
    let input: Create = parse(v)?;
    let created_at = now();
    input.validate(&wallets(), created_at)?;
    ensure_job()?;
    let p = Pool {
        id: id("pool"),
        wallet: input.wallet,
        name: input.name,
        buy_in: input.buy_in,
        haircut: input.haircut,
        closing_date: input.closing_date,
        created_at,
        state: json!(State::Open).to_string(),
    };
    set("pools", &p)?;
    details(&p, true)
}
pub fn delete_pool(v: Value) -> Result {
    let p = pool(&v)?;
    let tickets = tickets(&p.id)?;
    if !state(&p)?.finished() && tickets.iter().any(|t| !t.failed) {
        return Err("Resolve open tickets and payouts before deletion.");
    }
    for ticket in tickets {
        remove("tickets", &ticket.id)?
    }
    remove("pools", &p.id)?;
    Ok(Value::Null)
}
pub fn display(v: Value) -> Result {
    details(&pool(&v)?, false)
}
pub fn join(v: Value) -> Result {
    let p = pool(&v)?;
    if now() >= p.closing_date || state(&p)? != State::Open {
        return Err("Game closed.");
    }
    let address = key(&v, "ln_address")?.trim().to_ascii_lowercase();
    if address.contains([',', ' ', '/', '?', '#'])
        || address.split('@').count() != 2
        || address.starts_with('@')
        || address.ends_with('@')
    {
        return Err("Invalid Lightning address.");
    }
    let limits = utils_lnurl::resolve(&utils_lnurl::ResolveRequest {
        lnurl: address.clone(),
    });
    let minimum = payouts(p.buy_in, 1, p.haircut)?.0;
    let maximum = payouts(
        p.buy_in,
        tickets(&p.id)?.iter().filter(|t| !t.failed).count() as u64 + 1,
        p.haircut,
    )?
    .0;
    if limits.min_sendable_msat > minimum * 1000 || limits.max_sendable_msat < maximum * 1000 {
        return Err("Address cannot accept the prize.");
    }
    if now() >= p.closing_date {
        return Err("Game closed.");
    }
    let (id, pr, _) = invoice(&p.id, p.buy_in, "sat", &format!("Sat Pool {}", p.name))?;
    if exists("tickets", &id) || exists("outgoing", &id) {
        return Err("Duplicate invoice.");
    }
    let t = Ticket {
        id,
        pool: p.id,
        address,
        paid: false,
        failed: false,
    };
    set("tickets", &t)?;
    Ok(json!({"payment_hash":t.id,"payment_request":pr}))
}
pub fn check(v: Value) -> Result {
    let p = pool(&v)?;
    let mut t: Ticket = get("tickets", key(&v, "hash")?)?;
    settle(&p, &mut t)?;
    Ok(json!({"paid":t.paid,"failed":t.failed}))
}
pub fn record_payment(v: Value) -> Result {
    let mut t: Ticket = get("tickets", key(&v, "paymentHash")?)?;
    let p: Pool = get("pools", &t.pool)?;
    if v["extension"] != "satpool"
        || v["status"] != "success"
        || v["pending"] != false
        || v["amount"] != p.buy_in * 1000
        || v["walletId"] != p.wallet
        || v["extra"]["source_id"] != p.id
    {
        return Err("Unrelated payment event.");
    }
    settle(&p, &mut t)?;
    Ok(json!({"paid":t.paid}))
}

pub fn draw(_: Value) -> Result {
    let time = now();
    let mut processed = 0;
    for mut p in list::<Pool>("pools", json!({}))?
        .into_iter()
        .filter(|p| time >= p.closing_date)
    {
        let mut current = state(&p)?;
        if current.finished() {
            continue;
        }
        if current == State::Open {
            let mut rows = tickets(&p.id)?;
            // Retain every invoice issued before closing. A delayed or missed
            // callback cannot exclude a player, even after a server restart.
            for t in rows.iter_mut().filter(|t| !t.paid && !t.failed).take(30) {
                settle(&p, t)?;
            }
            current = transaction(|tx| {
                p = get_in("pools", &p.id, Some(tx))?;
                let saved = state(&p)?;
                if saved != State::Open {
                    return Ok(saved);
                }
                let tickets = list_in("tickets", json!({"pool":p.id}), Some(tx))?;
                let drawn = select(&p, &tickets, random()?)?;
                if drawn != State::Open {
                    persist_in(&mut p, &drawn, Some(tx))?;
                }
                Ok(drawn)
            })?;
            if current == State::Open {
                continue;
            }
        }
        if let Some((address, amount, Transfer::Ready)) = current.transfer() {
            let Ok((bolt11, hash)) = offer(&p.wallet, address, amount) else {
                continue;
            };
            // The invoice fetch is outside the lock. Recheck both the
            // obligation and its hash before making the wallet call.
            let address = address.to_owned();
            current = transaction(|tx| {
                let mut pool: Pool = get_in("pools", &p.id, Some(tx))?;
                let mut saved = state(&pool)?;
                if saved != current || pool.wallet != p.wallet {
                    return Err("Pool changed while fetching invoice.");
                }
                if exists_in("tickets", &hash, Some(tx)) || exists_in("outgoing", &hash, Some(tx)) {
                    return Err("Duplicate payment hash.");
                }
                saved.claim(&address, amount, &hash)?;
                set_in("outgoing", &json!({"id":hash,"pool":pool.id}), Some(tx))?;
                persist_in(&mut pool, &saved, Some(tx))?;
                Ok(saved)
            })?;
            let result = wit::pay_invoice(&wit::PayInvoiceRequest {
                wallet_id: p.wallet.clone(),
                payment_request: bolt11,
                max_sat: Some(amount),
                description: format!("Sat Pool {}", p.name),
                extra: vec![("pool".into(), p.id.clone())],
            });
            if let Some(returned) = result.payment_hash {
                let (_, _, stage) = current.transfer().ok_or("Missing payout.")?;
                stage.confirm(
                    &returned,
                    result.ok && result.success,
                    result.pending,
                    result.status.as_deref() == Some("failed"),
                    result.amount_msat,
                    amount,
                )?;
                persist(&mut p, &current)?;
            }
        }
        processed += 1;
    }
    Ok(json!({"processed":processed}))
}

pub fn reconcile(v: Value) -> Result {
    let mut p = pool(&v)?;
    let mut current = state(&p)?;
    let (_, amount, stage) = current.transfer().ok_or("No pending payout.")?;
    let Transfer::Submitted { hash } = stage else {
        return Err("No pending payout.");
    };
    let status = wit::refresh_payment(&wit::RefreshPaymentRequest {
        wallet_id: p.wallet.clone(),
        checking_id: hash.clone(),
    });
    stage.confirm(
        &status.payment_hash,
        status.success,
        status.pending,
        status.status == "failed",
        status.amount_msat,
        amount,
    )?;
    persist(&mut p, &current)?;
    details(&p, true)
}

fn details(p: &Pool, owner: bool) -> Result {
    let state = state(p)?;
    let players = tickets(&p.id)?
        .into_iter()
        .filter(|t| t.paid)
        .map(|t| t.address)
        .collect::<Vec<_>>();
    let (pot, _) = payouts(p.buy_in, players.len() as u64, p.haircut)?;
    let winner = match &state {
        State::Drawn {
            winner,
            payout: Transfer::Paid { .. },
            ..
        } => Some(winner.as_str()),
        State::Empty => Some("No players"),
        _ => None,
    };
    let mut row = json!({"id":p.id,"name":p.name,"closing_date":p.closing_date,"buy_in":p.buy_in,"haircut":p.haircut,"closed":now()>=p.closing_date,"completed":winner.is_some(),"winner":winner,"pot":pot});
    if owner {
        row["wallet"] = json!(p.wallet);
        row["created_at"] = json!(p.created_at);
        row["players"] = json!(players);
        row["state"] = json!(state);
    }
    Ok(row)
}

fn key<'a>(v: &'a Value, k: &str) -> Result<&'a str> {
    v[k].as_str()
        .filter(|s| !s.is_empty() && s.len() <= 254)
        .ok_or("Missing identifier.")
}
fn pool(v: &Value) -> Result<Pool> {
    get("pools", key(v, "pool")?)
}
fn tickets(id: &str) -> Result<Vec<Ticket>> {
    list("tickets", json!({"pool":id}))
}
fn state(p: &Pool) -> Result<State> {
    serde_json::from_str(&p.state).map_err(|_| "Invalid pool state.")
}
fn persist(p: &mut Pool, state: &State) -> Result<()> {
    persist_in(p, state, None)
}
fn persist_in(p: &mut Pool, state: &State, tx: Option<&str>) -> Result<()> {
    p.state = serde_json::to_string(state).map_err(|_| "Invalid pool state.")?;
    set_in("pools", p, tx)
}
fn settle(p: &Pool, t: &mut Ticket) -> Result<()> {
    if t.pool != p.id {
        return Err("Unrelated ticket.");
    }
    if !t.paid && !t.failed {
        let inv = status(&t.id, &p.id);
        if t.update(inv.paid, inv.pending, inv.failed, inv.amount_msat, p.buy_in)? {
            set("tickets", t)?
        }
    }
    Ok(())
}
