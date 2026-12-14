// Adapted from Satspot by arcbtc, (c) 2023 LNbits
const {connect, call, followTheme, request} = window.satpoolBridge
const notify = message => Quasar.Notify.create({type: 'positive', message})
const error = e =>
  Quasar.Notify.create({
    type: 'negative',
    message: e.message || 'Request failed'
  })
const format = (row, pattern) => ({
  ...row,
  closing_date: Quasar.date.formatDate(
    new Date(row.closing_date * 1000),
    pattern
  )
})
const admin = {
  render: adminView,
  data() {
    return {
      satspots: [],
      wallets: [],
      saving: false,
      players: {
        show: false,
        data: []
      },
      satspotsTable: {
        columns: [
          {name: 'id', align: 'left', label: 'ID', field: 'id'},
          {name: 'name', align: 'left', label: 'Name', field: 'name'},
          {
            name: 'closing_date',
            align: 'right',
            label: 'Closing Date',
            field: 'closing_date'
          },
          {
            name: 'buy_in',
            align: 'left',
            label: 'buy_in',
            field: 'buy_in'
          },
          {
            name: 'haircut',
            align: 'left',
            label: 'haircut',
            field: 'haircut'
          },
          {
            name: 'completed',
            align: 'left',
            label: 'completed',
            field: 'completed'
          }
        ],
        pagination: {
          rowsPerPage: 10
        }
      },
      formDialogSatspot: {
        show: false,
        fixedAmount: true,
        data: {
          name: '',
          haircut: 0,
          buy_in: 1000,
          wallet: null
        }
      }
    }
  },
  async mounted() {
    this.wallets = await call('/wallets')
    await this.refresh()
  },
  methods: {
    open(url) {
      return request({action: 'navigation.open_new_tab', url})
    },
    async refresh() {
      this.satspots = (await call('/pools')).map(row =>
        format(row, 'YYYY-MM-DD HH:mm:ss')
      )
    },
    exportCSV() {
      const cols = this.satspotsTable.columns
      return request({
        action: 'ui.download_csv',
        filename: 'satpool.csv',
        columns: cols.map(c => c.label),
        rows: this.satspots.map(row => cols.map(c => row[c.field]))
      })
    },
    closeFormDialog() {
      this.formDialogSatspot.data = {
        name: '',
        haircut: 0,
        buy_in: 1000,
        wallet: null
      }
    },
    openPlayers(row) {
      this.players = {
        show: true,
        id: row.id,
        wallet: row.wallet,
        data: row.players,
        draw: row.state.drawn
      }
    },
    stage(value) {
      return typeof value === 'string'
        ? value
        : Object.keys(value)[0] + ' ' + Object.values(value)[0].hash
    },
    async reconcile() {
      await call('/pools/' + this.players.id + '/reconcile', 'POST', {})
      this.players.show = false
      await this.refresh()
    },
    async grant(wallet, forcePrompt = false) {
      const response = await request({
        action: 'permissions.request_background_payment',
        forcePrompt,
        grant: {
          walletId: wallet,
          maxAmount: this.formDialogSatspot.data.buy_in,
          destinationPolicy: 'external_allowed'
        }
      })
      if (
        !response.approved ||
        response.grant.destination_policy !== 'external_allowed'
      )
        throw new Error(
          'Approve external payouts for this wallet before creating a pool.'
        )
    },
    async createGame() {
      if (this.saving) return
      const data = {...this.formDialogSatspot.data}
      data.closing_date = Math.floor(
        new Date(data.closing_date.replace(' ', 'T')).getTime() / 1000
      )
      if (!(data.closing_date > Date.now() / 1000))
        throw new Error('Choose a future date and time.')
      this.saving = true
      try {
        await this.grant(data.wallet)
        await call('/pools', 'POST', data)
        this.formDialogSatspot.show = false
        await this.refresh()
      } finally {
        this.saving = false
      }
    },
    deleteSatspot(id) {
      Quasar.Dialog.create({
        message: 'Are you sure you want to delete this satspot?',
        cancel: true
      }).onOk(async () => {
        try {
          await call('/pools/' + id, 'DELETE')
          await this.refresh()
        } catch (e) {
          error(e)
        }
      })
    }
  }
}

