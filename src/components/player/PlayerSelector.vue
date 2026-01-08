<script setup lang="ts">
// PlayerSelector.vue - Component for selecting active player
// Developer B - Player Components
import { computed } from 'vue'
import { usePlayerStore } from '@/stores/playerStore'
import { useEntityStore } from '@/stores/entityStore'
import type { Joueur } from '@/models/game'

// Props definition
interface Props {
  selectedPlayerId: string | null
}

const props = defineProps<Props>()

// Emits definition
const emit = defineEmits<{
  (e: 'select', playerId: string): void
}>()

// Stores
const playerStore = usePlayerStore()
const entityStore = useEntityStore()

// Get all players
const players = computed(() => playerStore.players)

/**
 * Get player location name
 */
function getPlayerLocation(player: Joueur): string {
  if (!player.idLieu) return 'Non défini'
  const lieu = entityStore.lieux.find(l => l.id === player.idLieu)
  return lieu?.nom || 'Lieu inconnu'
}

/**
 * Get status class based on player state
 */
function getStatusClass(player: Joueur): string {
  return player.etat === 'vivant' ? 'status-alive' : 'status-dead'
}
</script>

<template>
  <div class="player-selector">
    <h3 class="selector-title">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="20" 
        height="20" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        stroke-width="2" 
        stroke-linecap="round" 
        stroke-linejoin="round"
      >
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
      </svg>
      Sélectionner un joueur
    </h3>

    <!-- Players list -->
    <div v-if="players.length > 0" class="players-list">
      <button
        v-for="player in players"
        :key="player.id"
        class="player-card"
        :class="{ 
          selected: props.selectedPlayerId === player.id,
          dead: player.etat === 'mort'
        }"
        @click="emit('select', player.id)"
      >
        <!-- Avatar -->
        <div class="player-avatar" :class="getStatusClass(player)">
          {{ player.pseudoPerso.charAt(0).toUpperCase() }}
        </div>

        <!-- Info -->
        <div class="player-info">
          <span class="player-name">{{ player.pseudoPerso }}</span>
          <span class="player-location">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="12" 
              height="12" 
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
            {{ getPlayerLocation(player) }}
          </span>
        </div>

        <!-- Status badge -->
        <span class="badge" :class="player.etat === 'vivant' ? 'badge-secondary' : 'badge-danger'">
          {{ player.etat }}
        </span>
      </button>
    </div>

    <!-- Empty state -->
    <div v-else class="empty-state-mini">
      <p>Aucun joueur dans la campagne</p>
    </div>
  </div>
</template>

<style scoped>
.player-selector {
  background: var(--color-bg-card);
  border-radius: 12px;
  border: 1px solid var(--color-border);
  padding: 1.25rem;
}

.selector-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: 'Cinzel', serif;
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0 0 1rem 0;
}

.players-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.player-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: var(--color-bg-main);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  cursor: pointer;
  transition: all var(--transition-fast);
  text-align: left;
}

.player-card:hover {
  border-color: var(--color-border-hover);
  background: var(--color-bg-card-hover);
}

.player-card.selected {
  border-color: var(--color-primary);
  background: rgba(139, 92, 246, 0.1);
}

.player-card.dead {
  opacity: 0.6;
}

.player-avatar {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-family: 'Cinzel', serif;
  font-size: 1rem;
  font-weight: 600;
  color: white;
  flex-shrink: 0;
}

.player-avatar.status-alive {
  background: linear-gradient(135deg, var(--color-secondary) 0%, var(--color-secondary-hover) 100%);
}

.player-avatar.status-dead {
  background: linear-gradient(135deg, var(--color-danger) 0%, var(--color-danger-hover) 100%);
}

.player-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.player-name {
  font-family: 'Cinzel', serif;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player-location {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.empty-state-mini {
  padding: 1.5rem;
  text-align: center;
  color: var(--color-text-muted);
}
</style>

