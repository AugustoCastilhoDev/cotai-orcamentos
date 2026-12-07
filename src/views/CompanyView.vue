<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import MaskedInput from '@/components/MaskedInput.vue'
import { useCompanyStore } from '@/stores/company'
import { useQuotesStore, formatQuoteNumber } from '@/stores/quotes'
import { useProStore } from '@/stores/pro'
import { useUiStore } from '@/stores/ui'
import { validateContact } from '@/utils/validation'
import { resizeImageFile } from '@/utils/image'
import { PDF_TEMPLATES } from '@/utils/pdfTemplates'
import { todayISO } from '@/utils/format'

const company = useCompanyStore()
const quotes = useQuotesStore()
const pro = useProStore()
const ui = useUiStore()

// Cópia profunda: o formulário não pode alterar os dados da empresa antes de salvar
const form = ref(JSON.parse(JSON.stringify(company.data)))
const errors = reactive({})
const saving = ref(false)
const logoInput = ref(null)

// ---------- Cotaí Pro (só no app Android; na web estes blocos não aparecem) ----------
const showTemplates = pro.hasFeature('extraTemplates')
const showNumbering = pro.hasFeature('customNumbering')
const canTemplates = computed(() => pro.can('extraTemplates'))
const canNumbering = computed(() => pro.can('customNumbering'))

// Próximo número da sequência (fica no contador do banco, não nos dados da empresa)
const nextSeq = ref(1)
const nextSeqSaved = ref(1)
async function loadNextSeq() {
  nextSeq.value = nextSeqSaved.value = await quotes.getNextSeq(form.value.numbering)
}
onMounted(() => {
  if (showNumbering) loadNextSeq()
})
// Com ou sem o ano, o contador muda (um por ano ou um único)
watch(
  () => form.value.numbering.includeYear,
  () => showNumbering && loadNextSeq()
)
const numberPreview = computed(() =>
  formatQuoteNumber(todayISO().slice(0, 4), Number(nextSeq.value) || 1, form.value.numbering)
)
// Sem Pro, a numeração é a padrão (ex.: 2026-0001)
const defaultPreview = formatQuoteNumber(todayISO().slice(0, 4), 1)

// Modelo usado de fato no PDF: sem Pro é sempre o Clássico
const effectiveTemplate = computed(() => (canTemplates.value ? form.value.pdfTemplate : 'classico'))

function pickTemplate(t) {
  if (t.pro && !canTemplates.value) return
  form.value.pdfTemplate = t.id
}

const snapshot = ref(JSON.stringify(form.value))
const dirty = computed(() => JSON.stringify(form.value) !== snapshot.value || nextSeq.value !== nextSeqSaved.value)
const COLORS = ['#0f52ba', '#0b7a9c', '#198754', '#2f3e46', '#6f42c1', '#c2410c', '#b91c1c', '#111827']

onBeforeRouteLeave(async () => {
  if (!dirty.value) return true
  return ui.confirm({
    title: 'Sair sem salvar?',
    message: 'Os dados da empresa foram alterados e ainda não foram salvos.',
    okText: 'Sair sem salvar',
    cancelText: 'Continuar editando',
    danger: true
  })
})

async function onLogo(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  try {
    const { dataUrl } = await resizeImageFile(file, 400)
    form.value.logo = dataUrl
  } catch (err) {
    ui.toast(err.message, 'danger')
  }
}

function validate() {
  const result = validateContact(form.value, { nameLabel: 'Nome da empresa' })
  const days = Number(form.value.validityDays)
  if (!Number.isInteger(days) || days < 1 || days > 365) result.validityDays = 'Informe entre 1 e 365 dias'
  if (showNumbering && canNumbering.value) {
    if (!/^[A-Za-z0-9._/-]{0,10}$/.test(form.value.numbering.prefix || '')) {
      result.prefix = 'Até 10 caracteres: letras sem acento, números, - _ . /'
    }
    const n = Number(nextSeq.value)
    if (!Number.isInteger(n) || n < 1 || n > 99999999) result.nextSeq = 'Informe um número inteiro a partir de 1'
  }
  Object.keys(errors).forEach((k) => delete errors[k])
  Object.assign(errors, result)
  return Object.keys(result).length === 0
}

