<script setup lang="ts">
import { storeToRefs } from 'pinia'
import PracticeSession from '@/components/organisms/PracticeSession.vue'
import { useUsersStore } from '@/stores/users.ts'

const { currentId } = storeToRefs(useUsersStore())
</script>

<template>
  <!-- Each child starts a session of their own, never on another child's drawing. -->
  <PracticeSession :key="currentId ?? undefined" />
</template>
