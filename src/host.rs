use crate::{
    Result,
    lnbits::extension::{host as wit, utils_lightning as lightning},
};
use serde::{Serialize, de::DeserializeOwned};
use serde_json::{Value, json};

pub fn id(prefix: &str) -> String {
    wit::random_id(&wit::RandomIdRequest {
        prefix: prefix.into(),
    })
    .id
}

pub fn now() -> u64 {
    wit::now().timestamp
}

pub fn get<T: DeserializeOwned>(table: &str, id: &str) -> Result<T> {
    let row = wit::storage_get(&wit::StorageGetRequest {
        table: table.into(),
        id: id.into(),
    });
    serde_json::from_str(&row.data_json.ok_or("Record not found.")?)
        .map_err(|_| "Invalid stored row.")
}

pub fn set(table: &str, row: &impl Serialize) -> Result<()> {
    let data_json = serde_json::to_string(row).map_err(|_| "Invalid row.")?;
    if !wit::storage_set(&wit::StorageSetRequest {
        table: table.into(),
        data_json,
    })
    .ok
    {
        return Err("Could not save record.");
    }
    Ok(())
}

pub fn remove(table: &str, id: &str) -> Result<()> {
    if !wit::storage_delete(&wit::StorageDeleteRequest {
        table: table.into(),
        id: id.into(),
    })
    .ok
    {
        return Err("Could not delete record.");
    }
    Ok(())
}

pub fn list<T: DeserializeOwned>(table: &str, filters: Value) -> Result<Vec<T>> {
    let mut rows = Vec::new();
    loop {
        let page = wit::storage_get_paginated(&wit::StoragePaginatedRequest {
            table: table.into(),
            filters_json: filters.to_string(),
            search: String::new(),
            search_fields: vec![],
            sort_by: "id".into(),
            descending: false,
            limit: 200,
            offset: rows.len() as u32,
        });
        let batch: Vec<T> = serde_json::from_str(&page.rows_json).map_err(|_| "Invalid page.")?;
        let empty = batch.is_empty();
        rows.extend(batch);
        if rows.len() as u64 >= page.total {
            return Ok(rows);
        }
        if empty {
            return Err("Incomplete page.");
        }
    }
}

pub fn wallets() -> Vec<Value> {
    wit::list_user_wallets(&wit::WalletsRequest { wallet_type: None })
        .wallets
        .into_iter()
        .filter(|w| w.receiving_ready && matches!(w.wallet_type.as_str(), "lightning"))
        .map(|w| json!({"value":w.id,"label":w.name}))
        .collect()
}

pub fn invoice(
    source: &str,
    amount: u64,
    currency: &str,
    memo: &str,
) -> Result<(String, String, u64)> {
    let inv = wit::create_invoice_public(&wit::InvoicePublicRequest {
        source_id: source.into(),
        amount: amount as f64,
        currency: currency.into(),
        memo: memo.into(),
        extra: vec![],
        description_hash: None,
        unhashed_description: None,
    });
    let request = lightning::Bolt11Request {
        bolt11: inv.payment_request,
    };
    if lightning::invoice_payment_hash(&request).payment_hash != inv.payment_hash {
        return Err("Invoice hash mismatch.");
    }
    let msat = lightning::invoice_amount_msat(&request)
        .amount_msat
        .filter(|n| *n > 0 && *n <= i64::MAX as u64)
        .ok_or("Missing invoice amount.")?;
    if currency == "sat" && Some(msat) != amount.checked_mul(1000) {
        return Err("Invoice amount mismatch.");
    }
    Ok((inv.payment_hash, request.bolt11, msat))
}

pub fn status(hash: &str, source: &str) -> wit::InvoiceStatusResponse {
    wit::invoice_status(&wit::InvoiceStatusRequest {
        payment_hash: hash.into(),
        source_id: source.into(),
    })
}

pub fn ensure_job() -> Result<()> {
    use crate::lnbits::extension::scheduler as jobs;
    let list = jobs::list_schedules(&jobs::ListRequest {
        scope: "user".into(),
        limit: 100,
        offset: 0,
    });
    let jobs: Vec<Value> =
        serde_json::from_str(&list.schedules_json).map_err(|_| "Invalid schedule list.")?;
    if let Some(job) = jobs.iter().find(|j| j["handler"] == "draw") {
        if job["enabled"] != true {
            return Err("Enable the paused pool schedule first.");
        }
        return Ok(());
    }
    jobs::set_schedule(&jobs::Settings {
        id: None,
        handler: "draw".into(),
        cron_expression: "* * * * *".into(),
        timezone: "UTC".into(),
        payload_json: "{}".into(),
        enabled: true,
        scope: "user".into(),
    });
    Ok(())
}

pub fn exists(table: &str, id: &str) -> bool {
    wit::storage_get(&wit::StorageGetRequest {
        table: table.into(),
        id: id.into(),
    })
    .data_json
    .is_some()
}

pub fn random() -> Result<u64> {
    let value =
        lightning::random_secret_and_hash(lightning::RandomSecretAndHashRequest { length: 32 });
    u64::from_str_radix(value.hash.get(..16).ok_or("Missing entropy.")?, 16)
        .map_err(|_| "Invalid entropy.")
}

pub fn offer(wallet: &str, address: &str, sats: u64) -> Result<(String, String)> {
    let response = wit::pay_lnurl(&wit::PayLnurlRequest {
        wallet_id: wallet.into(),
        lnurl: address.into(),
        amount: sats as f64,
        currency: "sat".into(),
        comment: None,
        description: String::new(),
        max_sat: Some(sats),
        extra: vec![],
        fetch_only: true,
    });
    let bolt11 = response
        .payment_request
        .filter(|_| response.ok)
        .ok_or("No invoice. Check the wallet grant and destination.")?;
    let request = lightning::Bolt11Request { bolt11 };
    if lightning::invoice_amount_msat(&request).amount_msat != sats.checked_mul(1000) {
        return Err("Wrong invoice amount.");
    }
    let hash = lightning::invoice_payment_hash(&request).payment_hash;
    if exists("tickets", &hash) || exists("outgoing", &hash) {
        return Err("Duplicate payment hash.");
    }
    Ok((request.bolt11, hash))
}
