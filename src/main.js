import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { Capacitor } from '@capacitor/core'
import 'bootstrap-icons/font/bootstrap-icons.css'
import '@fontsource-variable/bricolage-grotesque'
import './styles/main.scss'

import App from './App.vue'
import router from './router'
import { requestPersistentStorage } from './db'
// Registra cedo o listener de instalação do PWA (o navegador pode disparar antes do app montar)
import './composables/useInstall'
import { useCompanyStore } from './stores/company'
import { useClientsStore } from './stores/clients'
import { useCatalogStore } from './stores/catalog'
import { useQuotesStore } from './stores/quotes'
import { useProStore, PRO_AVAILABLE } from './stores/pro'

async function bootstrap() {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)

  // Ajustes do app Android (status bar, splash, botão voltar). Na web nem é baixado.
  let native = null
  if (Capacitor.isNativePlatform()) {
    try {
      native = await import('./native')
    } catch (err) {
      console.error('Falha ao carregar ajustes nativos:', err) // o app segue funcionando sem eles
    }
  }

  try {
    await Promise.all([
      useCompanyStore().load(),
      useClientsStore().load(),
      useCatalogStore().load(),
      useQuotesStore().load()
    ])
  } catch (err) {
    console.error(err)
    document.getElementById('app').innerHTML =
      '<div style="padding:2rem;font-family:system-ui">Não foi possível abrir o banco de dados local. ' +
      'Verifique se o navegador não está em modo privativo ou bloqueando o armazenamento de sites.</div>'
    native?.hideSplash()
    return
  }

  app.use(router)
  app.mount('#app')
  native?.initNative(router)
  native?.hideSplash()
  // Cotaí Pro (só no app): confere a compra na Google Play e confirma compras pendentes
  if (PRO_AVAILABLE) useProStore().init()
  requestPersistentStorage()
}

/**
 * Service worker do PWA.
 * - Web: registra como antes (mesmo código que o vite-plugin-pwa injetava no index.html).
 * - App nativo (Android/Capacitor): não registra, porque os arquivos já são carregados
 *   localmente do APK; por segurança, remove qualquer SW que tenha ficado registrado.
 */
function setupServiceWorker() {
  if (!('serviceWorker' in navigator)) return
  if (Capacitor.isNativePlatform()) {
    navigator.serviceWorker.getRegistrations()
      .then((regs) => regs.forEach((r) => r.unregister()))
      .catch(() => {})
    return
  }
  const register = () => navigator.serviceWorker.register('/sw.js', { scope: '/' })
  // Se a página já terminou de carregar, o evento "load" não dispara de novo
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register)
}

setupServiceWorker()
bootstrap()
