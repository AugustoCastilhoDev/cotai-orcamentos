import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import config from '@/config'
import { calcTotals, itemSubtotal } from '@/utils/money'
import { formatMoney, formatNumber, formatDate, addDaysISO } from '@/utils/format'
import { TEMPLATE_IDS } from '@/utils/pdfTemplates'

const MARGIN = 14
const GRAY = [90, 98, 112]
const DARK = [30, 35, 45]
const LIGHT_LINE = [215, 220, 228]

/**
 * As fontes padrão do PDF só aceitam o alfabeto Latin-1 (inclui acentos do português).
 * Trocamos aspas/travessões "tipográficos" e removemos o resto (ex.: emojis).
 */
export function pdfText(value) {
  return String(value ?? '')
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/[•●▪]/g, '-')
    .replace(/…/g, '...')
    .replace(/[   ]/g, ' ')
    .replace(/[^\n\r\t -~ -ÿ]/g, '')
}

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '')
  if (!m) return [15, 82, 186]
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function contrastText(rgb) {
  const [r, g, b] = rgb
  return 0.299 * r + 0.587 * g + 0.114 * b > 165 ? DARK : [255, 255, 255]
}

/** Mistura a cor com branco (amount 0 = cor original, 1 = branco). */
function tint(rgb, amount) {
  return rgb.map((c) => Math.round(c + (255 - c) * amount))
}

