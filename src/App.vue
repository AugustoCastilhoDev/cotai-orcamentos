<script setup>
import { ref } from 'vue'
import AppNav from './components/AppNav.vue'
import AppFooter from './components/AppFooter.vue'
import ToastContainer from './components/ToastContainer.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import SupportPixModal from './components/SupportPixModal.vue'
import { usePlatform } from './composables/usePlatform'

const showSupport = ref(false)
// A Google Play não permite pagamentos fora da loja: o apoio via Pix existe só na versão web
const { isWeb } = usePlatform()
</script>

<template>
  <AppNav @support="showSupport = true" />
  <main class="app-main">
    <div class="container app-container">
      <RouterView />
      <AppFooter @support="showSupport = true" />
    </div>
  </main>
  <ToastContainer />
  <ConfirmDialog />
  <SupportPixModal v-if="isWeb" :show="showSupport" @close="showSupport = false" />
</template>
