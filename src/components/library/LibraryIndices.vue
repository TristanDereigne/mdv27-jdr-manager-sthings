<script setup lang="ts">
// LibraryIndices.vue - CRUD component for managing Indices (Clues)
// Developer B - Library Components
import { ref, computed } from 'vue'
import { useEntityStore } from '@/stores/entityStore'
import { SearchInput, EntityList, EntityModal, ConfirmModal, EmptyState } from '@/components/common'
import type { Indice } from '@/models/game'

// Store
const entityStore = useEntityStore()

// Reactive state
const searchQuery = ref('')
const isModalOpen = ref(false)
const modalMode = ref<'create' | 'edit'>('create')
const selectedEntity = ref<Indice | null>(null)
const isConfirmDeleteOpen = ref(false)
const entityToDelete = ref<Indice | null>(null)

// Computed - get indices from store
const indices = computed(() => entityStore.indices)

/**
 * Open modal to create a new indice
 */
function openCreateModal() {
  modalMode.value = 'create'
  selectedEntity.value = null
  isModalOpen.value = true
}

/**
 * Open modal to edit an existing indice
 */
function openEditModal(indice: Indice) {
  modalMode.value = 'edit'
  selectedEntity.value = indice
  isModalOpen.value = true
}

/**
 * Close modal
 */
function closeModal() {
  isModalOpen.value = false
  selectedEntity.value = null
}

/**
 * Handle save from modal (create or update)
 */
function handleSave(entity: Indice) {
  if (modalMode.value === 'create') {
    entityStore.addIndice(entity)
  } else {
    entityStore.updateIndice(entity.id, entity)
  }
  closeModal()
}

/**
 * Open delete confirmation
 */
function openDeleteConfirm(indice: Indice) {
  entityToDelete.value = indice
  isConfirmDeleteOpen.value = true
}

/**
 * Confirm delete
 */
function confirmDelete() {
  if (entityToDelete.value) {
    entityStore.deleteIndice(entityToDelete.value.id)
    entityToDelete.value = null
  }
  isConfirmDeleteOpen.value = false
}

/**
 * Cancel delete
 */
function cancelDelete() {
  entityToDelete.value = null
  isConfirmDeleteOpen.value = false
}

/**
 * Duplicate an indice
 */
function duplicateIndice(indice: Indice) {
  const duplicate: Indice = {
    ...indice,
    id: `indice_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    nom: `${indice.nom} (copie)`
  }
  entityStore.addIndice(duplicate)
}
</script>

<template>
  <div class="library-section animate-fadeIn">
    <!-- Header -->
    <div class="library-header">
      <div class="library-header-left">
        <h3 class="library-title">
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
            class="library-icon"
          >
            <path d="M9 18h6"></path>
            <path d="M10 22h4"></path>
            <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
          </svg>
          Indices
          <span class="library-count">{{ indices.length }}</span>
        </h3>
      </div>

      <div class="library-header-right">
        <SearchInput 
          v-model="searchQuery" 
          placeholder="Rechercher un indice..." 
        />
        <button class="btn btn-primary" @click="openCreateModal">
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
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Nouvel indice
        </button>
      </div>
    </div>

    <!-- Content -->
    <EntityList
      :entities="indices"
      :search-query="searchQuery"
      entity-type="indice"
      @edit="openEditModal"
      @delete="openDeleteConfirm"
      @duplicate="duplicateIndice"
    >
      <template #empty>
        <EmptyState
          title="Aucun indice trouvé"
          :description="searchQuery ? 'Essayez une autre recherche' : 'Créez votre premier indice pour commencer'"
          :icon="searchQuery ? 'search' : 'lightbulb'"
          :action-label="searchQuery ? undefined : 'Créer un indice'"
          @action="openCreateModal"
        />
      </template>
    </EntityList>

    <!-- Create/Edit Modal -->
    <EntityModal
      :is-open="isModalOpen"
      :mode="modalMode"
      :entity="selectedEntity"
      entity-type="indice"
      @close="closeModal"
      @save="handleSave"
    />

    <!-- Delete Confirmation Modal -->
    <ConfirmModal
      v-if="isConfirmDeleteOpen"
      title="Supprimer l'indice"
      :message="`Êtes-vous sûr de vouloir supprimer '${entityToDelete?.nom}' ? Cette action est irréversible.`"
      confirm-text="Supprimer"
      confirm-variant="danger"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>

<style scoped>
.library-section {
  padding: 1.5rem;
}

.library-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.library-header-left {
  display: flex;
  align-items: center;
}

.library-header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.library-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-family: 'Cinzel', serif;
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0;
}

.library-icon {
  color: var(--color-primary-light);
}

.library-count {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-muted);
  background: var(--color-bg-card);
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
}

@media (max-width: 768px) {
  .library-header {
    flex-direction: column;
    align-items: stretch;
  }

  .library-header-right {
    flex-direction: column;
  }
}
</style>

