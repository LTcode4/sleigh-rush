<template>
  <div class="fullscreen flex flex-col items-center justify-center gap-4 bg-black text-white">
    <p class="font-mono text-display font-bold text-red">404</p>
    <p class="text-body text-white/60">{{ t('notFound.message') }}</p>
    <router-link
      :to="homePath()"
      class="chubby-btn bg-red px-8 py-2 text-title font-black text-white">
      {{ t('notFound.home') }}
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { homePath, t } from 'src/i18n';
</script>