export function pdfFileName(quote) {
  const client = (quote.client?.name || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
  return `Orcamento-${quote.number || 'rascunho'}${client ? '-' + client : ''}.pdf`
}

/**
 * Gera o PDF do orçamento e devolve { blob, fileName }.
 *
 * Opções (Cotaí Pro; os padrões reproduzem o PDF de sempre):
 * - template: 'classico' | 'moderno' | 'minimalista'
 * - showBranding: false remove o "Gerado com Cotaí" do rodapé
 */
export function buildQuotePdf(quote, company, { template = 'classico', showBranding = true } = {}) {
  const tpl = TEMPLATE_IDS.includes(template) ? template : 'classico'
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const contentW = pageW - MARGIN * 2
  const brand = hexToRgb(company.color)
  const brandText = contrastText(brand)
  const totals = calcTotals(quote)
  const validUntil = addDaysISO(quote.date, quote.validityDays)
  let y = MARGIN

  const text = (str, x, yy, opts) => doc.text(pdfText(str), x, yy, opts)
  const setFont = (size, style = 'normal', color = DARK) => {
    doc.setFont('helvetica', style)
    doc.setFontSize(size)
    doc.setTextColor(...color)
  }
  const lineH = (size) => size * 0.3528 * 1.25
  const ensureSpace = (h) => {
    if (y + h > pageH - 18) {
      doc.addPage()
      y = MARGIN + 4
    }
  }
  /** Quebra o texto em linhas na largura dada, usando a fonte atual. */
  const split = (raw, width) => doc.splitTextToSize(pdfText(raw), width)

  /** Mede a logo para caber em maxW x maxH. Retorna null se não houver logo válida. */
  const measureLogo = (maxW, maxH) => {
    if (!company.logo) return null
    try {
      const props = doc.getImageProperties(company.logo)
      const ratio = Math.min(maxW / props.width, maxH / props.height)
      return {
        w: props.width * ratio,
        h: props.height * ratio,
        format: company.logo.startsWith('data:image/png') ? 'PNG' : 'JPEG'
      }
    } catch {
      return null // logo inválida: ignora
    }
  }

  const companyLines = [
    company.document && `CPF/CNPJ: ${company.document}`,
    [company.phone, company.email].filter(Boolean).join('  |  '),
    company.address
  ].filter(Boolean)

  // ---------- Cabeçalho ----------
  if (tpl === 'classico') {
    // Faixa superior
    doc.setFillColor(...brand)
    doc.rect(0, 0, pageW, 4, 'F')
    y = 12

    // Logo + empresa
    let textX = MARGIN
    let logoH = 0
    const logo = measureLogo(34, 24)
    if (logo) {
      try {
        doc.addImage(company.logo, logo.format, MARGIN, y, logo.w, logo.h)
        logoH = logo.h
        textX = MARGIN + logo.w + 5
      } catch {
        /* logo inválida: ignora */
      }
    }

    const boxW = 58
    const companyMaxW = pageW - MARGIN - boxW - 6 - textX
    let cy = y + 5
    setFont(14, 'bold')
    for (const l of split(company.name || 'Sua empresa', companyMaxW)) {
      text(l, textX, cy)
      cy += lineH(14)
    }
    setFont(8.5, 'normal', GRAY)
    for (const raw of companyLines) {
      for (const l of split(raw, companyMaxW)) {
        text(l, textX, cy)
        cy += lineH(8.5)
      }
    }

    // Caixa com número e datas
    const boxX = pageW - MARGIN - boxW
    const boxH = 27
    doc.setFillColor(...brand)
    doc.roundedRect(boxX, y, boxW, 9, 1.5, 1.5, 'F')
    doc.rect(boxX, y + 5, boxW, 4, 'F')
    setFont(10, 'bold', brandText)
    text('ORÇAMENTO', boxX + boxW / 2, y + 6.2, { align: 'center' })
    doc.setDrawColor(...brand)
    doc.setLineWidth(0.4)
    doc.roundedRect(boxX, y, boxW, boxH, 1.5, 1.5, 'S')
    setFont(12, 'bold')
    text(`Nº ${quote.number || '-'}`, boxX + boxW / 2, y + 15, { align: 'center' })
    setFont(8.5, 'normal', GRAY)
    text(`Data: ${formatDate(quote.date)}`, boxX + boxW / 2, y + 20, { align: 'center' })
    text(`Válido até: ${formatDate(validUntil)}`, boxX + boxW / 2, y + 24.5, { align: 'center' })

    y = Math.max(cy, y + logoH, y + boxH) + 5
    doc.setDrawColor(...LIGHT_LINE)
    doc.setLineWidth(0.3)
    doc.line(MARGIN, y, pageW - MARGIN, y)
    y += 7
  } else if (tpl === 'moderno') {
    // Faixa larga na cor da empresa com logo, dados e número
    const pad = 9
    const rightW = 56
    const soft = brandText === DARK ? GRAY : tint(brand, 0.78)
    const logo = measureLogo(30, 22)
    const textX = MARGIN + (logo ? logo.w + 4 + 5 : 0)
    const nameMaxW = pageW - MARGIN - rightW - 6 - textX

    setFont(15, 'bold', brandText)
    const nameLines = split(company.name || 'Sua empresa', nameMaxW)
    setFont(8.5, 'normal', soft)
    const infoLines = companyLines.flatMap((raw) => split(raw, nameMaxW))
    const textH = nameLines.length * lineH(15) + infoLines.length * lineH(8.5)
    const bandH = Math.max(40, pad + Math.max(textH, logo ? logo.h + 4 : 0, 24) + pad)

    doc.setFillColor(...brand)
    doc.rect(0, 0, pageW, bandH, 'F')

    if (logo) {
      // Logo sobre um cartão branco, para não sumir no fundo colorido
      doc.setFillColor(255, 255, 255)
      doc.roundedRect(MARGIN, pad, logo.w + 4, logo.h + 4, 1.5, 1.5, 'F')
      try {
        doc.addImage(company.logo, logo.format, MARGIN + 2, pad + 2, logo.w, logo.h)
      } catch {
        /* logo inválida: ignora */
      }
    }

    let ty = pad + 5.5
    setFont(15, 'bold', brandText)
    for (const l of nameLines) {
      text(l, textX, ty)
      ty += lineH(15)
    }
    setFont(8.5, 'normal', soft)
    for (const l of infoLines) {
      text(l, textX, ty)
      ty += lineH(8.5)
    }

    const rx = pageW - MARGIN
    setFont(8, 'bold', soft)
    text('ORÇAMENTO', rx, pad + 4, { align: 'right', charSpace: 0.8 })
    setFont(16, 'bold', brandText)
    text(`Nº ${quote.number || '-'}`, rx, pad + 12, { align: 'right' })
    setFont(8.5, 'normal', soft)
    text(`Data: ${formatDate(quote.date)}`, rx, pad + 18.5, { align: 'right' })
    text(`Válido até: ${formatDate(validUntil)}`, rx, pad + 23, { align: 'right' })

    y = bandH + 10
  } else {
    // Minimalista: sem fundos, título "ORÇAMENTO" na cor da empresa e linha escura
    y = 16
    let textX = MARGIN
    let logoH = 0
    const logo = measureLogo(30, 20)
    if (logo) {
      try {
        doc.addImage(company.logo, logo.format, MARGIN, y, logo.w, logo.h)
        logoH = logo.h
        textX = MARGIN + logo.w + 5
      } catch {
        /* logo inválida: ignora */
      }
    }
    const maxW = pageW - MARGIN - 62 - textX
    let cy = y + 5
    setFont(15, 'bold')
    for (const l of split(company.name || 'Sua empresa', maxW)) {
      text(l, textX, cy)
      cy += lineH(15)
    }
    setFont(8.5, 'normal', GRAY)
    for (const raw of companyLines) {
      for (const l of split(raw, maxW)) {
        text(l, textX, cy)
        cy += lineH(8.5)
      }
    }

    const rx = pageW - MARGIN
    setFont(18, 'bold', brand)
    text('ORÇAMENTO', rx, y + 6, { align: 'right' })
    setFont(10, 'bold')
    text(`Nº ${quote.number || '-'}`, rx, y + 12.5, { align: 'right' })
    setFont(8.5, 'normal', GRAY)
    text(`Data: ${formatDate(quote.date)}`, rx, y + 17.5, { align: 'right' })
    text(`Válido até: ${formatDate(validUntil)}`, rx, y + 22, { align: 'right' })

    y = Math.max(cy, y + logoH, y + 24) + 4
    doc.setDrawColor(...DARK)
    doc.setLineWidth(0.6)
    doc.line(MARGIN, y, pageW - MARGIN, y)
    y += 9
  }

  // ---------- Títulos de seção ----------
  const sectionTitle = (title) => {
    ensureSpace(14)
    if (tpl === 'moderno') {
      doc.setFillColor(...brand)
      doc.rect(MARGIN, y - 3, 1.2, 4, 'F')
      setFont(8, 'bold', DARK)
      text(title.toUpperCase(), MARGIN + 3.5, y)
    } else if (tpl === 'minimalista') {
      setFont(8, 'bold', GRAY)
      text(title.toUpperCase(), MARGIN, y, { charSpace: 0.4 })
    } else {
      setFont(8, 'bold', brand)
      text(title.toUpperCase(), MARGIN, y)
    }
    y += 5
  }

  // ---------- Cliente ----------
  sectionTitle('Cliente')
  const c = quote.client || {}
  const clientLines = [
    c.document && `CPF/CNPJ: ${c.document}`,
    [c.phone, c.email].filter(Boolean).join('  |  '),
    c.address
  ].filter(Boolean)

  if (tpl === 'moderno') {
    // Cartão com fundo suave na cor da empresa
    const innerW = contentW - 8
    setFont(9, 'normal', GRAY)
    const lines = clientLines.flatMap((raw) => split(raw, innerW))
    const cardTop = y - 1
    const cardH = 4 + lineH(11) + 0.5 + lines.length * lineH(9) + 3
    doc.setFillColor(...tint(brand, 0.92))
    doc.roundedRect(MARGIN, cardTop, contentW, cardH, 2, 2, 'F')
    y = cardTop + 4 + lineH(11) - 1
    setFont(11, 'bold')
    text(c.name || '-', MARGIN + 4, y)
    y += lineH(11) + 0.5
    setFont(9, 'normal', GRAY)
    for (const l of lines) {
      text(l, MARGIN + 4, y)
      y += lineH(9)
    }
    y = cardTop + cardH + 6
  } else {
    setFont(11, 'bold')
    text(c.name || '-', MARGIN, y)
    y += lineH(11) + 0.5
    setFont(9, 'normal', GRAY)
    for (const raw of clientLines) {
      for (const l of split(raw, contentW)) {
        text(l, MARGIN, y)
        y += lineH(9)
      }
    }
    y += 4
  }

  // ---------- Itens ----------
  const rows = (quote.items || []).map((it, i) => [
    String(i + 1),
    pdfText(it.description),
    formatNumber(it.quantity),
    pdfText(it.unit),
    formatMoney(it.unitPrice),
    formatMoney(itemSubtotal(it))
  ])

  // Visual da tabela de cada modelo
  const tableLook = {
    classico: {
      theme: 'striped',
      headStyles: { fillColor: brand, textColor: brandText, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [246, 247, 250] }
    },
    moderno: {
      theme: 'plain',
      headStyles: { fillColor: brand, textColor: brandText, fontStyle: 'bold' },
      bodyStyles: { lineWidth: { bottom: 0.2 }, lineColor: LIGHT_LINE }
    },
    minimalista: {
      theme: 'plain',
      headStyles: { fillColor: false, textColor: DARK, fontStyle: 'bold', lineWidth: { bottom: 0.5 }, lineColor: DARK },
      bodyStyles: { lineWidth: { bottom: 0.2 }, lineColor: LIGHT_LINE }
    }
  }[tpl]

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN, right: MARGIN, bottom: 18 },
    head: [['#', 'Descrição', 'Qtd.', 'Un.', 'Valor unit.', 'Subtotal']],
    body: rows.length ? rows : [['', 'Nenhum item', '', '', '', '']],
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 2.2, textColor: DARK, lineColor: LIGHT_LINE },
    ...tableLook,
    columnStyles: {
      0: { cellWidth: 8, halign: 'center', textColor: GRAY },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 14, halign: 'right' },
      3: { cellWidth: 18, halign: 'center', overflow: 'ellipsize' },
      4: { cellWidth: 27, halign: 'right' },
      5: { cellWidth: 29, halign: 'right', fontStyle: 'bold' }
    },
    didParseCell: (data) => {
      if (data.section === 'head' && data.column.index >= 2) {
        data.cell.styles.halign = data.column.index === 3 ? 'center' : 'right'
      }
    }
  })
  y = (doc.lastAutoTable?.finalY || y) + 5

  // ---------- Totais ----------
  const totalsRows = [['Subtotal', formatMoney(totals.subtotal)]]
  if (totals.discount > 0) {
    const pct = quote.discountType === 'percent' ? ` (${formatNumber(quote.discountValue)}%)` : ''
    totalsRows.push([`Desconto${pct}`, `- ${formatMoney(totals.discount)}`])
  }
  if (totals.extra > 0) totalsRows.push([quote.extraLabel || 'Acréscimo', `+ ${formatMoney(totals.extra)}`])

  const totW = 78
  const totX = pageW - MARGIN - totW
  ensureSpace(totalsRows.length * 6 + 14)
  setFont(9.5, 'normal', GRAY)
  for (const [label, value] of totalsRows) {
    text(label, totX + 2, y)
    setFont(9.5, 'normal', DARK)
    text(value, pageW - MARGIN - 2, y, { align: 'right' })
    setFont(9.5, 'normal', GRAY)
    y += 6
  }
  if (tpl === 'minimalista') {
    // Total sem caixa: linha escura acima e valor na cor da empresa
    doc.setDrawColor(...DARK)
    doc.setLineWidth(0.5)
    doc.line(totX, y - 3, pageW - MARGIN, y - 3)
    setFont(11.5, 'bold', DARK)
    text('TOTAL', totX + 2, y + 3)
    setFont(13, 'bold', brand)
    text(formatMoney(totals.total), pageW - MARGIN - 2, y + 3, { align: 'right' })
  } else {
    doc.setFillColor(...brand)
    doc.roundedRect(totX, y - 3.5, totW, 10, 1.5, 1.5, 'F')
    setFont(11.5, 'bold', brandText)
    text('TOTAL', totX + 3, y + 3)
    text(formatMoney(totals.total), pageW - MARGIN - 3, y + 3, { align: 'right' })
  }
  y += 15

  // ---------- Condições ----------
  const infoBlock = (title, body) => {
    if (!String(body || '').trim()) return
    const lines = split(body, contentW)
    sectionTitle(title)
    setFont(9.5, 'normal', DARK)
    for (const l of lines) {
      ensureSpace(lineH(9.5))
      text(l, MARGIN, y)
      y += lineH(9.5)
    }
    y += 4
  }

  infoBlock('Prazo de entrega', quote.deliveryTime)
  infoBlock('Condições de pagamento', quote.paymentTerms)
  infoBlock('Observações', quote.notes)
  infoBlock(
    'Validade',
    `Este orçamento é válido por ${quote.validityDays} dia${Number(quote.validityDays) === 1 ? '' : 's'}, até ${formatDate(validUntil)}.`
  )

  // ---------- Assinaturas ----------
  ensureSpace(36)
  const sigW = (contentW - 16) / 2
  doc.setDrawColor(...GRAY)
  doc.setLineWidth(0.3)
  const sigY = y + 18
  doc.line(MARGIN, sigY, MARGIN + sigW, sigY)
  doc.line(MARGIN + sigW + 16, sigY, pageW - MARGIN, sigY)
  setFont(8.5, 'bold', DARK)
  text(split(company.name || 'Empresa', sigW)[0], MARGIN + sigW / 2, sigY + 4.5, { align: 'center' })
  text(split(c.name || 'Cliente', sigW)[0], MARGIN + sigW + 16 + sigW / 2, sigY + 4.5, { align: 'center' })
  setFont(7.5, 'normal', GRAY)
  text('Responsável', MARGIN + sigW / 2, sigY + 8.5, { align: 'center' })
  text('De acordo (cliente)  -  Data: ____/____/______', MARGIN + sigW + 16 + sigW / 2, sigY + 8.5, { align: 'center' })

  // ---------- Rodapé em todas as páginas ----------
  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p)
    doc.setDrawColor(...LIGHT_LINE)
    doc.line(MARGIN, pageH - 12, pageW - MARGIN, pageH - 12)
    setFont(7.5, 'normal', GRAY)
    text(`Orçamento ${quote.number || ''}`, MARGIN, pageH - 7.5)
    // Cotaí Pro pode remover a assinatura do app
    if (showBranding) text(`Gerado com ${config.appName}`, pageW / 2, pageH - 7.5, { align: 'center' })
    text(`Página ${p} de ${pages}`, pageW - MARGIN, pageH - 7.5, { align: 'right' })
  }

  doc.setProperties({
    title: pdfText(`Orçamento ${quote.number || ''}`),
    author: pdfText(company.name || ''),
    creator: pdfText(config.appName)
  })

  return { blob: doc.output('blob'), fileName: pdfFileName(quote) }
}
