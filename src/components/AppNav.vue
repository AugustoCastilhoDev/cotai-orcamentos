<script setup>
import config from '@/config'
import InstallButton from './InstallButton.vue'
import { useInstall } from '@/composables/useInstall'
import { usePlatform } from '@/composables/usePlatform'
import { useProStore, PRO_AVAILABLE } from '@/stores/pro'

defineEmits(['support'])

const links = [
  { to: '/', label: 'Orçamentos', icon: 'bi-file-earmark-text' },
  { to: '/clientes', label: 'Clientes', icon: 'bi-people' },
  { to: '/catalogo', label: 'Catálogo', icon: 'bi-box-seam' },
  { to: '/empresa', label: 'Empresa', icon: 'bi-building' },
  { to: '/backup', label: 'Backup', icon: 'bi-cloud-arrow-down' }
]
// Apoio via Pix só na web (a Google Play não permite pagamentos externos no app)
const hasPix = !!config.pix.key && usePlatform().isWeb
const { mode, canOffer } = useInstall()
const pro = useProStore()
</script>

<template>
  <header class="top-nav sticky-top">
    <div class="container app-container d-flex align-items-center gap-3" style="height: 56px">
      <RouterLink to="/" class="brand">
        <img src="/pwa-192.png" alt="" />
        <span class="d-flex flex-column lh-1">
          <span>{{ config.appName }}</span>
          <small class="brand-slogan">{{ config.slogan }}</small>
        </span>
      </RouterLink>
      <nav class="d-none d-md-flex gap-1 ms-auto" aria-label="Menu principal">
        <RouterLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="nav-link"
          :class="{ 'router-link-active': l.to === '/' && ($route.path === '/' || $route.path.startsWith('/orcamentos')) }"
        >
          {{ l.label }}
        </RouterLink>
      </nav>
      <div class="d-flex align-items-center gap-1 ms-auto ms-md-0">
        <InstallButton
          v-if="canOffer"
          :btn-class="`btn btn-outline-primary btn-install-nav${mode !== 'prompt' ? ' d-md-none' : ''}`"
          label="Instalar"
        />
        <button v-if="hasPix" type="button" class="btn btn-link btn-support d-md-none px-2" @click="$emit('support')">
          <i class="bi bi-heart-fill heart-beat"></i> Apoie
        </button>
        <!-- Cotaí Pro (só no app Android) -->
        <RouterLink v-if="PRO_AVAILABLE" to="/pro" class="btn btn-pro-nav" :class="{ 'is-pro': pro.isPro }">
          <i class="bi bi-gem"></i> {{ pro.isPro ? 'Pro' : 'Seja Pro' }}
        </RouterLink>
      </div>
    </div>
  </header>

  <nav class="bottom-nav d-md-none" aria-label="Menu principal">
    <RouterLink
      v-for="l in links"
      :key="l.to"
      :to="l.to"
      :class="{ 'router-link-active': l.to === '/' && ($route.path === '/' || $route.path.startsWith('/orcamentos')) }"
    >
      <i class="bi" :class="l.icon"></i>
      <span>{{ l.label }}</span>
    </RouterLink>
  </nav>
</template>
