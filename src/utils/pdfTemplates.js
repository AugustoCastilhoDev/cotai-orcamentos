/**
 * Modelos de layout do PDF (lista separada do gerador para não carregar o jsPDF nas telas).
 * - classico: o modelo de sempre (único disponível sem o Cotaí Pro e na versão web)
 * - moderno / minimalista: modelos extras do Cotaí Pro
 */
export const PDF_TEMPLATES = [
  { id: 'classico', name: 'Clássico', pro: false, description: 'Faixa fina na cor da empresa e quadro com o número.' },
  { id: 'moderno', name: 'Moderno', pro: true, description: 'Cabeçalho inteiro na cor da empresa e cartão do cliente.' },
  { id: 'minimalista', name: 'Minimalista', pro: true, description: 'Sem fundos coloridos: só tipografia e linhas finas.' }
]

export const TEMPLATE_IDS = PDF_TEMPLATES.map((t) => t.id)
