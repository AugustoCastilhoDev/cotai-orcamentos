<script setup>
import { computed } from 'vue'
import config from '@/config'
import { useProStore } from '@/stores/pro'
import { useUiStore } from '@/stores/ui'

/**
 * Tela "Cotaí Pro" (só no app Android): benefícios, preço vindo da Google Play,
 * botão de compra e "Restaurar compra".
 */

const pro = useProStore()
const ui = useUiStore()

// Benefícios exibidos: só os recursos ligados em config.pro.features
const BENEFITS = {
  removeFooter: {
    icon: 'bi-patch-check',
    title: 'PDF só com a sua marca',
    text: 'Remove o "Gerado com Cotaí" do rodapé dos orçamentos.'
  },
  extraTemplates: {
    icon: 'bi-layout-text-window-reverse',
    title: '2 modelos extras de PDF',
    text: 'Moderno e Minimalista, além do Clássico. Escolha em Minha empresa.'
  },
  customNumbering: {
    icon: 'bi-123',
    title: 'Numeração personalizada',
    text: 'Prefixo (ex.: ORC-), com ou sem o ano, dígitos e o próximo número.'
  }
}
const benefits = computed(() => Object.keys(BENEFITS).filter((k) => config.pro.features[k]).map((k) => BENEFITS[k]))

const priceLabel = computed(() => {
  if (pro.price) return pro.price
  if (pro.status === 'loading' || pro.status === 'idle') return 'Carregando preço…'
  return ''
})
const storeUnavailable = computed(() => pro.status === 'error')

async function buy() {
  try {
    const result = await pro.purchase()
    if (result === 'purchased') ui.toast('Pronto! O Cotaí Pro foi liberado. Obrigado pelo apoio!', 'success', 6000)
    else if (result === 'pending') {
      ui.toast('Pagamento pendente. O Pro será liberado assim que a Google Play confirmar.', 'info', 7000)
    }
  } catch (err) {
    ui.toast(err.message || 'Não foi possível concluir a compra.', 'danger', 6000)
  }
}

async function restore() {
  try {
    const found = await pro.restore()
    if (found) ui.toast('Compra restaurada. O Cotaí Pro está ativo.')
    else if (pro.pending) ui.toast('Encontramos um pagamento ainda pendente na Google Play.', 'info', 6000)
    else ui.toast('Nenhuma compra do Cotaí Pro encontrada nesta conta Google.', 'info', 6000)
  } catch (err) {
    ui.toast(err.message || 'Não foi possível restaurar a compra.', 'danger', 6000)
  }
}

async function undoMock() {
  await pro.resetMock()
  ui.toast('Simulação desfeita: o Pro está bloqueado de novo.', 'info')
}
</script>

<template>
  <section class="mx-auto" style="max-width: 640px">
    <div class="text-center mb-4">
      <div class="pro-badge mx-auto mb-3" aria-hidden="true"><i class="bi bi-gem"></i></div>
      <h1 class="page-title mb-1">{{ config.appName }} Pro</h1>
      <p class="text-secondary mb-0">Compra única. Sem assinatura, sem mensalidade.</p>
      <span v-if="pro.isMock" class="badge text-bg-warning mt-2">
        <i class="bi bi-cone-striped"></i> Modo de simulação: nenhuma cobrança real
      </span>
    </div>

    <!-- Já é Pro -->
    <div v-if="pro.isPro" class="card mb-3 border border-success-subtle">
      <div class="card-body text-center py-4">
        <i class="bi bi-check-circle-fill text-success fs-1"></i>
        <p class="fw-bold fs-5 mt-2 mb-1">Você tem o {{ config.appName }} Pro</p>
        <p class="text-secondary mb-3">Obrigado por apoiar o projeto! Todos os recursos abaixo estão liberados.</p>
        <RouterLink to="/empresa" class="btn btn-outline-primary">
          <i class="bi bi-building"></i> Configurar em Minha empresa
        </RouterLink>
      </div>
    </div>

    <!-- Benefícios -->
    <div class="card mb-3">
      <div class="card-body">
        <h2 class="section-title"><i class="bi bi-stars" aria-hidden="true"></i>O que você ganha</h2>
        <ul class="list-unstyled mb-0 d-flex flex-column gap-3">
          <li v-for="b in benefits" :key="b.title" class="d-flex gap-3">
            <i class="bi fs-4 text-primary" :class="b.icon" aria-hidden="true"></i>
            <div>
              <div class="fw-semibold">{{ b.title }}</div>
              <div class="small text-secondary">{{ b.text }}</div>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <!-- Compra -->
    <div v-if="!pro.isPro" class="card mb-3">
      <div class="card-body text-center py-4">
        <div v-if="pro.pending" class="alert alert-info text-start small">
          <i class="bi bi-hourglass-split"></i> Seu pagamento está pendente na Google Play (ex.: boleto). O Pro será
          liberado automaticamente quando for confirmado.
        </div>
        <div v-if="storeUnavailable" class="alert alert-warning text-start small">
          <i class="bi bi-wifi-off"></i> Não foi possível conectar à Google Play. Verifique a internet e tente de novo.
        </div>
        <p v-if="priceLabel" class="display-6 fw-bold mb-1 tabular">{{ priceLabel }}</p>
        <p class="small text-secondary mb-3">pagamento único</p>
        <button
          type="button"
          class="btn btn-primary btn-lg w-100"
          :disabled="!!pro.busy || pro.pending || pro.status === 'loading'"
          @click="buy"
        >
          <span v-if="pro.busy === 'purchase'" class="spinner-border spinner-border-sm"></span>
          <i v-else class="bi bi-gem"></i> Quero o Pro
        </button>
      </div>
    </div>

    <div class="text-center">
      <button type="button" class="btn btn-link" :disabled="!!pro.busy" @click="restore">
        <span v-if="pro.busy === 'restore'" class="spinner-border spinner-border-sm"></span>
        <i v-else class="bi bi-arrow-clockwise"></i> Restaurar compra
      </button>
      <p class="small text-secondary mt-2">
        Pagamento processado pela Google Play. A compra fica vinculada à sua conta Google e vale em outros celulares
        com a mesma conta (use "Restaurar compra").
      </p>
      <button v-if="pro.isMock && pro.isPro" type="button" class="btn btn-outline-warning btn-sm" @click="undoMock">
        <i class="bi bi-arrow-counterclockwise"></i> Desfazer simulação
      </button>
    </div>
  </section>
</template>

<style scoped>
.pro-badge {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: #fff;
  background: linear-gradient(135deg, #0f52ba, #0b7a9c);
  box-shadow: 0 8px 20px -8px rgba(15, 82, 186, 0.6);
}
</style>
