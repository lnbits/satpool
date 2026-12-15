# Sat Pool

> This extension is a Rust WASM migration of the original [Satspot](https://github.com/lnbits/satspot) LNbits extension by arcbtc.

Host a timed draw. Each paid Lightning invoice adds a ticket to the pool. The winner receives the pot less the registration fee at their Lightning address.

## Installation and compatibility

Use LNbits dev [2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d](https://github.com/lnbits/lnbits/commit/2b9cbbbd4a6a179c1669b3efc7d209251c32fa5d), the earliest build verified here. Its version string is 1.7.1. **The published v1.7.1 lacks required APIs.** Use the pinned dev build until a stable release supports synchronized exports, owner context and source-scoped invoice status.

1. Download `satpool-0.1.2.zip` and `SHA256SUMS` from the [release](https://github.com/lnbits/satpool/releases/tag/v0.1.2). Run `sha256sum -c SHA256SUMS` in the same folder.
2. On the pinned LNbits build, extract the archive to the configured `LNBITS_WASM_EXTENSIONS_PATH` so it contains `satpool/config.json`. Restart LNbits. If using a compatible WASM manifest, install through Extensions and approve the listed permissions instead.
3. Enable **Sat Pool** for your user. This is a fresh installation with its own storage. It does not import Python extension data.

## Hosting a draw

1. Open **Create satspot game**. Select a dedicated Lightning wallet, date and time, buy-in in sats, and a fee from 0 to 50%. Keep enough funds available for routing fees.
2. Review the LNbits background payment prompt. The selected wallet requires external destinations. Set a per-payment cap that covers the expected prize. The cap applies to individual transfers and does not limit total spending.
3. Share the game link. Players enter a Lightning address and pay the QR invoice. Each ticket belongs to a verified invoice, including multiple paid entries from one address. The public page shows the current pot and, after confirmed payout, the winning address. The full player list is private to the owner.
4. Use the group icon to inspect the player list, payout status and wallet permissions. You can export the list of pools to CSV. Remove a pool after all payments have been resolved.

![Pool dashboard](docs/satpool-1440-admin.png)
![Public game](docs/satpool-1440-public.png)
<img src="docs/satpool-390-public.png" alt="Mobile public game in dark mode" width="300">

## Payout behavior and limitations

A user schedule runs every minute. Closing ends new entries. To avoid excluding a paid player, the draw waits for previously issued invoices to settle or fail. An unresolved invoice may delay the draw. Every join creates a fresh invoice. The address is locked while that request is in flight and appears alongside the QR code. Check it before paying. Closing a QR dialog stops its status checks. It does not cancel the underlying invoice. If you enter again or change the address, only pay the intended invoice. Each paid ticket has an equal chance using host randomness. The winning ticket is saved before attempting any payout.

The prize is the net pot rounded down to whole sats. As in Satspot, a separate transfer to `lnbits@nostr.com` supports LNbits with 2% of the fee. The fee and then the support transfer are rounded down to whole sats. A zero support payment is skipped.

A **ready** payment has no accepted invoice yet. Check the recipient, available balance and wallet permission limit. The schedule can request a fresh invoice. A **submitted** payment has a saved payment hash and is never automatically sent a second time. Use **Check payment** to reconcile it with the wallet. If the server stopped immediately before submission, or the payment failed, check the wallet history and settle an outstanding obligation manually only after confirming the payment did not go through. The pool remains available for review. The extension cannot guarantee automatic recovery across a crash between storage and a host payment.

The LNbits sandbox places dialogs below the host header and scrolls inside the extension on small displays.

## Permissions

| Permission | Purpose |
| --- | --- |
| `ext.storage.read`, `ext.storage.write` | Read and update owner-scoped games, tickets and payout records. |
| `ext.storage.transaction` | Commit the draw and reserve each payout with its unique invoice hash. |
| `wallet.list` | Select a Lightning wallet owned by the organizer. |
| `wallet.create_invoice_public` | Create buy-in invoices for the selected pool only. |
| `wallet.invoice_status` | Verify each settlement against the pool and expected amount. |
| `utils.basic` | Decode invoices and obtain entropy for the draw. |
| `wallet.pay_invoice` | Allow LNURL resolution for Lightning address validation. |
| `wallet.pay_invoice_background` | With a separate wallet grant, pay the winner and support transfer. |
| `wallet.payments.refresh` | Let the owner check a submitted transfer. |
| `scheduler.user` | Run one per-user draw handler once a minute. |

## Development

Use Rust 1.96.1, Node.js 24, Python 3.12 and uv. Set `LNBITS_CORE_PATH` to a clean checkout of the above core commit. Set `LNBITS_REGISTRY_PATH` to a checkout of [lnbits-extensions-wasm](https://github.com/lnbits/lnbits-extensions-wasm/tree/f8fc89e69dd1ee6c6a90f42f33405ddf7cf25687) at f8fc89e69dd1ee6c6a90f42f33405ddf7cf25687. Use absolute paths.

```sh
rustup toolchain install 1.96.1 --profile minimal --component rustfmt,clippy --target wasm32-wasip2
export RUSTUP_TOOLCHAIN=1.96.1
(cd "$LNBITS_CORE_PATH" && uv sync --locked && npm ci && npx playwright install chromium)
export PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
npm ci --ignore-scripts
make check
make build
make package
make test-integration
```

`make check` checks formatting, runs Clippy on native and WASM code and runs Rust unit tests. Edit templates under `dev/templates` and logic in `dev/app.js`. The build precompiles Vue templates for CSP and creates the WASI component. The package target validates the ZIP using registry tooling and writes checksums in `dist`.

The integration target installs the ZIP through a local manifest fixture on a temporary SQLite and FakeWallet instance. It checks permissions, reactivation, owner isolation, concurrent tickets, settlements and a scheduled draw including the support payment. Only the external LNURL network response is substituted. Playwright creates games, joins with Lightning on desktop and mobile, checks payment subscriptions and inspects browser and CSP errors. Playwright also delays real join and status requests to verify that closing a dialog and entering another address keeps each payment tied to the correct ticket. The test takes several minutes while the scheduler runs. To compare screens, set `SATSPOT_SOURCE` to a clone of Satspot containing commit d4b3eddc02da302baa0494b81bb5be78ef3b6a2f. Paired captures are written under `dist`.

## Release

Update the manifest, Cargo and npm versions, lockfiles, runtime files and release notes. Push to main and wait for CI. After review, push a new tag matching the version, for example `git tag v0.1.2 && git push origin v0.1.2`. The release job publishes the ZIP and SHA256SUMS from the successful verification job. Download the assets again and verify the checksum before proposing a compatible registry entry.

## Attribution

The original templates, artwork and UI logic are adapted from [Satspot](https://github.com/lnbits/satspot/tree/d4b3eddc02da302baa0494b81bb5be78ef3b6a2f) under the [MIT license](LICENSE). See [third-party license](THIRD_PARTY_LICENSE) for the bridge adaptation.
