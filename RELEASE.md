# Sat Pool 0.1.1

A Rust WASM migration of [Satspot](https://github.com/lnbits/satspot). Create timed pools, share a public ticket page and pay the winner by Lightning address. Payouts need a separate background wallet grant. As in Satspot, 2% of the fee rounded down supports LNbits.

This patch keeps the payout address fixed while requesting an invoice and shows it beside the QR code. Delayed responses from a closed dialog cannot clear a new entry or stop the new invoice's payment notifications. Each paid invoice still buys a separate ticket. No schema or permission changes.

Requires LNbits [dev d6c8ec177a5409874459ceaccc9b675a5bf65cfd](https://github.com/lnbits/lnbits/commit/d6c8ec177a5409874459ceaccc9b675a5bf65cfd). The published v1.7.1 lacks required host APIs. Download `satpool-0.1.1.zip` and verify it against `SHA256SUMS`. Existing Python data is not imported.
