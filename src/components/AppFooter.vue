<script setup>
import config from '@/config'
import { usePlatform } from '@/composables/usePlatform'
import { PRO_AVAILABLE } from '@/stores/pro'

defineEmits(['support'])
// Apoio via Pix só na web (a Google Play não permite pagamentos externos no app)
const hasPix = !!config.pix.key && usePlatform().isWeb
const year = new Date().getFullYear()
const publisherUrl = config.publisher.url
</script>

<template>
  <footer class="app-footer border-top mt-5 pt-3 text-center">
    <p class="mb-2">
      {{ config.appName }} · um produto
      <a v-if="publisherUrl" :href="publisherUrl" target="_blank" rel="noopener" class="fw-semibold">{{ config.publisher.name }}</a>
      <RouterLink v-else to="/sobre" class="fw-semibold">{{ config.publisher.name }}</RouterLink>
    </p>
    <p v-if="config.publisher.instagram" class="mb-2">
      <a
        :href="`https://www.instagram.com/${config.publisher.instagram}/`"
        target="_blank"
        rel="noopener"
        :aria-label="`Instagram @${config.publisher.instagram}`"
      >
        <i class="bi bi-instagram"></i> @{{ config.publisher.instagram }}
      </a>
    </p>
    <p class="mb-2 d-flex flex-wrap justify-content-center align-items-center gap-2">
      <span><i class="bi bi-shield-lock"></i> Seus dados ficam só neste aparelho.</span>
      <RouterLink to="/privacidade">Privacidade</RouterLink>
      <span aria-hidden="true">·</span>
      <RouterLink to="/sobre">Sobre</RouterLink>
    </p>
    <!-- Cotaí Pro (só no app Android) -->
    <p v-if="PRO_AVAILABLE" class="mb-2">
      <RouterLink to="/pro" class="fw-semibold"><i class="bi bi-gem"></i> {{ config.appName }} Pro</RouterLink>
    </p>
    <p v-if="hasPix" class="mb-2">
      <button type="button" class="btn btn-link btn-support p-0" @click="$emit('support')">
        <i class="bi bi-heart-fill heart-beat"></i> Apoie este projeto
      </button>
    </p>
    <p class="mb-0 small">© {{ year }} {{ config.publisher.legalName }}</p>
  </footer>
</template>
