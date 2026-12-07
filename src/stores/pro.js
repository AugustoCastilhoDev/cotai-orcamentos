import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import config from '@/config'
import { platform } from '@/composables/usePlatform'
import { useUiStore } from './ui'

/**
 * Cotaí Pro ("entitlement"): diz se a pessoa comprou o Pro e quais recursos estão liberados.
 *
 * - Só existe no app Android. Na web, PRO_AVAILABLE é false e tudo fica como sempre foi.
 * - O status é guardado no aparelho (cache) para funcionar offline e abrir já liberado;
 *   ao abrir o app, é conferido de novo com a Google Play.
 * - O Pro só é revogado (ex.: reembolso) quando a Play responde de fato com os recibos;
 *   sem internet, vale o cache.
 */

const CACHE_KEY = 'cotai:pro'

/** Modo de simulação (VITE_BILLING_MOCK=true): testa o fluxo sem cobrança real. */
export const BILLING_MOCK = import.meta.env.VITE_BILLING_MOCK === 'true'

/** O Pro aparece no app Android; no navegador, só no servidor de desenvolvimento com simulação. */
export const PRO_AVAILABLE = platform.isNative || (BILLING_MOCK && import.meta.env.DEV)

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')?.owned === true
  } catch {
    return false
  }
}

function writeCache(owned) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ owned, checkedAt: new Date().toISOString() }))
  } catch {
    /* armazenamento indisponível: vale só nesta sessão */
  }
}

export const useProStore = defineStore('pro', () => {
  const owned = ref(PRO_AVAILABLE && readCache())
  const pending = ref(false)
  const price = ref('')
  /** 'idle' | 'loading' | 'ready' | 'error' (loja indisponível; vale o cache) */
  const status = ref('idle')
  /** '' | 'purchase' | 'restore' */
  const busy = ref('')
  let billing = null

  const isPro = computed(() => PRO_AVAILABLE && owned.value)
  const isMock = BILLING_MOCK

  /** O recurso existe nesta versão do app (mostra na tela, liberado ou com cadeado). */
  function hasFeature(feature) {
    return PRO_AVAILABLE && !!config.pro.features[feature]
  }

  /** O recurso está liberado para uso agora. */
  function can(feature) {
    return isPro.value && !!config.pro.features[feature]
  }

  /** Recebe o estado da loja. Antes dos recibos chegarem, só libera (nunca revoga). */
  function apply(s) {
    if (s.price) price.value = s.price
    pending.value = !!s.pending && !s.owned
    if (s.ready) {
      owned.value = !!s.owned
      writeCache(owned.value)
    } else if (s.owned) {
      owned.value = true
      writeCache(true)
    }
  }

  /** Conecta na loja ao abrir o app (confirma compras pendentes e atualiza o cache). */
  async function init() {
    if (!PRO_AVAILABLE || billing) return
    status.value = 'loading'
    try {
      if (BILLING_MOCK) {
        const { createMockBilling } = await import('@/billing/mock')
        billing = createMockBilling(config.pro.mockPrice, (opts) => useUiStore().confirm(opts))
      } else {
        const { createGooglePlayBilling } = await import('@/billing/googlePlay')
        billing = createGooglePlayBilling(config.pro.productId)
      }
      await billing.init(apply)
      status.value = 'ready'
    } catch (err) {
      console.warn('Cotaí Pro: loja indisponível, usando o status guardado.', err)
      status.value = 'error'
    }
  }

  /** Compra o Pro. Retorna 'purchased', 'pending' ou 'cancelled'; lança erro com mensagem amigável. */
  async function purchase() {
    if (!billing) await init()
    if (!billing || status.value === 'error') throw new Error('Não foi possível conectar à Google Play. Verifique a internet.')
    busy.value = 'purchase'
    try {
      return await billing.purchase()
    } finally {
      busy.value = ''
    }
  }

  /** Restaura a compra (troca de celular, reinstalação). Retorna true se o Pro foi encontrado. */
  async function restore() {
    if (!billing || status.value === 'error') {
      billing = null
      await init()
    }
    if (!billing || status.value === 'error') throw new Error('Não foi possível conectar à Google Play. Verifique a internet.')
    busy.value = 'restore'
    try {
      const s = await billing.restore()
      apply({ ...s, ready: true })
      return owned.value
    } finally {
      busy.value = ''
    }
  }

  /** Só no modo de simulação: desfaz a compra para testar o bloqueio. */
  async function resetMock() {
    if (billing?.reset) await billing.reset()
  }

  return { owned, pending, price, status, busy, isPro, isMock, hasFeature, can, init, purchase, restore, resetMock }
})
