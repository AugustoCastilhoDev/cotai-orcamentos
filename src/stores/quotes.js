import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { db, plain } from '@/db'
import { calcTotals } from '@/utils/money'
import { todayISO } from '@/utils/format'
import { useCompanyStore } from './company'
import { useProStore } from './pro'

export const STATUSES = {
  rascunho: { label: 'Rascunho', color: 'secondary', icon: 'bi-pencil' },
  enviado: { label: 'Enviado', color: 'primary', icon: 'bi-send' },
  aprovado: { label: 'Aprovado', color: 'success', icon: 'bi-check-circle' },
  recusado: { label: 'Recusado', color: 'danger', icon: 'bi-x-circle' }
}

let uidCounter = 0
export function newItemUid() {
  uidCounter += 1
  return `${Date.now().toString(36)}-${uidCounter}`
}

/** Numeração padrão: "2026-0001" (é a de sempre na web e no app sem Pro). */
export const DEFAULT_NUMBERING = Object.freeze({ prefix: '', includeYear: true, digits: 4 })

/**
 * Monta o número do orçamento.
 * Com numeração personalizada (Cotaí Pro): prefixo opcional, ano opcional e quantidade de dígitos.
 * Ex.: { prefix: 'ORC-', includeYear: false, digits: 3 } → "ORC-042".
 */
export function formatQuoteNumber(year, seq, numbering = DEFAULT_NUMBERING) {
  const n = { ...DEFAULT_NUMBERING, ...numbering }
  const digits = Math.min(Math.max(Number(n.digits) || 4, 1), 8)
  return `${n.prefix || ''}${n.includeYear ? `${year}-` : ''}${String(seq).padStart(digits, '0')}`
}

/** Contador usado: um por ano, ou um único contador quando o ano não faz parte do número. */
function counterKey(year, numbering) {
  return { ...DEFAULT_NUMBERING, ...numbering }.includeYear ? `counter-${year}` : 'counter-all'
}

/** Numeração em vigor: a personalizada só vale com o Pro ativo; senão, a padrão. */
function activeNumbering() {
  const pro = useProStore()
  return pro.can('customNumbering') ? { ...DEFAULT_NUMBERING, ...useCompanyStore().data.numbering } : DEFAULT_NUMBERING
}

export const useQuotesStore = defineStore('quotes', () => {
  const items = ref([])

  const sorted = computed(() =>
    [...items.value].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.number || '').localeCompare(a.number || ''))
  )

  async function load() {
    items.value = await db.quotes.toArray()
  }

  function getById(id) {
    return items.value.find((q) => q.id === Number(id))
  }

  /** Orçamento novo, preenchido com os padrões da empresa. */
  function blank() {
    const company = useCompanyStore().data
    return {
      id: null,
      number: '',
      status: 'rascunho',
      date: todayISO(),
      validityDays: Number(company.validityDays) || 15,
      deliveryTime: '',
      paymentTerms: company.paymentTerms || '',
      notes: '',
      clientId: null,
      client: { name: '', phone: '', email: '', document: '', address: '' },
      items: [],
      discountType: 'value',
      discountValue: 0,
      extra: 0,
      extraLabel: 'Frete'
    }
  }

  /** Próximo número do ano (apenas para exibição; o definitivo é reservado ao salvar). */
  async function peekNextNumber(year = todayISO().slice(0, 4)) {
    const numbering = activeNumbering()
    const rec = await db.settings.get(counterKey(year, numbering))
    return formatQuoteNumber(year, (rec?.value || 0) + 1, numbering)
  }

  /** Próxima sequência para uma numeração (tela Minha empresa, Cotaí Pro). */
  async function getNextSeq(numbering, year = todayISO().slice(0, 4)) {
    const rec = await db.settings.get(counterKey(year, numbering))
    return (rec?.value || 0) + 1
  }

  /** Define a próxima sequência (ex.: continuar a numeração de outro sistema). */
  async function setNextSeq(numbering, next, year = todayISO().slice(0, 4)) {
    const value = Math.max(Math.floor(Number(next)) - 1, 0)
    await db.settings.put({ key: counterKey(year, numbering), value })
  }

  async function save(quote) {
    const now = new Date().toISOString()
    const record = plain(quote)
    record.total = calcTotals(record).total
    record.updatedAt = now

    await db.transaction('rw', db.settings, db.quotes, async () => {
      if (!record.id) {
        delete record.id
        record.createdAt = now
        const year = (record.date || todayISO()).slice(0, 4)
        const numbering = activeNumbering()
        const key = counterKey(year, numbering)
        let seq = ((await db.settings.get(key))?.value || 0) + 1
        // Evita colisão com números já usados (backup importado, troca de formato, próximo número reduzido)
        while (await db.quotes.where('number').equals(formatQuoteNumber(year, seq, numbering)).count()) seq += 1
        await db.settings.put({ key, value: seq })
        record.number = formatQuoteNumber(year, seq, numbering)
      }
      record.id = await db.quotes.put(record)
    })
    await load()
    return record
  }

  async function setStatus(id, status) {
    await db.quotes.update(Number(id), { status, updatedAt: new Date().toISOString() })
    await load()
  }

  async function duplicate(id) {
    const original = getById(id)
    if (!original) throw new Error('Orçamento não encontrado')
    const copy = plain(original)
    delete copy.id
    delete copy.number
    delete copy.createdAt
    copy.status = 'rascunho'
    copy.date = todayISO()
    copy.items = copy.items.map((it) => ({ ...it, uid: newItemUid() }))
    return save(copy)
  }

  async function remove(id) {
    await db.quotes.delete(Number(id))
    await load()
  }

  return { items, sorted, load, getById, blank, peekNextNumber, getNextSeq, setNextSeq, save, setStatus, duplicate, remove }
})
