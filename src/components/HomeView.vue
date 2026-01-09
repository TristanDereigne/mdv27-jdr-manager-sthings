<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="home-container">
    <div class="home-content">
      <div class="home-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
          <line x1="12" y1="22" x2="12" y2="15.5"></line>
          <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
          <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
          <line x1="12" y1="2" x2="12" y2="8.5"></line>
        </svg>
      </div>
      <h1 class="home-title">Dungeons & Dragons<span class="home-subtitle">Campaign Manager</span></h1>
      <p class="home-description">Gérez vos campagnes de jeu de rôle, suivez la progression de vos joueurs et organisez vos quêtes.</p>
      <div class="home-actions">
        <RouterLink to="/dashboard" class="btn btn-primary btn-lg">Dashboard MJ</RouterLink>
        <RouterLink to="/player" class="btn btn-secondary btn-lg">Interface Joueur</RouterLink>
      </div>
      <RouterLink to="/library" class="home-link">📚 Bibliothèque de contenus</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.home-container { min-height: calc(100vh - 64px); display: flex; align-items: center; justify-content: center; padding: 2rem; }
.home-content { display: flex; flex-direction: column; align-items: center; text-align: center; max-width: 600px; animation: fadeIn 0.5s ease; }
.home-icon { width: 120px; height: 120px; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(16, 185, 129, 0.1) 100%); border-radius: 24px; margin-bottom: 2rem; color: var(--color-primary-light); }
.home-title { font-family: 'Cinzel', serif; font-size: 2.5rem; font-weight: 700; margin-bottom: 1rem; background: linear-gradient(135deg, var(--color-text-primary) 0%, var(--color-accent) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.home-subtitle { display: block; font-size: 1.5rem; margin-top: 0.5rem; background: linear-gradient(135deg, var(--color-primary-light) 0%, var(--color-secondary-light) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.home-description { font-size: 1.125rem; color: var(--color-text-secondary); margin-bottom: 2rem; }
.home-actions { display: flex; gap: 1rem; margin-bottom: 2rem; }
.btn-lg { padding: 1rem 2rem; font-size: 1rem; }
.home-link { color: var(--color-text-muted); transition: color 0.15s; }
.home-link:hover { color: var(--color-primary-light); }
@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
</style>
