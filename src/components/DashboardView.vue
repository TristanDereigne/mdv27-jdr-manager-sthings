<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useUserStore } from '../stores/userStore'
const userStore = useUserStore()
</script>

<template>
  <div class="dashboard-container">
    <div class="dashboard-content">
      <h1 class="dashboard-title">Dashboard MJ</h1>
      <p class="dashboard-subtitle">Bienvenue, {{ userStore.pseudo || 'Maître du Jeu' }}</p>
      <div class="info-card">ℹ️ Cette section est en cours de développement par le Développeur A.</div>
      <div class="quick-actions">
        <RouterLink to="/library" class="action-card">📚 Bibliothèque</RouterLink>
        <RouterLink to="/player" class="action-card">👤 Interface Joueur</RouterLink>
        <RouterLink to="/" class="action-card">🏠 Accueil</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-container { min-height: calc(100vh - 64px); display: flex; align-items: center; justify-content: center; padding: 2rem; }
.dashboard-content { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 1.5rem; }
.dashboard-title { font-family: 'Cinzel', serif; font-size: 2.5rem; background: linear-gradient(135deg, var(--color-text-primary) 0%, var(--color-accent) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.dashboard-subtitle { color: var(--color-text-secondary); font-size: 1.125rem; }
.info-card { padding: 1rem 1.5rem; background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); border-radius: 10px; color: var(--color-info); }
.quick-actions { display: flex; gap: 1rem; margin-top: 1rem; }
.action-card { padding: 1.5rem 2rem; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; color: var(--color-text-secondary); transition: all 0.2s; }
.action-card:hover { border-color: var(--color-primary); color: var(--color-text-primary); transform: translateY(-2px); }
</style>
