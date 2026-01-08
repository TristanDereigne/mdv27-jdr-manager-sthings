<script setup lang="ts">
// PlayerInventory.vue - Display player's inventory (objects)
// Developer B - Player Components
import { computed } from 'vue'
import { useEntityStore } from '@/stores/entityStore'
import type { Joueur } from '@/models/game'

// Props definition
interface Props {
  player: Joueur | null
}

const props = defineProps<Props>()

// Store
const entityStore = useEntityStore()

// Get player's objects with full details
const playerObjects = computed(() => {
  if (!props.player?.listeObjet) return []
  
  return props.player.listeObjet
    .map(objectId => entityStore.objets.find(o => o.id === objectId))
    .filter(obj => obj && !obj.hidden) // Filter out hidden objects
})
</script>

<template>
  <div class="inventory-section">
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
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
        <polyline points="3.29 7 12 12 20.71 7"></polyline>
        <line x1="12" y1="22" x2="12" y2="12"></line>
      </svg>
      Inventaire
      <span class="item-count">{{ playerObjects.length }}</span>
    </h3>

    <!-- Objects list -->
    <div v-if="playerObjects.length > 0" class="inventory-grid">
      <div
        v-for="objet in playerObjects"
        :key="objet?.id"
        class="inventory-item"
      >
        <!-- Icon -->
        <div class="item-icon">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            stroke-width="2" 
            stroke-linecap="round" 
            stroke-linejoin="round"
          >
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            <polyline points="3.29 7 12 12 20.71 7"></polyline>
            <line x1="12" y1="22" x2="12" y2="12"></line>
          </svg>
        </div>

        <!-- Content -->
        <div class="item-content">
          <h4 class="item-name">{{ objet?.nom }}</h4>
          <p class="item-description">{{ objet?.description || 'Aucune description' }}</p>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="empty-inventory">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="40" 
        height="40" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        stroke-width="1.5" 
        stroke-linecap="round" 
        stroke-linejoin="round"
        class="empty-icon"
      >
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
        <polyline points="3.29 7 12 12 20.71 7"></polyline>
        <line x1="12" y1="22" x2="12" y2="12"></line>
      </svg>
      <p>L'inventaire est vide</p>
    </div>
  </div>
</template>

<style scoped>
.inventory-section {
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
  color: var(--color-accent);
}

.item-count {
  margin-left: auto;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--color-text-muted);
  background: var(--color-bg-main);
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
}

.inventory-grid {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.inventory-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--color-bg-main);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  transition: all var(--transition-fast);
}

.inventory-item:hover {
  border-color: var(--color-accent);
  background: var(--color-bg-card-hover);
}

.item-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(245, 158, 11, 0.1);
  border-radius: 10px;
  color: var(--color-accent);
  flex-shrink: 0;
}

.item-content {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-family: 'Cinzel', serif;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0 0 0.25rem 0;
}

.item-description {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  margin: 0;
  line-height: 1.5;
}

.empty-inventory {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
}

.empty-icon {
  color: var(--color-text-muted);
  opacity: 0.4;
  margin-bottom: 0.75rem;
}

.empty-inventory p {
  color: var(--color-text-muted);
  margin: 0;
}
</style>

