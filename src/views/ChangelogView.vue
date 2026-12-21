<script setup>
const entries = [
  {
    date: '2026-12-21',
    version: '0.3.0',
    type: 'feat',
    scope: 'practice',
    text: 'Touche la lettre de la consigne pour choisir le caractère à tracer dans la liste.',
  },
  {
    date: '2026-12-21',
    version: '0.2.0',
    type: 'feat',
    scope: 'practice',
    text: 'Une consigne « Écris un A » guide l’enfant, chaque réussite à 95 % (réglable) lance des confettis, et la langue se choisit avec un drapeau.',
  },
  {
    date: '2026-12-21',
    version: '0.1.0',
    type: 'feat',
    scope: 'practice',
    text: 'Trace les lettres et les chiffres sur le modèle Marelle LIGNES : à 80 % de ressemblance, on passe au suivant.',
  },
]
</script>

<template>
  <div class="mx-auto w-full max-w-xl overflow-y-auto p-4">
    <h1 class="mb-4 text-3xl font-extrabold">{{ $i18n('changelog-view-title') }}</h1>
    <ol class="grid gap-3">
      <li v-for="entry in entries" :key="entry.version" class="rounded-2xl bg-soft p-4">
        <p class="text-sm text-muted">{{ entry.version }} · {{ entry.date }}</p>
        <p>{{ entry.text }}</p>
      </li>
    </ol>
  </div>
</template>
