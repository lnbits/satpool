use crate::Result;
use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Deserialize)]
pub struct Create {
    pub wallet: String,
    pub name: String,
    pub buy_in: u64,
    pub closing_date: u64,
    #[serde(default)]
    pub haircut: u8,
}
impl Create {
    pub fn validate(&self, wallets: &[Value], now: u64) -> Result<()> {
        if !wallets.iter().any(|w| w["value"] == self.wallet) {
            return Err("Select an owned Lightning wallet.");
        }
        if self.name.trim().is_empty() || self.name.len() > 128 {
            return Err("Enter a name of at most 128 bytes.");
        }
        if self.haircut > 50 {
            return Err("Haircut must be between 0 and 50.");
        }
        if self.closing_date <= now || self.closing_date > 253402300799 {
            return Err("Enter a valid future closing date.");
        }
        if payouts(self.buy_in, 1, self.haircut)?.0 == 0 {
            return Err("Buy-in after fees must be at least one sat.");
        }
        Ok(())
    }
}

#[derive(Serialize, Deserialize)]
pub struct Pool {
    pub id: String,
    pub wallet: String,
    pub name: String,
    pub buy_in: u64,
    pub haircut: u8,
    pub closing_date: u64,
    pub created_at: u64,
    pub state: String,
}

#[derive(Serialize, Deserialize)]
pub struct Ticket {
    pub id: String,
    pub pool: String,
    pub address: String,
    pub paid: bool,
    pub failed: bool,
}
impl Ticket {
    pub fn update(
        &mut self,
        paid: bool,
        pending: bool,
        failed: bool,
        msat: i64,
        price: u64,
    ) -> Result<bool> {
        if self.paid || self.failed {
            return Ok(false);
        }
        if !paid && pending && !failed {
            return Ok(false);
        }
        if failed && !pending && !paid {
            self.failed = true;
            return Ok(true);
        }
        if !paid || pending || failed || msat <= 0 || Some(msat as u64) != price.checked_mul(1000) {
            return Err("Inconsistent payment status.");
        }
        self.paid = true;
        Ok(true)
    }
}

#[derive(Serialize, Deserialize, PartialEq, Eq, Clone, Debug)]
#[serde(rename_all = "snake_case")]
pub enum Transfer {
    Ready,
    Submitted { hash: String },
    Paid { hash: String },
    Failed { hash: String },
}
impl Transfer {
    pub fn confirm(
        &mut self,
        hash: &str,
        success: bool,
        pending: bool,
        failed: bool,
        amount_msat: u64,
        expected_sat: u64,
    ) -> Result<()> {
        let Self::Submitted { hash: original } = self else {
            return Err("Payout is not awaiting reconciliation.");
        };
        if original != hash || expected_sat.checked_mul(1000) != Some(amount_msat) {
            return Err("Unrelated payout.");
        }
        if success && !pending && !failed {
            *self = Self::Paid { hash: hash.into() };
        }
        if failed && !pending && !success {
            *self = Self::Failed { hash: hash.into() };
        }
        Ok(())
    }
}

#[derive(Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum State {
    Open,
    Empty,
    Drawn {
        winner: String,
        prize: u64,
        tribute: u64,
        payout: Transfer,
        support: Transfer,
    },
}
impl State {
    pub fn claim(&mut self, recipient: &str, sats: u64, hash: &str) -> Result<()> {
        let (address, amount, stage) = self.transfer().ok_or("Missing payout.")?;
        if address != recipient
            || amount != sats
            || *stage != Transfer::Ready
            || hash.len() != 64
            || !hash.bytes().all(|c| c.is_ascii_hexdigit())
        {
            return Err("Invalid payout claim.");
        }
        *stage = Transfer::Submitted {
            hash: hash.to_owned(),
        };
        Ok(())
    }
    pub fn finished(&self) -> bool {
        match self {
            Self::Open => false,
            Self::Empty => true,
            Self::Drawn {
                payout,
                tribute,
                support,
                ..
            } => {
                matches!(payout, Transfer::Paid { .. })
                    && (*tribute == 0 || matches!(support, Transfer::Paid { .. }))
            }
        }
    }
    pub fn transfer(&mut self) -> Option<(&str, u64, &mut Transfer)> {
        if let Self::Drawn {
            winner,
            prize,
            tribute,
            payout,
            support,
        } = self
        {
            if !matches!(payout, Transfer::Paid { .. }) {
                return Some((winner, *prize, payout));
            }
            if *tribute > 0 && !matches!(support, Transfer::Paid { .. }) {
                return Some(("lnbits@nostr.com", *tribute, support));
            }
        }
        None
    }
}

// One ticket per paid invoice. Work in integers to retain Python's floor of
// the net pot and its two consecutive floors on the tribute.
pub fn payouts(price: u64, count: u64, haircut: u8) -> Result<(u64, u64)> {
    let gross = price
        .checked_mul(count)
        .filter(|n| *n <= 2_100_000_000_000_000)
        .ok_or("Pot exceeds safe limits.")?;
    if haircut > 50 {
        return Err("Invalid fee.");
    }
    let fee = gross * u64::from(haircut);
    Ok(((gross * 100 - fee) / 100, (fee / 100) * 2 / 100))
}

pub fn select(pool: &Pool, tickets: &[Ticket], random: u64) -> Result<State> {
    if tickets.iter().any(|t| !t.paid && !t.failed) {
        return Ok(State::Open);
    }
    let players = tickets.iter().filter(|t| t.paid).collect::<Vec<_>>();
    let n = players.len() as u64;
    if n == 0 {
        return Ok(State::Empty);
    }
    // Rejection sampling keeps selection uniform even for non-powers of two.
    if random < n.wrapping_neg() % n {
        return Ok(State::Open);
    }
    let winner = players[(random % n) as usize].address.clone();
    let (prize, tribute) = payouts(pool.buy_in, n, pool.haircut)?;
    Ok(State::Drawn {
        winner,
        prize,
        tribute,
        payout: Transfer::Ready,
        support: Transfer::Ready,
    })
}
