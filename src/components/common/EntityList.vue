<script setup lang="ts">
// EntityList.vue - Generic list component for displaying entities
// Developer B - Common Components
import { computed } from 'vue'
import type { Lieu, Objet, Indice, PNJ } from '@/models/game'

// Entity type union
type Entity = Lieu | Objet | Indice | PNJ

// Props definition
interface Props {
  entities: Entity[]
  entityType: 'lieu' | 'objet' | 'indice' | 'pnj'
  searchQuery?: string
}

const props = withDefaults(defineProps<Props>(), {
  searchQuery: ''
})

// Emits definition
const emit = defineEmits<{
  (e: 'edit', entity: Entity): void
  (e: 'delete', entity: Entity): void
  (e: 'duplicate', entity: Entity): void
}>()

// Filter entities based on search query
const filteredEntities = computed(() => {
  if (!props.searchQuery.trim()) {
    return props.entities
  }
  
  const query = props.searchQuery.toLowerCase()
  return props.entities.filter(entity => {
    const name = entity.nom.toLowerCase()
    const desc = 'description' in entity 
      ? entity.description.toLowerCase() 
      : 'text' in entity 
        ? entity.text.toLowerCase() 
        : ''
    return name.includes(query) || desc.includes(query)
  })
})

/**
 * Get description or text based on entity type
 */
function getEntityContent(entity: Entity): string {
  if ('description' in entity) {
    return entity.description
  }
  if ('text' in entity) {
    return entity.text
  }
  return ''
}

/**
 * Truncate text to specified length
 */
function truncateText(text: string, maxLength: number = 100): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + '...'
}
</script>

<template>
  <div class="entity-list">
    <!-- Entity cards grid -->
    <div v-if="filteredEntities.length > 0" class="entity-grid">
      <div 
        v-for="entity in filteredEntities" 
        :key="entity.id" 
        class="entity-card"
        :class="{ 'entity-hidden': entity.hidden }"
      >
        <!-- Card Header -->
        <div class="entity-card-header">
          <div class="entity-info">
            <!-- Icon -->
            <div class="entity-icon" :class="`entity-icon-${entityType}`">
              <!-- Map icon for lieu -->
              <svg 
                v-if="entityType === 'lieu'"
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
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>

              <!-- Package icon for objet -->
              <svg 
                v-else-if="entityType === 'objet'"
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

              <!-- Lightbulb icon for indice -->
              <svg 
                v-else-if="entityType === 'indice'"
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

              <!-- User icon for PNJ -->
              <svg 
                v-else-if="entityType === 'pnj'"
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
            </div>

            <!-- Name -->
            <h4 class="entity-card-title">{{ entity.nom }}</h4>
          </div>

          <!-- Hidden badge -->
          <span v-if="entity.hidden" class="badge badge-muted">
            Masqué
          </span>
        </div>

        <!-- Card Content -->
        <p class="entity-card-description">
          {{ truncateText(getEntityContent(entity)) || 'Aucune description' }}
        </p>

        <!-- Card Actions -->
        <div class="entity-card-actions">
          <button 
            class="btn-icon tooltip" 
            data-tooltip="Modifier"
            @click="emit('edit', entity)"
          >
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
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>

          <button 
            class="btn-icon tooltip" 
            data-tooltip="Dupliquer"
            @click="emit('duplicate', entity)"
          >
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
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>

          <button 
            class="btn-icon btn-icon-danger tooltip" 
            data-tooltip="Supprimer"
            @click="emit('delete', entity)"
          >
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
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Empty state slot -->
    <slot v-else name="empty"></slot>
  </div>
</template>

<style scoped>
.entity-list {
  width: 100%;
}

.entity-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.25rem;
}

.entity-card {
  background: var(--color-bg-card);
  border-radius: 12px;
  border: 1px solid var(--color-border);
  padding: 1.25rem;
  transition: all var(--transition-base);
}

.entity-card:hover {
  border-color: var(--color-border-hover);
  box-shadow: var(--shadow-md);
}

.entity-card.entity-hidden {
  opacity: 0.7;
}

.entity-card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.entity-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.entity-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  flex-shrink: 0;
}

.entity-icon-lieu {
  background: rgba(59, 130, 246, 0.15);
  color: #60A5FA;
}

.entity-icon-objet {
  background: rgba(245, 158, 11, 0.15);
  color: var(--color-accent);
}

.entity-icon-indice {
  background: rgba(139, 92, 246, 0.15);
  color: var(--color-primary-light);
}

.entity-icon-pnj {
  background: rgba(16, 185, 129, 0.15);
  color: var(--color-secondary-light);
}

.entity-card-title {
  font-family: 'Cinzel', serif;
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0;
}

.entity-card-description {
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
  line-height: 1.5;
  margin: 0;
  min-height: 3rem;
}

.entity-card-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-border);
}

.btn-icon-danger:hover {
  color: var(--color-danger);
}

@media (max-width: 640px) {
  .entity-grid {
    grid-template-columns: 1fr;
  }
}
</style>

