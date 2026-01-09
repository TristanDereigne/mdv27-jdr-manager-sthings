<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Quete } from "@/models/game"
import { useQuestStore } from "@/stores/questStore"
import { useEntityStore } from "@/stores/entityStore"
import { useChapterStore } from "@/stores/chapterStore" // Import store chapitre
import { BaseModal, ConfirmModal, EmptyState, SearchInput } from "@/components/common"

const questStore = useQuestStore()
const entityStore = useEntityStore()
const chapterStore = useChapterStore()

const searchQuery = ref('')
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const selectedId = ref<string | null>(null)
const selectedChapterId = ref<string>('') // ID chapitre parent

const defaultForm: Quete = {
  id: '',
  etat: 'inactive',
  description: '',
  nom: '',
  lieu: '',
  commentaire: '',
  mdpActivation: '',
  mdpResolution: '',
  listeRecompenses: [],
  idQueteMaitre: null,
  hidden: false
}

const form = ref<Quete>({ ...defaultForm })

const availableLocations = computed(() => entityStore.lieux)
const availableChapters = computed(() => chapterStore.chapters) // Pour le select

const filteredQuests = computed(() => {
  if (!searchQuery.value) return questStore.quests
  return questStore.quests.filter(q => q.nom.toLowerCase().includes(searchQuery.value.toLowerCase()))
})

function getLieuName(id: string) {
  const lieu = entityStore.lieux.find(l => l.id === id)
  return lieu ? lieu.nom : 'Lieu inconnu'
}

function openCreate() {
  isEditing.value = false
  form.value = { ...defaultForm }
  selectedChapterId.value = ''
  showModal.value = true
}

function openEdit(quest: Quete) {
  isEditing.value = true
  form.value = { ...quest }
  // Trouver le chapitre parent
  const parent = chapterStore.chapters.find(c => c.listeQuetes.includes(quest.id))
  selectedChapterId.value = parent ? parent.id : ''
  showModal.value = true
}

function confirmDelete(id: string) {
  selectedId.value = id
  showDeleteModal.value = true
}

function handleDelete() {
  if (selectedId.value) {
    questStore.deleteQuest(selectedId.value)
    // Retirer du chapitre
    chapterStore.chapters.forEach(c => {
      if (c.listeQuetes.includes(selectedId.value!)) {
        const newList = c.listeQuetes.filter(qid => qid !== selectedId.value)
        chapterStore.updateChapter(c.id, { listeQuetes: newList })
      }
    })
    showDeleteModal.value = false
    selectedId.value = null
  }
}

