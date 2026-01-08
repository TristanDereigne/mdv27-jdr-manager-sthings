<script setup lang="ts">
// LocationSelector.vue - Component for player to move between locations
// Developer B - Player Components
import { ref, computed } from 'vue'
import { useEntityStore } from '@/stores/entityStore'
import { usePlayerStore } from '@/stores/playerStore'
import type { Joueur, Lieu } from '@/models/game'

// Props definition
interface Props {
  player: Joueur | null
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  (e: 'move', lieuId: string): void
}>()

// Stores
const entityStore = useEntityStore()
const playerStore = usePlayerStore()

// Get available locations (not hidden)
const availableLocations = computed(() => {
  return entityStore.lieux.filter(lieu => !lieu.hidden)
})

// Current location
const currentLocation = computed(() => {
  if (!props.player?.idLieu) return null
  return entityStore.lieux.find(l => l.id === props.player?.idLieu) || null
})

// Selected location for movement
const selectedLocationId = ref<string>('')

// Is moving animation
const isMoving = ref(false)

/**
 * Handle location selection and movement
 */
async function handleMove() {
  if (!selectedLocationId.value || !props.player) return
  
  isMoving.value = true
  
  // Simulate movement delay for better UX
  await new Promise(resolve => setTimeout(resolve, 500))
  
  // Update player location in store
  playerStore.updatePlayer(props.player.id, { idLieu: selectedLocationId.value })
  
  emit('move', selectedLocationId.value)
  
  isMoving.value = false
  selectedLocationId.value = ''
}
</script>

<template>
  <div class="location-selector">
    <h3 class="section-title">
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
        <circle cx="12" cy="12" r="10"></circle>
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
      </svg>
      Déplacement
    </h3>

    <!-- Current location -->
    <div class="current-location">
      <span class="label">Position actuelle</span>
      <div class="location-display">
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          width="18" 
          height="18" 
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
        <span>{{ currentLocation?.nom || 'Non défini' }}</span>
      </div>
    </div>

    <!-- Location selector -->
    <div class="move-form">
      <label class="form-label">Se déplacer vers</label>
      <select
        v-model="selectedLocationId"
        class="form-select"
        :disabled="!player || isMoving"
      >
        <option value="">Sélectionner un lieu...</option>
        <option
          v-for="lieu in availableLocations"
          :key="lieu.id"
          :value="lieu.id"
          :disabled="lieu.id === currentLocation?.id"
        >
          {{ lieu.nom }}
          {{ lieu.id === currentLocation?.id ? '(Position actuelle)' : '' }}
        </option>
      </select>

      <button
        class="btn btn-secondary move-btn"
        :disabled="!selectedLocationId || isMoving"
        @click="handleMove"
      >
        <template v-if="isMoving">
          <svg 
            class="animate-spin"
            xmlns="http://www.w3.org/2000/svg" 
            width="18" 
            height="18" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            stroke-width="2" 
            stroke-linecap="round" 
            stroke-linejoin="round"
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
          </svg>
          Déplacement...
        </template>
        <template v-else>
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="18" 
            height="18" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            stroke-width="2" 
            stroke-linecap="round" 
            stroke-linejoin="round"
          >
            <path d="M5 12h14"></path>
            <path d="m12 5 7 7-7 7"></path>
          </svg>
          Se déplacer
        </template>
      </button>
    </div>

    <!-- No player selected -->
    <div v-if="!player" class="no-player-warning">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="16" 
        height="16" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        stroke-width="2" 
        stroke-linecap="round" 
        stroke-linejoin="round"
      >
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      Sélectionnez un joueur pour vous déplacer
    </div>
  </div>
</template>

<style scoped>
.location-selector {
  background: var(--color-bg-card);
  border-radius: 12px;
  border: 1px solid var(--color-border);
  padding: 1.25rem;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: 'Cinzel', serif;
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0 0 1rem 0;
}

.section-title svg {
  color: var(--color-info);
}

.current-location {
  margin-bottom: 1rem;
  padding: 0.875rem;
  background: var(--color-bg-main);
  border-radius: 8px;
  border: 1px solid var(--color-border);
}

.current-location .label {
  display: block;
  font-size: 0.75rem;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
}

.location-display {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: 'Cinzel', serif;
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text-primary);
}

.location-display svg {
  color: #60A5FA;
}

.move-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.move-btn {
  width: 100%;
}

.no-player-warning {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.2);
  border-radius: 8px;
  color: var(--color-warning);
  font-size: 0.875rem;
  margin-top: 1rem;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
</style>

