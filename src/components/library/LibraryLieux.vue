<script setup lang="ts">
// LibraryLieux.vue - CRUD component for managing Lieux (Locations)
// Developer B - Library Components
import { ref, computed } from 'vue'
import { useEntityStore } from '@/stores/entityStore'
import { SearchInput, EntityList, EntityModal, ConfirmModal, EmptyState } from '@/components/common'
import type { Lieu } from '@/models/game'

// Store
const entityStore = useEntityStore()

// Reactive state
const searchQuery = ref('')
const isModalOpen = ref(false)
const modalMode = ref<'create' | 'edit'>('create')
const selectedEntity = ref<Lieu | null>(null)
const isConfirmDeleteOpen = ref(false)
const entityToDelete = ref<Lieu | null>(null)

// Computed - get lieux from store
const lieux = computed(() => entityStore.lieux)

/**
 * Open modal to create a new lieu
 */
function openCreateModal() {
  modalMode.value = 'create'
  selectedEntity.value = null
  isModalOpen.value = true
}

/**
 * Open modal to edit an existing lieu
 */
function openEditModal(lieu: Lieu) {
  modalMode.value = 'edit'
  selectedEntity.value = lieu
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
function handleSave(entity: Lieu) {
  if (modalMode.value === 'create') {
    entityStore.addLieu(entity)
  } else {
    entityStore.updateLieu(entity.id, entity)
  }
  closeModal()
}

/**
 * Open delete confirmation
 */
function openDeleteConfirm(lieu: Lieu) {
  entityToDelete.value = lieu
  isConfirmDeleteOpen.value = true
}

/**
 * Confirm delete
 */
function confirmDelete() {
  if (entityToDelete.value) {
    entityStore.deleteLieu(entityToDelete.value.id)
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
 * Duplicate a lieu
 */
function duplicateLieu(lieu: Lieu) {
  const duplicate: Lieu = {
    ...lieu,
    id: `lieu_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    nom: `${lieu.nom} (copie)`
  }
  entityStore.addLieu(duplicate)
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
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          Lieux
          <span class="library-count">{{ lieux.length }}</span>
        </h3>
      </div>

      <div class="library-header-right">
        <SearchInput 
          v-model="searchQuery" 
          placeholder="Rechercher un lieu..." 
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
          Nouveau lieu
        </button>
      </div>
    </div>

    <!-- Content -->
    <EntityList
      :entities="lieux"
      :search-query="searchQuery"
      entity-type="lieu"
      @edit="openEditModal"
      @delete="openDeleteConfirm"
      @duplicate="duplicateLieu"
    >
      <template #empty>
        <EmptyState
          title="Aucun lieu trouvé"
          :description="searchQuery ? 'Essayez une autre recherche' : 'Créez votre premier lieu pour commencer'"
          :icon="searchQuery ? 'search' : 'map'"
          :action-label="searchQuery ? undefined : 'Créer un lieu'"
          @action="openCreateModal"
        />
      </template>
    </EntityList>

    <!-- Create/Edit Modal -->
    <EntityModal
      :is-open="isModalOpen"
      :mode="modalMode"
      :entity="selectedEntity"
      entity-type="lieu"
      @close="closeModal"
      @save="handleSave"
    />

    <!-- Delete Confirmation Modal -->
    <ConfirmModal
      v-if="isConfirmDeleteOpen"
      title="Supprimer le lieu"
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
  color: #60A5FA;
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

