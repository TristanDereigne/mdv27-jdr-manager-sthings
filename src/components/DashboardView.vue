<script setup lang="ts">

  import { useUserStore } from '../stores/userStore'

  const userStore = useUserStore()

</script>


<template>

  <div class="flex flex-col gap-8">
    <div class="flex flex-col gap-2">
      <h1 class="blinking text-5xl">The basement</h1>
      <p class="text-center text-xl text-white italic">Where we make decisions...</p>
    </div>

    <RouterLink to="/">Go to home</RouterLink>
    <div>
      <p class="text-white text-xl">Bienvenue, {{ userStore.pseudo }}</p>
    </div>
  </div>

</template>

<style scoped>

</style>