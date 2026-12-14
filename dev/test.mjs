import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createRequire} from 'node:module'
const {BASE_URL: base, ADMIN_TOKEN: owner, LNBITS_CORE_PATH: core} = process.env
assert.ok(base.startsWith('http://127.0.0.1:'))
async function http(path, method = 'GET', body, token = owner, key = null) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {Authorization: 'Bearer ' + token} : {}),
      ...(key ? {'X-Api-Key': key} : {})
    },
    body: JSON.stringify(body)
  })
  assert.ok(res.ok, method + ' ' + path + ' ' + res.status)
  return res.json()
}
const endpoint = '/api/v1/ext/satpool'
async function call(path, method, body, token, ok = true) {
  const res = await http(endpoint + path, method, body, token)
  assert.equal(res.ok, ok, path + ': ' + (res.error || 'invalid response'))
  return res.data
}
const password = randomUUID()
await http('/users/api/v1/user', 'POST', {
  username: 'player',
  password,
  password_repeat: password
})
const {access_token: visitor} = await http(
  '/api/v1/auth',
  'POST',
  {username: 'player', password},
  null
)
await http('/api/v1/extension/satpool/enable', 'PUT', undefined, visitor)
const guestWallet = (await http('/api/v1/auth', 'GET', undefined, visitor))
  .wallets[0]
await http('/users/api/v1/balance', 'PUT', {id: guestWallet.id, amount: 5000})
const pay = bolt11 =>
  http(
    '/api/v1/payments',
    'POST',
    {out: true, bolt11},
    null,
    guestWallet.adminkey
  )
