<script setup lang="ts">
// LibraryObjets.vue - CRUD component for managing Objets (Items)
// Developer B - Library Components
import { ref, computed } from 'vue'
import { useEntityStore } from '@/stores/entityStore'
import { SearchInput, EntityList, EntityModal, ConfirmModal, EmptyState } from '@/components/common'
import type { Objet } from '@/models/game'

// Store
const entityStore = useEntityStore()

// Reactive state
const searchQuery = ref('')
const isModalOpen = ref(false)
const modalMode = ref<'create' | 'edit'>('create')
const selectedEntity = ref<Objet | null>(null)
const isConfirmDeleteOpen = ref(false)
const entityToDelete = ref<Objet | null>(null)

// Computed - get objets from store
const objets = computed(() => entityStore.objets)

/**
 * Open modal to create a new objet
 */
function openCreateModal() {
  modalMode.value = 'create'
  selectedEntity.value = null
  isModalOpen.value = true
}

/**
 * Open modal to edit an existing objet
 */
function openEditModal(objet: Objet) {
  modalMode.value = 'edit'
  selectedEntity.value = objet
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
function handleSave(entity: Objet) {
  if (modalMode.value === 'create') {
    entityStore.addObjet(entity)
  } else {
    entityStore.updateObjet(entity.id, entity)
  }
  closeModal()
}

/**
 * Open delete confirmation
 */
function openDeleteConfirm(objet: Objet) {
  entityToDelete.value = objet
  isConfirmDeleteOpen.value = true
}

/**
 * Confirm delete
 */
function confirmDelete() {
  if (entityToDelete.value) {
    entityStore.deleteObjet(entityToDelete.value.id)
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
 * Duplicate an objet
 */
function duplicateObjet(objet: Objet) {
  const duplicate: Objet = {
    ...objet,
    id: `objet_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    nom: `${objet.nom} (copie)`
  }
  entityStore.addObjet(duplicate)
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
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            <polyline points="3.29 7 12 12 20.71 7"></polyline>
            <line x1="12" y1="22" x2="12" y2="12"></line>
          </svg>
          Objets
          <span class="library-count">{{ objets.length }}</span>
        </h3>
      </div>

      <div class="library-header-right">
        <SearchInput 
          v-model="searchQuery" 
          placeholder="Rechercher un objet..." 
        />
        <button class="btn btn-accent" @click="openCreateModal">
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
          Nouvel objet
        </button>
      </div>
    </div>

    <!-- Content -->
    <EntityList
      :entities="objets"
      :search-query="searchQuery"
      entity-type="objet"
      @edit="openEditModal"
      @delete="openDeleteConfirm"
      @duplicate="duplicateObjet"
    >
      <template #empty>
        <EmptyState
          title="Aucun objet trouvé"
          :description="searchQuery ? 'Essayez une autre recherche' : 'Créez votre premier objet pour commencer'"
          :icon="searchQuery ? 'search' : 'package'"
          :action-label="searchQuery ? undefined : 'Créer un objet'"
          @action="openCreateModal"
        />
      </template>
    </EntityList>

    <!-- Create/Edit Modal -->
    <EntityModal
      :is-open="isModalOpen"
      :mode="modalMode"
      :entity="selectedEntity"
      entity-type="objet"
      @close="closeModal"
      @save="handleSave"
    />

    <!-- Delete Confirmation Modal -->
    <ConfirmModal
      v-if="isConfirmDeleteOpen"
      title="Supprimer l'objet"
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
  color: var(--color-accent);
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

