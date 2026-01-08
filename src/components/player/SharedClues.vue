<script setup lang="ts">
// SharedClues.vue - Display shared indices/clues for all players
// Developer B - Player Components
import { ref, computed } from 'vue'
import { useEntityStore } from '@/stores/entityStore'
import { useCampaignStore } from '@/stores/campaignStore'

// Props definition (could receive campaign-specific indices in the future)
interface Props {
  campaignId?: string
}

const props = defineProps<Props>()

// Stores
const entityStore = useEntityStore()

// Search query
const searchQuery = ref('')

// Get visible indices (not hidden)
const visibleIndices = computed(() => {
  return entityStore.indices.filter(indice => !indice.hidden)
})

// Filter indices based on search
const filteredIndices = computed(() => {
  if (!searchQuery.value.trim()) {
    return visibleIndices.value
  }
  
  const query = searchQuery.value.toLowerCase()
  return visibleIndices.value.filter(indice => 
    indice.nom.toLowerCase().includes(query) ||
    indice.text.toLowerCase().includes(query)
  )
})

// Track expanded state for each indice
const expandedIndices = ref<Set<string>>(new Set())

/**
 * Toggle expanded state of an indice
 */
function toggleExpand(indiceId: string) {
  if (expandedIndices.value.has(indiceId)) {
    expandedIndices.value.delete(indiceId)
  } else {
    expandedIndices.value.add(indiceId)
  }
}

/**
 * Check if an indice is expanded
 */
function isExpanded(indiceId: string): boolean {
  return expandedIndices.value.has(indiceId)
}
</script>

<template>
  <div class="clues-section">
    <div class="section-header">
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
          <path d="M9 18h6"></path>
          <path d="M10 22h4"></path>
          <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
        </svg>
        Indices Découverts
        <span class="item-count">{{ filteredIndices.length }}</span>
      </h3>
    </div>

    <!-- Search -->
    <div class="search-container-mini">
      <svg 
        class="search-icon" 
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
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
      <input
        v-model="searchQuery"
        type="text"
        class="search-input-mini"
        placeholder="Rechercher un indice..."
      />
    </div>

    <!-- Clues list -->
    <div v-if="filteredIndices.length > 0" class="clues-list">
      <div
        v-for="indice in filteredIndices"
        :key="indice.id"
        class="clue-card"
        :class="{ expanded: isExpanded(indice.id) }"
        @click="toggleExpand(indice.id)"
      >
        <div class="clue-header">
          <!-- Icon -->
          <div class="clue-icon">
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
              <path d="M9 18h6"></path>
              <path d="M10 22h4"></path>
              <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
            </svg>
          </div>

          <!-- Name -->
          <h4 class="clue-name">{{ indice.nom }}</h4>

          <!-- Expand icon -->
          <svg 
            class="expand-icon"
            :class="{ rotated: isExpanded(indice.id) }"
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
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>

        <!-- Expanded content -->
        <div v-if="isExpanded(indice.id)" class="clue-content">
          <p class="clue-text">{{ indice.text || 'Aucun texte disponible' }}</p>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="empty-clues">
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
        <path d="M9 18h6"></path>
        <path d="M10 22h4"></path>
        <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
      </svg>
      <p v-if="searchQuery">Aucun indice trouvé pour "{{ searchQuery }}"</p>
      <p v-else>Aucun indice découvert pour le moment</p>
    </div>
  </div>
</template>

<style scoped>
.clues-section {
  background: var(--color-bg-card);
  border-radius: 12px;
  border: 1px solid var(--color-border);
  padding: 1.25rem;
}

.section-header {
  margin-bottom: 1rem;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: 'Cinzel', serif;
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0;
}

.section-title svg {
  color: var(--color-primary-light);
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

.search-container-mini {
  position: relative;
  margin-bottom: 1rem;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-muted);
}

.search-input-mini {
  width: 100%;
  padding: 0.5rem 0.75rem 0.5rem 2.25rem;
  font-family: 'Crimson Text', Georgia, serif;
  font-size: 0.875rem;
  color: var(--color-text-primary);
  background: var(--color-bg-main);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  outline: none;
  transition: all var(--transition-fast);
}

.search-input-mini:focus {
  border-color: var(--color-border-focus);
}

.search-input-mini::placeholder {
  color: var(--color-text-muted);
}

.clues-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.clue-card {
  background: var(--color-bg-main);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.clue-card:hover {
  border-color: var(--color-primary);
}

.clue-card.expanded {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 1px rgba(139, 92, 246, 0.2);
}

.clue-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem;
}

.clue-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(139, 92, 246, 0.1);
  border-radius: 8px;
  color: var(--color-primary-light);
  flex-shrink: 0;
}

.clue-name {
  flex: 1;
  font-family: 'Cinzel', serif;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0;
}

.expand-icon {
  color: var(--color-text-muted);
  transition: transform var(--transition-fast);
}

.expand-icon.rotated {
  transform: rotate(180deg);
}

.clue-content {
  padding: 0 0.875rem 0.875rem 0.875rem;
  animation: slideDown var(--transition-fast);
}

.clue-text {
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
  line-height: 1.6;
  margin: 0;
  padding: 0.75rem;
  background: rgba(139, 92, 246, 0.05);
  border-radius: 8px;
  border-left: 3px solid var(--color-primary);
}

.empty-clues {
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

.empty-clues p {
  color: var(--color-text-muted);
  margin: 0;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

