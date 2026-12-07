/**
 * Simulação da compra do Cotaí Pro (VITE_BILLING_MOCK=true).
 *
 * Serve para testar no celular o fluxo de liberar/bloquear recursos antes de existir
 * o produto no Play Console. Nenhum pagamento acontece: a "compra" fica guardada só
 * no aparelho e pode ser desfeita pela tela Cotaí Pro (botão "Desfazer simulação").
 *
 * Nunca publique um build com VITE_BILLING_MOCK=true (veja o README).
 */

const STORAGE_KEY = 'cotai:pro-mock-owned'
const delay = (ms) => new Promise((r) => setTimeout(r, ms))

function readOwned() {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function writeOwned(value) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, '1')
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* armazenamento indisponível */
  }
}

export function createMockBilling(price, confirm) {
  let onChange = () => {}
  const state = () => ({ owned: readOwned(), pending: false, price, ready: true })

  async function init(callback) {
    onChange = callback
    await delay(300) // imita a conexão com a loja
    onChange(state())
    return state()
  }

  /** Pergunta se a compra simulada deve ser aprovada (simula também o cancelamento). */
  async function purchase() {
    const ok = await confirm({
      title: 'Compra simulada',
      message: `Modo de simulação: nenhum valor será cobrado.\n\nAprovar a compra do Cotaí Pro (${price})?`,
      okText: 'Aprovar compra',
      cancelText: 'Simular cancelamento'
    })
    if (!ok) return 'cancelled'
    await delay(500)
    writeOwned(true)
    onChange(state())
    return 'purchased'
  }

  async function restore() {
    await delay(500)
    onChange(state())
    return state()
  }

  /** Só na simulação: volta ao estado "não comprado" para testar o bloqueio de novo. */
  async function reset() {
    writeOwned(false)
    onChange(state())
  }

  return { init, purchase, restore, reset, isMock: true }
}