const wallets = await call('/wallets')
const wallet = wallets.find(w => w.value !== process.env.BENEFICIARY).value
const params = {
  wallet,
  name: 'Sunday draw',
  closing_date: Math.floor(Date.now() / 1000) + 86400,
  buy_in: 100,
  haircut: 5
}
await call('/pools', 'POST', params, visitor, false)
await call('/pools', 'POST', {...params, haircut: 51}, owner, false)
await call('/pools', 'POST', {...params, closing_date: 1}, owner, false)
assert.deepEqual(await call('/pools', 'GET', undefined, visitor), [])
await http('/api/v1/extension/satpool/permissions/background-payment', 'POST', {
  wallet_id: wallet,
  max_amount: 3000,
  destination_policy: 'external_allowed'
})
const {chromium} = createRequire(core + '/package.json')('playwright')
const browser = await chromium.launch()
const original = Boolean(process.env.SATSPOT_SOURCE)
const [adminWallet] = (await http('/api/v1/auth')).wallets.filter(
  w => w.id === wallet
)
try {
  for (const [width, height, dark] of [
    [1440, 960, false],
    [390, 844, true]
  ]) {
    const shared = await call('/pools', 'POST', params)
    const legacyGame = original
      ? (
          await http(
            '/satspot/api/v1/satspot',
            'POST',
            params,
            null,
            adminWallet.adminkey
          )
        ).find(row => row.name === params.name)
      : null
    for (const legacy of original ? [true, false] : [false]) {
      const context = await browser.newContext({
        viewport: {width, height},
        timezoneId: 'UTC'
      })
      const errors = []
      const page = await context.newPage()
      page.setDefaultTimeout(15000)
      page.on('pageerror', err => errors.push(err.message))
      page.on('console', m => {
        if (m.type() === 'error' || /content security policy/i.test(m.text()))
          errors.push(m.location().url + ' ' + m.text())
      })
      await page.addInitScript(() => {
        if (window === window.top && location.protocol === 'http:')
          localStorage.setItem('lnbits.disclaimerShown', 'true')
      })
      await context.addCookies([
        {name: 'cookie_access_token', value: owner, url: base},
        {name: 'is_lnbits_user_authorized', value: 'true', url: base}
      ])
      const prefix = legacy ? '/satspot/' : '/ext/satpool'
      const name = (legacy ? 'original' : 'satpool') + '-' + width
      try {
        await page.goto(base + prefix + '?dark=' + dark)
        const ui = legacy
          ? page
          : page.frameLocator('iframe.wasm-extension-frame')
        await ui.getByText('Sunday draw', {exact: true}).first().waitFor()
        await ui
          .locator(dark ? 'body.body--dark' : 'body.body--light')
          .waitFor()
        await page.screenshot({path: 'dist/' + name + '-admin.png'})
        await ui
          .getByRole('button', {name: 'Create satspot game', exact: true})
          .click()
        await ui.getByText('Title *', {exact: true}).waitFor()
        await page.waitForTimeout(400)
        await page.screenshot({path: 'dist/' + name + '-form.png'})
        if (legacy)
          await ui
            .getByRole('button', {name: 'Cancel', exact: true})
            .first()
            .click()
        else {
          const form = ui.locator('.q-dialog')
          await form.locator('input[type="text"]').nth(0).fill('My draw')
          await form
            .locator('input[type="text"]')
            .nth(1)
            .fill('2037-01-30 10:00')
          await form.locator('.q-select').first().click()
          await ui.getByText('LNbits wallet', {exact: true}).first().click()
          await form
            .getByRole('button', {name: 'Create satspot', exact: true})
            .click()
          await ui.getByText('My draw', {exact: true}).waitFor()
          const created = (await call('/pools')).find(
            row => row.name === 'My draw'
          )
          assert.equal(created.wallet, wallet)
          await call('/pools/' + created.id, 'DELETE')
        }
        await page.goto('about:blank')
        await context.clearCookies()
        await page.goto(
          base +
            (legacy ? prefix + legacyGame.id : prefix + '/' + shared.id) +
            '?dark=' +
            dark
        )
        await ui.getByText('Sunday draw', {exact: true}).waitFor()
        await ui
          .locator('input[type="text"]')
          .first()
          .fill('player@example.org')
        await page.waitForTimeout(400)
        await page.screenshot({
          path: 'dist/' + name + '-public.png',
          fullPage: true
        })
        if (!legacy) {
          const address = ui.locator('input[type="text"]').first()
          const join = ui.getByRole('button', {name: 'Join Satspot'})
          // Delay the real LNbits requests to cover editing and closing a dialog
          // while its invoice or status response is still in flight.
          const pendingJoin = Promise.withResolvers()
          const releaseJoin = Promise.withResolvers()
          const joinURL = base + endpoint + '/join'
          await page.route(joinURL, async route => {
            pendingJoin.resolve(route.request())
            await releaseJoin.promise
            await route.continue()
          })
          const received = page.waitForResponse(
            r =>
              r.url() === base + endpoint + '/join' &&
              r.request().method() === 'POST'
          )
          const socket = page.waitForEvent('websocket', ws =>
            ws.url().includes('/api/v1/payments/ws/')
          )
          await join.click()
          try {
            const sent = await Promise.race([
              pendingJoin.promise,
              received.then(() => null)
            ])
            assert.ok(sent, 'Join request bypassed the delay')
            assert.equal(sent.postDataJSON().ln_address, 'player@example.org')
            assert.equal(await address.isEditable(), false)
          } finally {
            releaseJoin.resolve()
          }
          let inv = (await (await received).json()).data
          await page.unroute(joinURL)
          await ui.getByText('Pay this invoice to join the game').waitFor()
          await ui.locator('canvas').first().waitFor()
          assert.ok((await socket).url().endsWith(inv.payment_hash))
          await ui.getByText('player@example.org', {exact: true}).waitFor()
          await page.waitForTimeout(300)
          await page.screenshot({path: 'dist/' + name + '-invoice.png'})
          if (dark) {
            const path = '/status/' + shared.id + '/' + inv.payment_hash
            const statusURL = base + endpoint + path
            const pendingStatus = Promise.withResolvers()
            const releaseStatus = Promise.withResolvers()
            // The LNbits service worker handles GETs. Route at the context
            // level to catch the worker's request as well as a direct GET.
            await context.route(statusURL, async route => {
              pendingStatus.resolve(true)
              await releaseStatus.promise
              await route.continue()
            })
            const response = page.waitForResponse(statusURL)
            try {
              const held = await Promise.race([
                pendingStatus.promise,
                response.then(() => false)
              ])
              assert.ok(held, 'Status request bypassed the delay')
              await ui.getByRole('button', {name: 'Close', exact: true}).click()
              await ui.locator('.q-dialog').waitFor({state: 'hidden'})
              await address.fill('Next@example.org')
              await pay(inv.payment_request)
              // Wait for this specific payment to reach the real host before
              // releasing the old dialog's pending request.
              for (let n = 0; n < 50; n++) {
                if ((await call(path, 'GET', undefined, null)).paid) break
                await page.waitForTimeout(100)
              }
              assert.ok((await call(path, 'GET', undefined, null)).paid)
            } finally {
              releaseStatus.resolve()
            }
            assert.ok((await (await response).json()).data.paid)
            await context.unroute(statusURL)
            await page.waitForTimeout(350)
            assert.equal(await address.inputValue(), 'Next@example.org')
            assert.equal(
              await ui.getByText('Invoice paid, you joined the game!').count(),
              0
            )
            const fresh = page.waitForResponse(base + endpoint + '/join')
            await address.press('Enter')
            const next = (await (await fresh).json()).data
            assert.notEqual(next.payment_hash, inv.payment_hash)
            await ui.getByText('next@example.org', {exact: true}).waitFor()
            inv = next
          }
          await pay(inv.payment_request)
          await ui.getByText('Invoice paid, you joined the game!').waitFor()
          assert.equal(
            (await call('/pools/' + shared.id, 'GET', undefined, null)).pot,
            dark ? 190 : 95
          )
          const pool = (await call('/pools')).find(p => p.id === shared.id)
          assert.deepEqual(
            pool.players.sort(),
            dark
              ? ['next@example.org', 'player@example.org']
              : ['player@example.org']
          )
          assert.deepEqual(errors, [])
        }
        console.log('PASS', name)
      } catch (e) {
        console.error(errors)
        await page.screenshot({path: 'dist/' + name + '-error.png'})
        throw e
      } finally {
        await context.close()
      }
    }
  }
} finally {
  await browser.close()
}
const quick = await call('/pools', 'POST', {
  ...params,
  name: 'Short draw',
  closing_date: Math.floor(Date.now() / 1000) + 20,
  buy_in: 500
})
await call('/pools/' + quick.id, 'DELETE', undefined, visitor, false)
const join = {pool: quick.id, ln_address: 'player@example.org'}
await call('/join', 'POST', {...join, ln_address: 'bad'}, null, false)
const invoices = await Promise.all(
  [0, 1].map(() => call('/join', 'POST', join, null))
)
assert.notEqual(invoices[0].payment_hash, invoices[1].payment_hash)
for (const inv of invoices) {
  const read = () =>
    call('/status/' + quick.id + '/' + inv.payment_hash, 'GET', undefined, null)
  assert.equal((await read()).paid, false)
  await pay(inv.payment_request)
  assert.ok((await read()).paid)
  assert.ok((await read()).paid)
}
const info = () => call('/pools/' + quick.id, 'GET', undefined, null)
assert.equal((await info()).pot, 950)
assert.equal((await info()).players, undefined)
assert.equal((await info()).wallet, undefined)
await call('/pools/' + quick.id, 'DELETE', undefined, owner, false)
console.log(
  'PASS ownership, invalid inputs, concurrent tickets, payment replay and public status'
)
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
for (let n = 0; n < 91; n++) {
  const quickState = (await call('/pools')).find(row => row.id === quick.id)
  if (quickState.state.drawn?.support.paid) break
  await delay(2000)
}
const done = await info()
assert.equal(done.completed, true)
assert.equal(done.winner, 'player@example.org')
const beneficiary = (await http('/api/v1/auth')).wallets.find(
  w => w.id === process.env.BENEFICIARY
)
assert.equal(beneficiary.balance_msat, 951000)
await call('/join', 'POST', join, null, false)
await call('/pools/' + quick.id, 'DELETE')
assert.ok(!(await call('/pools')).some(row => row.id === quick.id))
console.log(
  'PASS scheduled payout and support payment, closed entries and safe deletion'
)
