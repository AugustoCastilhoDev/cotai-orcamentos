import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { db, plain } from '@/db'

export const DEFAULT_COMPANY = {
  name: '',
  document: '',
  phone: '',
  email: '',
  address: '',
  logo: '',
  color: '#0f52ba',
  paymentTerms: 'Pagamento via Pix, transferência ou cartão. 50% na aprovação e 50% na entrega.',
  validityDays: 15,
  // Cotaí Pro: modelo do PDF ('classico' é o padrão e o único sem Pro)
  pdfTemplate: 'classico',
  // Cotaí Pro: numeração personalizada (sem Pro vale sempre o padrão "2026-0001")
  numbering: { prefix: '', includeYear: true, digits: 4 }
}

/** Junta os valores salvos com os padrões (copiando também o objeto aninhado "numbering"). */
function withDefaults(values = {}) {
  return {
    ...DEFAULT_COMPANY,
    ...values,
    numbering: { ...DEFAULT_COMPANY.numbering, ...(values.numbering || {}) }
  }
}

export const useCompanyStore = defineStore('company', () => {
  const data = ref(withDefaults())
  const loaded = ref(false)

  const isConfigured = computed(() => !!data.value.name.trim())

  async function load() {
    const rec = await db.settings.get('company')
    data.value = withDefaults(rec?.value)
    loaded.value = true
  }

  async function save(values) {
    data.value = withDefaults(values)
    await db.settings.put({ key: 'company', value: plain(data.value) })
  }

  return { data, loaded, isConfigured, load, save }
})
