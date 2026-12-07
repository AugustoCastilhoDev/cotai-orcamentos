import { Capacitor } from '@capacitor/core'

/**
 * Plataforma em que o Cotaí está rodando.
 * - isNative: app instalado pela Google Play (Android via Capacitor)
 * - isWeb: navegador ou PWA (versão publicada no Cloudflare Pages)
 *
 * O valor não muda durante a execução, então são constantes simples (sem reatividade).
 */
const isNative = Capacitor.isNativePlatform()

export const platform = Object.freeze({
  isNative,
  isWeb: !isNative,
  /** 'android', 'ios' ou 'web' */
  name: Capacitor.getPlatform()
})

export function usePlatform() {
  return platform
}
