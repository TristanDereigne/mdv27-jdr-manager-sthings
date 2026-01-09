<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEntityStore } from "@/stores/entityStore"
import { BaseModal, ConfirmModal, EmptyState, SearchInput } from "@/components/common"

const entityStore = useEntityStore()

type ContentType = 'lieu' | 'objet' | 'indice'
const currentType = ref<ContentType>('lieu')
const searchQuery = ref('')
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const selectedId = ref<string | null>(null)

const form = ref<any>({
  id: '',
  nom: '',
  description: '',
  text: '', // Pour indice
  commentaire: '',
  hidden: false
})

const tabs = [
  { id: 'lieu', label: 'Lieux' },
  { id: 'objet', label: 'Objets' },
  { id: 'indice', label: 'Indices' }
]

const filteredItems = computed(() => {
  let items: any[] = []
  if (currentType.value === 'lieu') items = entityStore.lieux
  else if (currentType.value === 'objet') items = entityStore.objets
  else if (currentType.value === 'indice') items = entityStore.indices

  if (!searchQuery.value) return items
  return items.filter(i => i.nom.toLowerCase().includes(searchQuery.value.toLowerCase()))
})

function openCreate() {
  isEditing.value = false
  form.value = { id: '', nom: '', description: '', text: '', commentaire: '', hidden: false }
  showModal.value = true
}

function openEdit(item: any) {
  isEditing.value = true
  form.value = { ...item }
  showModal.value = true
}

function confirmDelete(id: string) {
  selectedId.value = id
  showDeleteModal.value = true
}

function handleDelete() {
  if (selectedId.value) {
    if (currentType.value === 'lieu') entityStore.deleteLieu(selectedId.value)
    else if (currentType.value === 'objet') entityStore.deleteObjet(selectedId.value)
    else if (currentType.value === 'indice') entityStore.deleteIndice(selectedId.value)
    showDeleteModal.value = false
    selectedId.value = null
  }
}

function saveItem() {
  if (!form.value.nom) return

  const payload = { ...form.value }

  if (!isEditing.value) {
    payload.id = crypto.randomUUID()
    if (currentType.value === 'lieu') entityStore.addLieu(payload)
    else if (currentType.value === 'objet') entityStore.addObjet(payload)
    else if (currentType.value === 'indice') entityStore.addIndice(payload)
  } else {
    if (currentType.value === 'lieu') entityStore.updateLieu(payload.id, payload)
    else if (currentType.value === 'objet') entityStore.updateObjet(payload.id, payload)
    else if (currentType.value === 'indice') entityStore.updateIndice(payload.id, payload)
  }
  showModal.value = false
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex gap-2 border-b border-white/10 pb-4">
      <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="currentType = tab.id as ContentType"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          :class="currentType === tab.id ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'"
      >
        {{ tab.label }}
      </button>
    </div>

    <div class="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
      <div class="w-full sm:w-64">
        <SearchInput v-model="searchQuery" :placeholder="`Rechercher ${currentType}...`" />
      </div>
      <button @click="openCreate" class="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200 bg-amber-600 hover:bg-amber-700 text-white">
        <span>Ajouter</span>
      </button>
    </div>

    <div v-if="filteredItems.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="item in filteredItems" :key="item.id" class="group relative bg-[#1e1e1e] border border-white/10 rounded-xl overflow-hidden hover:border-amber-500/50 transition-all duration-300">
        <div class="p-6 space-y-4">
          <div class="flex justify-between items-start">
            <h3 class="text-xl font-serif font-bold text-gray-100 group-hover:text-amber-500 transition-colors truncate pr-4">
              {{ item.nom }}
            </h3>
            <span v-if="item.hidden" class="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded">Masqué</span>
          </div>
          <p class="text-gray-400 text-sm line-clamp-3 h-15">
            {{ currentType === 'indice' ? item.text : item.description || '...' }}
          </p>
          <div class="pt-4 border-t border-white/5 flex justify-end gap-2">
            <button @click="openEdit(item)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
            <button @click="confirmDelete(item.id)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-red-400"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
          </div>
        </div>
      </div>
    </div>

    <EmptyState v-else title="Aucun contenu" description="Ajoutez des éléments à votre bibliothèque." icon="package" actionLabel="Créer" @action="openCreate" />

    <BaseModal v-if="showModal" :title="isEditing ? 'Modifier' : 'Créer'" size="lg" @close="showModal = false">
      <div class="space-y-4">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Nom <span class="text-red-500">*</span></label>
          <input v-model="form.nom" type="text" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none" required />
        </div>

        <div v-if="currentType === 'indice'" class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Contenu de l'indice</label>
          <textarea v-model="form.text" rows="3" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none"></textarea>
        </div>
        <div v-else class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Description</label>
          <textarea v-model="form.description" rows="3" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none"></textarea>
        </div>

        <div class="flex items-center gap-2 pt-2">
          <input v-model="form.hidden" type="checkbox" class="accent-amber-600 w-4 h-4" />
          <span class="text-gray-400 text-sm">Masquer aux joueurs</span>
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Commentaire MJ</label>
          <textarea v-model="form.commentaire" rows="2" class="w-full rounded-lg px-4 py-2 outline-none bg-blue-900/10 border border-blue-500/30 text-blue-100"></textarea>
        </div>
      </div>
      <template #footer>
        <button @click="showModal = false" class="px-4 py-2 rounded-lg font-medium text-gray-400 hover:text-white">Annuler</button>
        <button @click="saveItem" class="px-4 py-2 rounded-lg font-medium bg-amber-600 hover:bg-amber-700 text-white">Enregistrer</button>
      </template>
    </BaseModal>

    <ConfirmModal v-if="showDeleteModal" title="Supprimer ?" message="Irréversible." confirmText="Supprimer" confirmVariant="danger" @confirm="handleDelete" @cancel="showDeleteModal = false" />
  </div>
</template>