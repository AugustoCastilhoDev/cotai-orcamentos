/**
 * Compra do Cotaí Pro pela Google Play (cordova-plugin-purchase / CdvPurchase).
 *
 * Fluxo:
 * 1. init(): registra o produto não consumível, conecta na Play e lê as compras já feitas.
 *    Compras aprovadas e ainda não confirmadas (ex.: pagamento em boleto que compensou
 *    com o app fechado) são confirmadas (acknowledge) com transaction.finish().
 *    A Google estorna compras não confirmadas em 3 dias, por isso isso é feito sempre.
 * 2. purchase(): abre a janela de pagamento da Play.
 * 3. restore(): pede à Play a lista de compras de novo (troca de celular, reinstalação).
 *
 * Sem servidor de validação: a posse é conferida nos recibos que a Play entrega ao aparelho.
 * O resultado é avisado por onChange({ owned, pending, price, ready }).
 */

const WAIT_DEVICE_READY_MS = 10000

/** O plugin Cordova só fica disponível depois do evento "deviceready". */
function waitDeviceReady() {
  if (window.CdvPurchase) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Plugin de compras não carregou.')), WAIT_DEVICE_READY_MS)
    document.addEventListener(
      'deviceready',
      () => {
        clearTimeout(timer)
        window.CdvPurchase ? resolve() : reject(new Error('Plugin de compras indisponível.'))
      },
      { once: true }
    )
  })
}

export function createGooglePlayBilling(productId) {
  let store = null
  let CdvPurchase = null
  let onChange = () => {}
  let lastState = { owned: false, pending: false, price: '', ready: false }
  // Resolve a compra em andamento quando a Play confirma ou quando fica pendente
  let purchaseWaiter = null

  function emit(patch) {
    lastState = { ...lastState, ...patch }
    onChange(lastState)
  }

  /** Procura o produto nos recibos locais: 'owned', 'pending' ou null. */
  function readOwnership() {
    const { TransactionState } = CdvPurchase
    let result = null
    for (const receipt of store.localReceipts || []) {
      for (const t of receipt.transactions || []) {
        if (!(t.products || []).some((p) => p.id === productId)) continue
        if (t.state === TransactionState.APPROVED || t.state === TransactionState.FINISHED) return 'owned'
        if (t.state === TransactionState.PENDING) result = 'pending'
      }
    }
    if (store.owned(productId)) return 'owned'
    return result
  }

  function refresh() {
    const status = readOwnership()
    emit({ owned: status === 'owned', pending: status === 'pending' })
    if (purchaseWaiter && status) {
      purchaseWaiter(status === 'owned' ? 'purchased' : 'pending')
      purchaseWaiter = null
    }
  }

  async function init(callback) {
    onChange = callback
    await waitDeviceReady()
    CdvPurchase = window.CdvPurchase
    store = CdvPurchase.store
    const { ProductType, Platform, LogLevel } = CdvPurchase

    store.verbosity = import.meta.env.DEV ? LogLevel.DEBUG : LogLevel.WARNING
    store.register([{ id: productId, type: ProductType.NON_CONSUMABLE, platform: Platform.GOOGLE_PLAY }])

    store
      .when()
      .productUpdated((p) => {
        if (p.id === productId) emit({ price: p.pricing?.price || '' })
      })
      // Compra aprovada: confirma na Play (acknowledge). Vale também para pendentes que compensaram.
      .approved((t) => t.finish())
      .finished(() => refresh())
      .pending(() => refresh())
      .receiptUpdated(() => refresh())
      // Recibos carregados da Play: a partir daqui o status é confiável (inclusive para revogar)
      .receiptsReady(() => {
        emit({ ready: true })
        refresh()
      })

    const errors = await store.initialize([Platform.GOOGLE_PLAY])
    const fatal = (errors || []).filter((e) => e && e.code !== CdvPurchase.ErrorCode.PRODUCT_NOT_AVAILABLE)
    if (fatal.length) console.warn('Google Play Billing:', fatal.map((e) => e.message).join('; '))
    // Mesmo com erro (ex.: sem internet), o app segue com o status guardado em cache
    return lastState
  }

  /** Abre a compra. Retorna 'purchased', 'pending', 'cancelled' ou lança erro com mensagem amigável. */
  async function purchase() {
    if (!store) throw new Error('A loja ainda não está pronta. Tente de novo em instantes.')
    const offer = store.get(productId)?.getOffer()
    if (!offer) throw new Error('Produto indisponível na Google Play no momento.')

    const done = new Promise((resolve) => {
      purchaseWaiter = resolve
    })
    const error = await offer.order()
    if (error) {
      purchaseWaiter = null
      if (error.code === CdvPurchase.ErrorCode.PAYMENT_CANCELLED) return 'cancelled'
      throw new Error(error.message || 'Não foi possível concluir a compra.')
    }
    // A Play aprovou o pedido; espera a confirmação (finished) ou o status pendente
    return Promise.race([done, new Promise((r) => setTimeout(() => r(lastState.owned ? 'purchased' : 'pending'), 30000))])
  }

  /** Busca as compras de novo na Play. Retorna o estado atualizado. */
  async function restore() {
    if (!store) throw new Error('A loja ainda não está pronta. Tente de novo em instantes.')
    const error = await store.restorePurchases()
    if (error) throw new Error(error.message || 'Não foi possível consultar suas compras.')
    refresh()
    return lastState
  }

  return { init, purchase, restore, isMock: false }
}
