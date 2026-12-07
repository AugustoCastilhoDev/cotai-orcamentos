import { SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core'
import { App } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'
import { SplashScreen } from '@capacitor/splash-screen'
import { runTopBackHandler } from './utils/backHandlers'

/**
 * Ajustes que só valem no app Android (Capacitor).
 * Carregado por import dinâmico em main.js apenas quando Capacitor.isNativePlatform() é true,
 * então nada disto entra no carregamento da versão web.
 */

// Cor da marca (Safira), a mesma do theme_color do PWA e de $safira no SCSS
const BRAND_COLOR = '#0f52ba'

/** Barra de status azul com ícones claros; barra de navegação com ícones escuros (fundo branco do menu). */
async function setupSystemBars() {
  // Marca o <html> para o CSS pintar a área da barra de status com a cor da marca
  // (no Android 15+ o app ocupa a tela inteira e a barra fica transparente por cima do topo)
  document.documentElement.classList.add('is-native')
  try {
    await StatusBar.setStyle({ style: Style.Dark }) // Dark = ícones claros, para fundo escuro
    // Só tem efeito no Android 14 ou anterior; nas versões novas quem pinta é o CSS (.is-native)
    await StatusBar.setBackgroundColor({ color: BRAND_COLOR })
  } catch (err) {
    console.warn('StatusBar:', err)
  }
  try {
    // Light = ícones escuros, combinando com o menu inferior branco
    await SystemBars.setStyle({ style: SystemBarsStyle.Light, bar: SystemBarType.NavigationBar })
  } catch (err) {
    console.warn('SystemBars:', err)
  }
}

/**
 * Botão "voltar" do Android:
 * 1) se houver um modal aberto, fecha o modal;
 * 2) na tela inicial (lista de orçamentos), fecha o app;
 * 3) nas outras telas, volta para a tela anterior (ou para o início, se não houver histórico).
 */
function setupBackButton(router) {
  App.addListener('backButton', ({ canGoBack }) => {
    if (runTopBackHandler()) return
    if (router.currentRoute.value.name === 'quotes') {
      App.exitApp()
      return
    }
    if (canGoBack) router.back()
    else router.replace('/')
  })
}

/** Chamado assim que o app monta. */
export function initNative(router) {
  setupSystemBars()
  setupBackButton(router)
}

/** Esconde a tela de abertura (o splash fica até o app terminar de carregar os dados). */
export function hideSplash() {
  SplashScreen.hide().catch(() => {})
}
