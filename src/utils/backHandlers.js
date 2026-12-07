/**
 * Pilha de ações para o botão "voltar" do Android.
 *
 * Componentes que abrem algo por cima da tela (modais) registram aqui como se fecham.
 * Ao tocar em "voltar", o app fecha primeiro o que estiver por cima; só depois navega.
 * Na versão web a pilha existe, mas ninguém a consome (não muda nada).
 */
const stack = []

/** Registra uma ação de fechar. Retorna a função que remove o registro. */
export function pushBackHandler(fn) {
  stack.push(fn)
  return () => {
    const i = stack.lastIndexOf(fn)
    if (i >= 0) stack.splice(i, 1)
  }
}

/** Executa a ação do item mais recente. Retorna true se havia algo para fechar. */
export function runTopBackHandler() {
  const fn = stack[stack.length - 1]
  if (!fn) return false
  fn()
  return true
}
