# Sat Pool 0.1.3

A Rust WASM migration of [Satspot](https://github.com/lnbits/satspot). Create timed pools, share a public ticket page and pay the winner by Lightning address. Payouts need a separate background wallet grant. As in Satspot, 2% of the fee rounded down supports LNbits.

Approve the ext.storage.transaction permission. The scheduler reads settled tickets and commits the draw together. Each payout is reserved with its unique invoice hash before the wallet is called. An interrupted submission still requires reconciliation.

This patch raises the minimum LNbits version to **1.8.0-rc1** for transactional draws and payment status checks. Tested against core [b8e160f74](https://github.com/lnbits/lnbits/commit/b8e160f74de0118bc2e0e25f7b905000c059d0a8). Download `satpool-0.1.3.zip` and verify it against `SHA256SUMS`. Existing Python data is not imported.
