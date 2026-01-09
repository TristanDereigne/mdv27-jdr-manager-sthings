<script setup lang="ts">
// PlayerView.vue - Main player interface view
// Developer B - Player View
import { ref, computed, watch } from 'vue'
import { usePlayerStore } from '@/stores/playerStore'
import { useEntityStore } from '@/stores/entityStore'
import { 
  PlayerSelector, 
  PlayerInventory, 
  SharedClues, 
  LocationSelector,
  QuestList
} from '@/components/player'
import type { Joueur } from '@/models/game'

// Stores
const playerStore = usePlayerStore()
const entityStore = useEntityStore()

// Selected player ID
const selectedPlayerId = ref<string | null>(null)

// Get selected player object
const selectedPlayer = computed<Joueur | null>(() => {
  if (!selectedPlayerId.value) return null
  return playerStore.players.find(p => p.id === selectedPlayerId.value) || null
})

// Get player's current location
const currentLocation = computed(() => {
  if (!selectedPlayer.value?.idLieu) return null
  return entityStore.lieux.find(l => l.id === selectedPlayer.value?.idLieu) || null
})

// Auto-select first player if none selected
watch(() => playerStore.players, (players) => {
  const firstPlayer = players[0]
  if (firstPlayer && !selectedPlayerId.value) {
    selectedPlayerId.value = firstPlayer.id
  }
}, { immediate: true })

/**
 * Handle player selection
 */
function handlePlayerSelect(playerId: string) {
  selectedPlayerId.value = playerId
}

/**
 * Handle player movement
 */
function handlePlayerMove(lieuId: string) {
  // Could trigger additional effects here
  console.log('Player moved to:', lieuId)
}
</script>

<template>
  <div class="player-view">
    <!-- Page Header -->
    <header class="player-page-header">
      <div class="header-content">
        <h1 class="page-title">Interface Joueur</h1>
        <p class="page-subtitle">
          Suivez votre progression, gérez votre inventaire et explorez les lieux
        </p>
      </div>
    </header>

    <!-- Main Content -->
    <main class="player-content">
      <div class="player-layout">
        <!-- Left Sidebar - Player Selection & Actions -->
        <aside class="player-sidebar">
          <!-- Player Selector -->
          <PlayerSelector
            :selected-player-id="selectedPlayerId"
            @select="handlePlayerSelect"
          />

          <!-- Location Selector -->
          <LocationSelector
            :player="selectedPlayer"
            @move="handlePlayerMove"
          />
        </aside>

        <!-- Main Area -->
        <div class="player-main">
          <!-- Player Info Card -->
          <div v-if="selectedPlayer" class="player-info-card animate-fadeIn">
            <div class="player-avatar-large" :class="selectedPlayer.etat === 'vivant' ? 'alive' : 'dead'">
              {{ selectedPlayer.pseudoPerso.charAt(0).toUpperCase() }}
            </div>
            <div class="player-details">
              <h2 class="player-name">{{ selectedPlayer.pseudoPerso }}</h2>
              <div class="player-stats">
                <div class="stat">
                  <span class="stat-label">État</span>
                  <span class="badge" :class="selectedPlayer.etat === 'vivant' ? 'badge-secondary' : 'badge-danger'">
                    {{ selectedPlayer.etat }}
                  </span>
                </div>
                <div class="stat">
                  <span class="stat-label">PV</span>
                  <span class="stat-value">{{ selectedPlayer.pointDeVie }}</span>
                </div>
                <div class="stat">
                  <span class="stat-label">Âge</span>
                  <span class="stat-value">{{ selectedPlayer.age }} ans</span>
                </div>
                <div class="stat">
                  <span class="stat-label">Position</span>
                  <span class="stat-value location">
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      width="14" 
                      height="14" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      stroke-width="2" 
                      stroke-linecap="round" 
                      stroke-linejoin="round"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                      <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    {{ currentLocation?.nom || 'Non défini' }}
                  </span>
                </div>
              </div>
              <p v-if="selectedPlayer.description" class="player-description">
                {{ selectedPlayer.description }}
              </p>
            </div>
          </div>

          <!-- No player selected -->
          <div v-else class="no-player-card">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="48" 
              height="48" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              stroke-width="1.5" 
              stroke-linecap="round" 
              stroke-linejoin="round"
              class="no-player-icon"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            <h3>Aucun joueur sélectionné</h3>
            <p>Sélectionnez un joueur dans la liste pour voir ses informations</p>
          </div>

          <!-- Quest List -->
          <QuestList :player="selectedPlayer" />

          <!-- Inventory & Clues Grid -->
          <div class="content-grid">
            <!-- Player Inventory -->
            <PlayerInventory :player="selectedPlayer" />

            <!-- Shared Clues -->
            <SharedClues />
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.player-view {
  min-height: 100vh;
  background: var(--color-bg-dark);
}