function saveQuest() {
  if (!form.value.nom) return

  let questId = form.value.id
  if (isEditing.value && questId) {
    questStore.updateQuest(questId, form.value)
  } else {
    questId = crypto.randomUUID()
    const newQuest = { ...form.value, id: questId }
    questStore.addQuest(newQuest)
  }

  // Liaison Chapitre
  if (selectedChapterId.value) {
    chapterStore.chapters.forEach(c => {
      if (c.id !== selectedChapterId.value && c.listeQuetes.includes(questId)) {
        chapterStore.updateChapter(c.id, { listeQuetes: c.listeQuetes.filter(id => id !== questId) })
      }
    })
    const chapter = chapterStore.chapters.find(c => c.id === selectedChapterId.value)
    if (chapter && !chapter.listeQuetes.includes(questId)) {
      chapterStore.updateChapter(chapter.id, { listeQuetes: [...chapter.listeQuetes, questId] })
    }
  }

  showModal.value = false
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
      <div class="w-full sm:w-64">
        <SearchInput v-model="searchQuery" placeholder="Rechercher une quête..." />
      </div>
      <button @click="openCreate" class="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200 bg-amber-600 hover:bg-amber-700 text-white">
        <span>Nouvelle Quête</span>
      </button>
    </div>

    <div v-if="filteredQuests.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="quest in filteredQuests" :key="quest.id" class="group relative bg-[#1e1e1e] border border-white/10 rounded-xl overflow-hidden hover:border-amber-500/50 transition-all duration-300">
        <div class="p-6 space-y-4">
          <div class="flex justify-between items-start">
            <h3 class="text-xl font-serif font-bold text-gray-100 group-hover:text-amber-500 transition-colors truncate pr-4">{{ quest.nom }}</h3>
            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="{'bg-emerald-500/20 text-emerald-300': quest.etat === 'active', 'bg-blue-400/10 text-blue-400': quest.etat === 'terminée', 'bg-red-500/10 text-red-400': quest.etat === 'abandonnée', 'bg-gray-500/10 text-gray-500': quest.etat === 'inactive'}">{{ quest.etat }}</span>
          </div>
          <div class="flex items-center gap-2 text-sm text-amber-500/80">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            {{ getLieuName(quest.lieu) }}
          </div>
          <p class="text-gray-400 text-sm line-clamp-2 h-10">{{ quest.description || 'Aucune description...' }}</p>
          <div class="pt-4 border-t border-white/5 flex justify-between items-center">
            <div class="flex gap-2 text-xs text-gray-500"><span v-if="quest.mdpResolution" title="Mot de passe final">🔑</span></div>
            <div class="flex gap-2">
              <button @click="openEdit(quest)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white transition-colors"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
              <button @click="confirmDelete(quest.id)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-red-400 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <EmptyState v-else title="Aucune quête" description="Créez des quêtes." icon="map" actionLabel="Créer" @action="openCreate" />

    <BaseModal v-if="showModal" :title="isEditing ? 'Modifier' : 'Nouvelle quête'" size="lg" @close="showModal = false">
      <div class="space-y-4">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Chapitre parent</label>
          <select v-model="selectedChapterId" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none">
            <option value="">-- Aucun --</option>
            <option v-for="c in availableChapters" :key="c.id" :value="c.id">{{ c.nom }}</option>
          </select>
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Nom <span class="text-red-500">*</span></label>
          <input v-model="form.nom" type="text" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none" required />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium text-gray-400">Lieu</label>
            <select v-model="form.lieu" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none">
              <option value="">-- Lieu --</option>
              <option v-for="lieu in availableLocations" :key="lieu.id" :value="lieu.id">{{ lieu.nom }}</option>
            </select>
          </div>
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium text-gray-400">État</label>
            <select v-model="form.etat" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none">
              <option value="inactive">Inactive</option>
              <option value="active">Active</option>
              <option value="terminée">Terminée</option>
              <option value="abandonnée">Abandonnée</option>
            </select>
          </div>
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Description</label>
          <textarea v-model="form.description" rows="3" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-4 bg-white/5 p-4 rounded-lg border border-white/10">
          <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">MDP Activation</label><input v-model="form.mdpActivation" type="text" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white outline-none" /></div>
          <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">MDP Résolution</label><input v-model="form.mdpResolution" type="text" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white outline-none" /></div>
        </div>
        <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">Commentaire MJ</label><textarea v-model="form.commentaire" rows="2" class="w-full rounded-lg px-4 py-2 outline-none bg-blue-900/10 border border-blue-500/30 text-blue-100"></textarea></div>
      </div>
      <template #footer>
        <button @click="showModal = false" class="px-4 py-2 rounded-lg font-medium text-gray-400 hover:text-white">Annuler</button>
        <button @click="saveQuest" class="px-4 py-2 rounded-lg font-medium bg-amber-600 hover:bg-amber-700 text-white" :disabled="!form.nom">Enregistrer</button>
      </template>
    </BaseModal>

    <ConfirmModal v-if="showDeleteModal" title="Supprimer ?" message="Irréversible." confirmText="Supprimer" confirmVariant="danger" @confirm="handleDelete" @cancel="showDeleteModal = false" />
  </div>
</template>