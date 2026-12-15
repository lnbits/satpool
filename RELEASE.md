# Sat Pool 0.1.2

A Rust WASM migration of [Satspot](https://github.com/lnbits/satspot). Create timed pools, share a public ticket page and pay the winner by Lightning address. Payouts need a separate background wallet grant. As in Satspot, 2% of the fee rounded down supports LNbits.

Approve the new ext.storage.transaction permission. The scheduler now reads settled tickets and commits the draw together. Each payout is reserved with its unique invoice hash before the wallet is called. An interrupted submission still requires reconciliation.

Requires LNbits [dev 2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d](https://github.com/lnbits/lnbits/commit/2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d). The published v1.7.1 lacks required host APIs. Download `satpool-0.1.2.zip` and verify it against `SHA256SUMS`. Existing Python data is not imported.