.player-page-header {
  background: linear-gradient(
    135deg,
    rgba(16, 185, 129, 0.1) 0%,
    rgba(139, 92, 246, 0.05) 100%
  );
  border-bottom: 1px solid var(--color-border);
  padding: 2.5rem 2rem;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
}

.page-title {
  font-family: 'Cinzel', serif;
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--color-text-primary);
  margin: 0 0 0.5rem 0;
  background: linear-gradient(135deg, var(--color-text-primary) 0%, var(--color-secondary) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  font-size: 1.125rem;
  color: var(--color-text-secondary);
  margin: 0;
}

.player-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.5rem;
}

.player-layout {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 1.5rem;
}

.player-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.player-main {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* Player Info Card */
.player-info-card {
  display: flex;
  gap: 1.5rem;
  padding: 1.5rem;
  background: var(--color-bg-card);
  border-radius: 12px;
  border: 1px solid var(--color-border);
}

.player-avatar-large {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  font-family: 'Cinzel', serif;
  font-size: 2rem;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
}

.player-avatar-large.alive {
  background: linear-gradient(135deg, var(--color-secondary) 0%, var(--color-secondary-hover) 100%);
  box-shadow: 0 0 30px rgba(16, 185, 129, 0.3);
}

.player-avatar-large.dead {
  background: linear-gradient(135deg, var(--color-danger) 0%, var(--color-danger-hover) 100%);
  box-shadow: 0 0 30px rgba(239, 68, 68, 0.3);
}

.player-details {
  flex: 1;
  min-width: 0;
}

.player-name {
  font-family: 'Cinzel', serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-text-primary);
  margin: 0 0 0.75rem 0;
}

.player-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin-bottom: 1rem;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-label {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-value {
  font-family: 'Cinzel', serif;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-text-primary);
}

.stat-value.location {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.stat-value.location svg {
  color: #60A5FA;
}

.player-description {
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
  line-height: 1.6;
  margin: 0;
}

/* No player card */
.no-player-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  background: var(--color-bg-card);
  border-radius: 12px;
  border: 1px solid var(--color-border);
  text-align: center;
}

.no-player-icon {
  color: var(--color-text-muted);
  opacity: 0.4;
  margin-bottom: 1rem;
}

.no-player-card h3 {
  font-family: 'Cinzel', serif;
  font-size: 1.25rem;
  color: var(--color-text-primary);
  margin: 0 0 0.5rem 0;
}

.no-player-card p {
  color: var(--color-text-muted);
  margin: 0;
}

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
}

/* Responsive */
@media (max-width: 1024px) {
  .player-layout {
    grid-template-columns: 1fr;
  }

  .player-sidebar {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .player-sidebar > * {
    flex: 1;
    min-width: 280px;
  }

  .content-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .player-page-header {
    padding: 1.5rem 1rem;
  }

  .page-title {
    font-size: 1.75rem;
  }

  .player-content {
    padding: 1rem;
  }

  .player-info-card {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .player-stats {
    justify-content: center;
  }

  .player-sidebar {
    flex-direction: column;
  }

  .player-sidebar > * {
    min-width: auto;
  }
}
</style>

