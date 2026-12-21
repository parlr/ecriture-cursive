<script setup>
import TopBar from '@/components/organisms/TopBar.vue'
import WelcomeDialog from '@/components/organisms/WelcomeDialog.vue'
</script>

<template>
  <div class="flex h-dvh flex-col bg-white text-ink">
    <TopBar />
    <main class="flex min-h-0 flex-1 flex-col">
      <RouterView />
    </main>
    <WelcomeDialog />
  </div>
</template>
