<script setup lang="ts">
// LibraryPnj.vue - CRUD component for managing PNJ (Non-Player Characters)
// Developer B - Library Components
import { ref, computed } from 'vue'
import { useEntityStore } from '@/stores/entityStore'
import { SearchInput, EntityList, EntityModal, ConfirmModal, EmptyState } from '@/components/common'
import type { PNJ } from '@/models/game'

// Store
const entityStore = useEntityStore()

// Reactive state
const searchQuery = ref('')
const isModalOpen = ref(false)
const modalMode = ref<'create' | 'edit'>('create')
const selectedEntity = ref<PNJ | null>(null)
const isConfirmDeleteOpen = ref(false)
const entityToDelete = ref<PNJ | null>(null)

// Computed - get pnjs from store
const pnjs = computed(() => entityStore.pnjs)

/**
 * Open modal to create a new PNJ
 */
function openCreateModal() {
  modalMode.value = 'create'
  selectedEntity.value = null
  isModalOpen.value = true
}

/**
 * Open modal to edit an existing PNJ
 */
function openEditModal(pnj: PNJ) {
  modalMode.value = 'edit'
  selectedEntity.value = pnj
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
function handleSave(entity: PNJ) {
  if (modalMode.value === 'create') {
    entityStore.addPnj(entity)
  } else {
    entityStore.updatePnj(entity.id, entity)
  }
  closeModal()
}

/**
 * Open delete confirmation
 */
function openDeleteConfirm(pnj: PNJ) {
  entityToDelete.value = pnj
  isConfirmDeleteOpen.value = true
}

/**
 * Confirm delete
 */
function confirmDelete() {
  if (entityToDelete.value) {
    entityStore.deletePnj(entityToDelete.value.id)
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
 * Duplicate a PNJ
 */
function duplicatePnj(pnj: PNJ) {
  const duplicate: PNJ = {
    ...pnj,
    id: `pnj_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    nom: `${pnj.nom} (copie)`
  }
  entityStore.addPnj(duplicate)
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
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          PNJ
          <span class="library-count">{{ pnjs.length }}</span>
        </h3>
      </div>

      <div class="library-header-right">
        <SearchInput 
          v-model="searchQuery" 
          placeholder="Rechercher un PNJ..." 
        />
        <button class="btn btn-secondary" @click="openCreateModal">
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
          Nouveau PNJ
        </button>
      </div>
    </div>

    <!-- Content -->
    <EntityList
      :entities="pnjs"
      :search-query="searchQuery"
      entity-type="pnj"
      @edit="openEditModal"
      @delete="openDeleteConfirm"
      @duplicate="duplicatePnj"
    >
      <template #empty>
        <EmptyState
          title="Aucun PNJ trouvé"
          :description="searchQuery ? 'Essayez une autre recherche' : 'Créez votre premier personnage non-joueur'"
          :icon="searchQuery ? 'search' : 'users'"
          :action-label="searchQuery ? undefined : 'Créer un PNJ'"
          @action="openCreateModal"
        />
      </template>
    </EntityList>

    <!-- Create/Edit Modal -->
    <EntityModal
      :is-open="isModalOpen"
      :mode="modalMode"
      :entity="selectedEntity"
      entity-type="pnj"
      @close="closeModal"
      @save="handleSave"
    />

    <!-- Delete Confirmation Modal -->
    <ConfirmModal
      v-if="isConfirmDeleteOpen"
      title="Supprimer le PNJ"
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
  color: var(--color-secondary-light);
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

