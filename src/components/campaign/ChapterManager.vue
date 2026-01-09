<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Chapitre } from "@/models/game"
import { useChapterStore } from "@/stores/chapterStore"
import { useCampaignStore } from "@/stores/campaignStore" // Import store campagne
import { BaseModal, ConfirmModal, EmptyState, SearchInput } from "@/components/common"

const chapterStore = useChapterStore()
const campaignStore = useCampaignStore() // Init store

const searchQuery = ref('')
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const selectedId = ref<string | null>(null)
const selectedCampaignId = ref<string>('') // ID campagne parente

const defaultForm: Chapitre = {
  id: '',
  listeQuetes: [],
  etat: 'inactif',
  commentaire: '',
  mdpActivation: '',
  mdpResolution: '',
  listeObjetsActivation: [],
  listeRecompenses: [],
  hidden: false,
  nom: '',
  description: ''
}

const form = ref<any>({ ...defaultForm })

// Récupérer la liste des campagnes pour le select
const availableCampaigns = computed(() => campaignStore.campaigns)

const filteredChapters = computed(() => {
  if (!searchQuery.value) return chapterStore.chapters
  return chapterStore.chapters.filter((c: any) =>
      (c.nom || 'Chapitre sans nom').toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

function openCreate() {
  isEditing.value = false
  form.value = { ...defaultForm }
  selectedCampaignId.value = '' // Reset
  showModal.value = true
}

function openEdit(chapter: Chapitre) {
  isEditing.value = true
  form.value = { ...chapter }
  // Trouver à quelle campagne appartient ce chapitre
  const parent = campaignStore.campaigns.find(c => c.listeChapitres.includes(chapter.id))
  selectedCampaignId.value = parent ? parent.id : ''
  showModal.value = true
}

function confirmDelete(id: string) {
  selectedId.value = id
  showDeleteModal.value = true
}

function handleDelete() {
  if (selectedId.value) {
    chapterStore.deleteChapter(selectedId.value)
    // Retirer le chapitre des campagnes
    campaignStore.campaigns.forEach(c => {
      if (c.listeChapitres.includes(selectedId.value!)) {
        const newList = c.listeChapitres.filter(cid => cid !== selectedId.value)
        campaignStore.updateCampaign(c.id, { listeChapitres: newList })
      }
    })
    showDeleteModal.value = false
    selectedId.value = null
  }
}

function saveChapter() {
  let chapterId = form.value.id

  if (isEditing.value && chapterId) {
    chapterStore.updateChapter(chapterId, form.value)
  } else {
    chapterId = crypto.randomUUID()
    const newChapter = { ...form.value, id: chapterId }
    chapterStore.addChapter(newChapter)
  }

  // Mise à jour de la liaison avec la campagne
  if (selectedCampaignId.value) {
    // Retirer de l'ancienne campagne si changement (optionnel mais propre)
    campaignStore.campaigns.forEach(c => {
      if (c.id !== selectedCampaignId.value && c.listeChapitres.includes(chapterId)) {
        campaignStore.updateCampaign(c.id, {
          listeChapitres: c.listeChapitres.filter(id => id !== chapterId)
        })
      }
    })

    // Ajouter à la nouvelle campagne
    const campaign = campaignStore.campaigns.find(c => c.id === selectedCampaignId.value)
    if (campaign && !campaign.listeChapitres.includes(chapterId)) {
      campaignStore.updateCampaign(campaign.id, {
        listeChapitres: [...campaign.listeChapitres, chapterId]
      })
    }
  }

  showModal.value = false
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
      <div class="w-full sm:w-64">
        <SearchInput v-model="searchQuery" placeholder="Rechercher un chapitre..." />
      </div>
      <button @click="openCreate" class="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200 bg-amber-600 hover:bg-amber-700 text-white">
        <span>Nouveau Chapitre</span>
      </button>
    </div>

    <div v-if="filteredChapters.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="chapter in filteredChapters" :key="chapter.id" class="group relative bg-[#1e1e1e] border border-white/10 rounded-xl overflow-hidden hover:border-amber-500/50 transition-all duration-300">
        <div class="p-6 space-y-4">
          <div class="flex justify-between items-start">
            <h3 class="text-xl font-serif font-bold text-gray-100 group-hover:text-amber-500 transition-colors truncate pr-4">{{ chapter.nom || 'Chapitre sans nom' }}</h3>
            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium" :class="{'bg-emerald-500/20 text-emerald-300': chapter.etat === 'actif', 'bg-blue-400/10 text-blue-400': chapter.etat === 'terminé', 'bg-gray-500/10 text-gray-500': chapter.etat === 'inactif'}">{{ chapter.etat }}</span>
          </div>
          <p class="text-gray-400 text-sm line-clamp-3 h-15">{{ (chapter as any).description || 'Aucune description...' }}</p>
          <div class="pt-4 border-t border-white/5 flex justify-between items-center">
            <div class="flex gap-2 text-xs text-gray-500"><span v-if="chapter.mdpActivation" title="Mot de passe requis">🔒 MDP</span></div>
            <div class="flex gap-2">
              <button @click="openEdit(chapter)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white transition-colors"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
              <button @click="confirmDelete(chapter.id)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-red-400 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <EmptyState v-else title="Aucun chapitre" description="Créez des chapitres." icon="folder" actionLabel="Créer" @action="openCreate" />

    <BaseModal v-if="showModal" :title="isEditing ? 'Modifier' : 'Nouveau Chapitre'" size="lg" @close="showModal = false">
      <div class="space-y-4">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Campagne associée</label>
          <select v-model="selectedCampaignId" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none">
            <option value="">-- Aucune (Orphelin) --</option>
            <option v-for="c in availableCampaigns" :key="c.id" :value="c.id">{{ c.nom }}</option>
          </select>
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Nom</label>
          <input v-model="form.nom" type="text" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none" placeholder="Titre..." />
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Description</label>
          <textarea v-model="form.description" rows="3" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium text-gray-400">État</label>
            <select v-model="form.etat" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none">
              <option value="inactif">Inactif</option>
              <option value="actif">Actif</option>
              <option value="terminé">Terminé</option>
            </select>
          </div>
          <div class="flex items-center pt-6">
            <label class="flex items-center gap-2 cursor-pointer text-gray-400">
              <input v-model="form.hidden" type="checkbox" class="accent-amber-600 w-4 h-4" />
              <span>Masquer aux joueurs</span>
            </label>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4 bg-white/5 p-4 rounded-lg border border-white/10">
          <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">MDP Activation</label><input v-model="form.mdpActivation" type="text" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white outline-none" placeholder="Optionnel" /></div>
          <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">MDP Résolution</label><input v-model="form.mdpResolution" type="text" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white outline-none" placeholder="Requis" /></div>
        </div>
        <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">Commentaire MJ</label><textarea v-model="form.commentaire" rows="2" class="w-full rounded-lg px-4 py-2 outline-none bg-blue-900/10 border border-blue-500/30 text-blue-100"></textarea></div>
      </div>
      <template #footer>
        <button @click="showModal = false" class="px-4 py-2 rounded-lg font-medium text-gray-400 hover:text-white">Annuler</button>
        <button @click="saveChapter" class="px-4 py-2 rounded-lg font-medium bg-amber-600 hover:bg-amber-700 text-white">Enregistrer</button>
      </template>
    </BaseModal>

    <ConfirmModal v-if="showDeleteModal" title="Supprimer ?" message="Irréversible." confirmText="Supprimer" confirmVariant="danger" @confirm="handleDelete" @cancel="showDeleteModal = false" />
  </div>
</template>