function game(pool, port) {
  const id = pool.id
  let timer, refresh
  return {
    render: publicView,
    data() {
      return {
        satspot: format(pool, 'YYYY-MM-DD HH:mm'),
        qr: {show: false},
        paymentTick: false,
        lnaddress: '',
        saving: false
      }
    },
    computed: {
      winner() {
        return this.satspot.winner === 'No players'
          ? 'No players'
          : 'Winner: ' + this.satspot.winner
      },
      pot() {
        return this.satspot.pot.toFixed(1)
      }
    },
    mounted() {
      port.addEventListener('message', this.payment)
      refresh = setInterval(() => this.refresh().catch(error), 30000)
    },
    beforeUnmount() {
      port.removeEventListener('message', this.payment)
      clearInterval(refresh)
      this.unsubscribe()
    },
    methods: {
      async refresh() {
        this.satspot = format(await call('/pools/' + id), 'YYYY-MM-DD HH:mm')
      },
      async joinGame() {
        if (this.saving || this.qr.show || this.satspot.closed) return
        // Match the exact address normalization used when saving the ticket.
        const address = this.lnaddress
          .trim()
          .replace(/[A-Z]/g, c => c.toLowerCase())
        this.saving = true
        try {
          const data = await call('/join', 'POST', {
            pool: id,
            ln_address: address
          })
          this.qr = {...data, address, show: true, checking: false}
          timer = setInterval(this.check, 3000)
          await request({
            action: 'payment.subscribe',
            subscriptionId: data.payment_hash,
            paymentHash: data.payment_hash
          })
        } finally {
          this.saving = false
        }
      },
      payment({data}) {
        if (
          data?.type === 'lnbits-extension:event' &&
          data.event === 'payment.settled' &&
          data.paymentHash === this.qr.payment_hash
        )
          this.check()
      },
      unsubscribe() {
        clearInterval(timer)
        if (!this.qr.payment_hash) return
        return request({
          action: 'payment.unsubscribe',
          subscriptionId: this.qr.payment_hash
        })
      },
      async check() {
        const ticket = this.qr
        if (ticket.checking || !ticket.show) return
        ticket.checking = true
        try {
          const status = await call('/status/' + id + '/' + ticket.payment_hash)
          if (!ticket.show || ticket !== this.qr) return
          if (status.paid) {
            this.qr.show = false
            this.paymentTick = true
            this.lnaddress = ''
            notify('Invoice paid, you joined the game!')
            await this.refresh()
          } else if (status.failed) {
            this.qr.show = false
            error(new Error('Payment failed or expired.'))
          }
        } catch (e) {
          if (ticket.show && ticket === this.qr) error(e)
        } finally {
          ticket.checking = false
        }
      },
      async copyText() {
        await Quasar.copyToClipboard(location.origin + '/ext/satpool/' + id)
        notify('Copied satspot link to clipboard!')
      },
      async copyInvoice() {
        await Quasar.copyToClipboard(this.qr.payment_request)
        notify('Invoice URL copied to clipboard!')
      }
    }
  }
}

async function start() {
  const context = await request({action: 'context'})
  const page = context.public
    ? game(await call('/pools/' + context.routeParams.pool), await connect())
    : admin
  const app = Vue.createApp(page)
  app.use(Quasar, {plugins: {Notify: Quasar.Notify, Dialog: Quasar.Dialog}})
  app.component('qrcode-vue', QrcodeVue.default)
  app.config.errorHandler = error
  await followTheme()
  app.mount('#satpool')
}
start().catch(e => {
  document.querySelector('#satpool').textContent = e.message
})