async function save() {
  if (!validate()) {
    ui.toast('Confira os campos destacados.', 'danger')
    return
  }
  saving.value = true
  try {
    await company.save({ ...form.value, name: form.value.name.trim() })
    // Cotaí Pro: grava o próximo número só se ele foi alterado
    if (showNumbering && canNumbering.value && nextSeq.value !== nextSeqSaved.value) {
      await quotes.setNextSeq(form.value.numbering, nextSeq.value)
      nextSeqSaved.value = nextSeq.value
    }
    snapshot.value = JSON.stringify(form.value)
    ui.toast('Dados da empresa salvos.')
  } catch (err) {
    console.error(err)
    ui.toast('Não foi possível salvar.', 'danger')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section>
    <h1 class="page-title">Minha empresa</h1>
    <p class="small text-secondary">Esses dados aparecem no cabeçalho do PDF dos orçamentos.</p>

    <form novalidate @submit.prevent="save">
      <div class="card mb-3">
        <div class="card-body">
          <h2 class="section-title"><i class="bi bi-person-vcard" aria-hidden="true"></i>Identificação</h2>
          <div class="row g-3">
            <div class="col-12">
              <label class="form-label" for="c-name">Nome da empresa ou profissional *</label>
              <input id="c-name" v-model="form.name" class="form-control" :class="{ 'is-invalid': errors.name }" maxlength="120" />
              <div class="invalid-feedback">{{ errors.name }}</div>
            </div>
            <div class="col-md-6">
              <label class="form-label" for="c-doc">CNPJ ou CPF</label>
              <MaskedInput id="c-doc" v-model="form.document" mask="document" :class="{ 'is-invalid': errors.document }" />
              <div class="invalid-feedback">{{ errors.document }}</div>
            </div>
            <div class="col-md-6">
              <label class="form-label" for="c-phone">Telefone / WhatsApp</label>
              <MaskedInput id="c-phone" v-model="form.phone" mask="phone" placeholder="(00) 00000-0000" :class="{ 'is-invalid': errors.phone }" />
              <div class="invalid-feedback">{{ errors.phone }}</div>
            </div>
            <div class="col-md-6">
              <label class="form-label" for="c-email">E-mail</label>
              <input id="c-email" v-model.trim="form.email" type="email" inputmode="email" class="form-control" :class="{ 'is-invalid': errors.email }" />
              <div class="invalid-feedback">{{ errors.email }}</div>
            </div>
            <div class="col-md-6">
              <label class="form-label" for="c-address">Endereço</label>
              <input id="c-address" v-model="form.address" class="form-control" maxlength="200" placeholder="Rua, número, bairro, cidade - UF" />
            </div>
          </div>
        </div>
      </div>

      <div class="card mb-3">
        <div class="card-body">
          <h2 class="section-title"><i class="bi bi-palette" aria-hidden="true"></i>Aparência do PDF</h2>
          <div class="row g-4">
            <div class="col-md-6">
              <label class="form-label d-block">Logo</label>
              <div class="d-flex align-items-center gap-3">
                <img v-if="form.logo" :src="form.logo" alt="Logo da empresa" class="logo-preview border" />
                <div v-else class="logo-preview border d-flex align-items-center justify-content-center text-secondary" style="width: 120px; height: 70px">
                  <i class="bi bi-image fs-3"></i>
                </div>
                <div class="d-flex flex-column gap-2">
                  <button type="button" class="btn btn-outline-primary btn-sm" @click="logoInput.click()">
                    <i class="bi bi-upload"></i> {{ form.logo ? 'Trocar' : 'Enviar logo' }}
                  </button>
                  <button v-if="form.logo" type="button" class="btn btn-outline-danger btn-sm" @click="form.logo = ''">
                    <i class="bi bi-trash"></i> Remover
                  </button>
                </div>
              </div>
              <input ref="logoInput" type="file" accept="image/png,image/jpeg,image/webp" class="d-none" @change="onLogo" />
              <div class="form-text">PNG ou JPG. A imagem é reduzida automaticamente.</div>
            </div>
            <div class="col-md-6">
              <label class="form-label d-block" for="c-color">Cor principal</label>
              <div class="d-flex flex-wrap align-items-center gap-2">
                <button
                  v-for="c in COLORS"
                  :key="c"
                  type="button"
                  class="btn p-0 rounded-circle border"
                  :class="{ 'border-3 border-dark': form.color === c }"
                  :style="{ background: c, width: '32px', height: '32px' }"
                  :aria-label="`Cor ${c}`"
                  @click="form.color = c"
                ></button>
                <input id="c-color" v-model="form.color" type="color" class="form-control form-control-color" title="Escolher outra cor" />
              </div>
              <div class="mt-3 rounded overflow-hidden border small">
                <div class="px-2 py-1 fw-bold" :style="{ background: form.color, color: '#fff' }">ORÇAMENTO · prévia da cor</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Cotaí Pro: modelo do PDF (só no app Android) -->
      <div v-if="showTemplates" class="card mb-3">
        <div class="card-body">
          <h2 class="section-title">
            <i class="bi bi-layout-text-window-reverse" aria-hidden="true"></i>Modelo do PDF
            <span v-if="!canTemplates" class="badge-pro ms-auto"><i class="bi bi-gem"></i> Pro</span>
          </h2>
          <div class="row g-2" role="radiogroup" aria-label="Modelo do PDF">
            <div v-for="t in PDF_TEMPLATES" :key="t.id" class="col-12 col-md-4">
              <button
                type="button"
                role="radio"
                class="template-option w-100 text-start"
                :class="{ active: effectiveTemplate === t.id, locked: t.pro && !canTemplates }"
                :aria-checked="effectiveTemplate === t.id"
                :disabled="t.pro && !canTemplates"
                @click="pickTemplate(t)"
              >
                <span class="d-flex align-items-center justify-content-between">
                  <span class="fw-semibold">{{ t.name }}</span>
                  <i v-if="t.pro && !canTemplates" class="bi bi-lock-fill text-secondary" aria-label="Recurso Pro"></i>
                  <i v-else-if="effectiveTemplate === t.id" class="bi bi-check-circle-fill text-primary"></i>
                </span>
                <span class="d-block small text-secondary">{{ t.description }}</span>
              </button>
            </div>
          </div>
          <p v-if="!canTemplates" class="small mt-2 mb-0">
            <RouterLink to="/pro">Libere os modelos Moderno e Minimalista com o Cotaí Pro →</RouterLink>
          </p>
        </div>
      </div>

      <!-- Cotaí Pro: numeração personalizada (só no app Android) -->
      <div v-if="showNumbering" class="card mb-3">
        <div class="card-body">
          <h2 class="section-title">
            <i class="bi bi-123" aria-hidden="true"></i>Numeração dos orçamentos
            <span v-if="!canNumbering" class="badge-pro ms-auto"><i class="bi bi-gem"></i> Pro</span>
          </h2>
          <fieldset :disabled="!canNumbering">
            <div class="row g-3">
              <div class="col-6 col-md-3">
                <label class="form-label" for="c-prefix">Prefixo</label>
                <input
                  id="c-prefix"
                  v-model.trim="form.numbering.prefix"
                  class="form-control"
                  :class="{ 'is-invalid': errors.prefix }"
                  maxlength="10"
                  placeholder="Ex.: ORC-"
                  autocapitalize="characters"
                />
                <div class="invalid-feedback">{{ errors.prefix }}</div>
              </div>
              <div class="col-6 col-md-3">
                <label class="form-label" for="c-digits">Dígitos</label>
                <select id="c-digits" v-model.number="form.numbering.digits" class="form-select">
                  <option v-for="d in [2, 3, 4, 5, 6]" :key="d" :value="d">{{ d }} ({{ '0'.repeat(d - 1) }}1)</option>
                </select>
              </div>
              <div class="col-6 col-md-3">
                <label class="form-label" for="c-next">Próximo número</label>
                <input
                  id="c-next"
                  v-model.number="nextSeq"
                  type="number"
                  min="1"
                  inputmode="numeric"
                  class="form-control"
                  :class="{ 'is-invalid': errors.nextSeq }"
                />
                <div class="invalid-feedback">{{ errors.nextSeq }}</div>
              </div>
              <div class="col-6 col-md-3 d-flex align-items-end">
                <div class="form-check form-switch mb-2">
                  <input id="c-year" v-model="form.numbering.includeYear" class="form-check-input" type="checkbox" role="switch" />
                  <label class="form-check-label" for="c-year">Incluir o ano</label>
                </div>
              </div>
            </div>
          </fieldset>
          <p class="small mt-3 mb-0">
            Próximo orçamento: <strong class="tabular">Nº {{ canNumbering ? numberPreview : defaultPreview }}</strong>
            <span v-if="canNumbering" class="text-secondary"> · vale para os novos orçamentos; os já criados mantêm o número.</span>
          </p>
          <p v-if="!canNumbering" class="small mt-2 mb-0">
            <RouterLink to="/pro">Personalize a numeração com o Cotaí Pro →</RouterLink>
          </p>
        </div>
      </div>

      <div class="card mb-3">
        <div class="card-body">
          <h2 class="section-title"><i class="bi bi-sliders" aria-hidden="true"></i>Padrões dos novos orçamentos</h2>
          <div class="row g-3">
            <div class="col-12">
              <label class="form-label" for="c-terms">Condições de pagamento</label>
              <textarea id="c-terms" v-model="form.paymentTerms" class="form-control" rows="3" maxlength="1000"></textarea>
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label" for="c-validity">Validade (dias)</label>
              <input id="c-validity" v-model.number="form.validityDays" type="number" min="1" max="365" inputmode="numeric" class="form-control" :class="{ 'is-invalid': errors.validityDays }" />
              <div class="invalid-feedback">{{ errors.validityDays }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="sticky-actions d-flex align-items-center justify-content-end gap-3">
        <span v-if="dirty" class="small text-warning-emphasis">Alterações não salvas</span>
        <button type="submit" class="btn btn-primary px-4" :disabled="saving">
          <i class="bi bi-check2"></i> Salvar
        </button>
      </div>
    </form>
  </section>
</template>
