<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Joueur } from "@/models/game"
import { usePlayerStore } from "@/stores/playerStore"
import { useEntityStore } from "@/stores/entityStore"
import { useCampaignStore } from "@/stores/campaignStore" // Import
import { BaseModal, ConfirmModal, EmptyState, SearchInput } from "@/components/common"

const playerStore = usePlayerStore()
const entityStore = useEntityStore()
const campaignStore = useCampaignStore()

const searchQuery = ref('')
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const selectedId = ref<string | null>(null)
const selectedCampaignId = ref<string>('')

const defaultForm: Joueur = {
  id: '',
  etat: 'vivant',
  commentaire: '',
  pseudoPerso: '',
  age: 20,
  description: '',
  pointDeVie: 10,
  listeObjet: [],
  idLieu: ''
}

const form = ref<Joueur>({ ...defaultForm })

const availableLocations = computed(() => entityStore.lieux)
const availableCampaigns = computed(() => campaignStore.campaigns)

const filteredPlayers = computed(() => {
  if (!searchQuery.value) return playerStore.players
  return playerStore.players.filter(p => p.pseudoPerso.toLowerCase().includes(searchQuery.value.toLowerCase()))
})

function getLieuName(id: string) {
  const lieu = entityStore.lieux.find(l => l.id === id)
  return lieu ? lieu.nom : 'Non localisé'
}

function openCreate() {
  isEditing.value = false
  form.value = { ...defaultForm }
  selectedCampaignId.value = ''
  showModal.value = true
}

function openEdit(player: Joueur) {
  isEditing.value = true
  form.value = { ...player }
  const parent = campaignStore.campaigns.find(c => c.listeJoueurs.includes(player.id))
  selectedCampaignId.value = parent ? parent.id : ''
  showModal.value = true
}

function confirmDelete(id: string) {
  selectedId.value = id
  showDeleteModal.value = true
}

function handleDelete() {
  if (selectedId.value) {
    playerStore.deletePlayer(selectedId.value)
    // Retirer de la campagne
    campaignStore.campaigns.forEach(c => {
      if (c.listeJoueurs.includes(selectedId.value!)) {
        const newList = c.listeJoueurs.filter(pid => pid !== selectedId.value)
        campaignStore.updateCampaign(c.id, { listeJoueurs: newList })
      }
    })
    showDeleteModal.value = false
    selectedId.value = null
  }
}

function savePlayer() {
  if (!form.value.pseudoPerso) return

  let playerId = form.value.id
  if (isEditing.value && playerId) {
    playerStore.updatePlayer(playerId, form.value)
  } else {
    playerId = crypto.randomUUID()
    const newPlayer = { ...form.value, id: playerId }
    playerStore.addPlayer(newPlayer)
  }

  // Liaison Campagne
  if (selectedCampaignId.value) {
    campaignStore.campaigns.forEach(c => {
      if (c.id !== selectedCampaignId.value && c.listeJoueurs.includes(playerId)) {
        campaignStore.updateCampaign(c.id, { listeJoueurs: c.listeJoueurs.filter(id => id !== playerId) })
      }
    })
    const campaign = campaignStore.campaigns.find(c => c.id === selectedCampaignId.value)
    if (campaign && !campaign.listeJoueurs.includes(playerId)) {
      campaignStore.updateCampaign(campaign.id, { listeJoueurs: [...campaign.listeJoueurs, playerId] })
    }
  }

  showModal.value = false
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
      <div class="w-full sm:w-64">
        <SearchInput v-model="searchQuery" placeholder="Rechercher un joueur..." />
      </div>
      <button @click="openCreate" class="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200 bg-amber-600 hover:bg-amber-700 text-white">
        <span>Nouveau Joueur</span>
      </button>
    </div>

    <div v-if="filteredPlayers.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="player in filteredPlayers" :key="player.id" class="group relative bg-[#1e1e1e] border border-white/10 rounded-xl overflow-hidden hover:border-amber-500/50 transition-all duration-300">
        <div class="p-6 space-y-4">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-lg flex items-center justify-center text-xl font-bold font-serif" :class="player.etat === 'vivant' ? 'bg-emerald-600/20 text-emerald-500 border border-emerald-500/30' : 'bg-red-600/20 text-red-500 border border-red-500/30'">{{ player.pseudoPerso.charAt(0).toUpperCase() }}</div>
            <div><h3 class="text-lg font-serif font-bold text-gray-100 group-hover:text-amber-500 transition-colors">{{ player.pseudoPerso }}</h3><p class="text-xs text-gray-500">{{ player.age }} ans</p></div>
          </div>
          <div class="grid grid-cols-2 gap-2 text-sm">
            <div class="bg-black/20 p-2 rounded flex flex-col items-center"><span class="text-gray-500 text-xs uppercase">Santé</span><span class="font-bold text-white">{{ player.pointDeVie }} PV</span></div>
            <div class="bg-black/20 p-2 rounded flex flex-col items-center"><span class="text-gray-500 text-xs uppercase">Lieu</span><span class="font-bold text-amber-500 truncate max-w-full">{{ getLieuName(player.idLieu) }}</span></div>
          </div>
          <p class="text-gray-400 text-sm line-clamp-2 h-10">{{ player.description || 'Aucune description...' }}</p>
          <div class="pt-4 border-t border-white/5 flex justify-between items-center">
            <span class="text-xs px-2 py-1 rounded" :class="player.etat === 'vivant' ? 'text-emerald-400' : 'text-red-400'">{{ player.etat === 'vivant' ? 'Vivant' : 'Mort' }}</span>
            <div class="flex gap-2">
              <button @click="openEdit(player)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white transition-colors"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
              <button @click="confirmDelete(player.id)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-red-400 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <EmptyState v-else title="Aucun joueur" description="Ajoutez des joueurs." icon="users" actionLabel="Créer" @action="openCreate" />

    <BaseModal v-if="showModal" :title="isEditing ? 'Modifier' : 'Nouveau joueur'" size="lg" @close="showModal = false">
      <div class="space-y-4">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Campagne active</label>
          <select v-model="selectedCampaignId" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none">
            <option value="">-- Aucune --</option>
            <option v-for="c in availableCampaigns" :key="c.id" :value="c.id">{{ c.nom }}</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">Pseudo <span class="text-red-500">*</span></label><input v-model="form.pseudoPerso" type="text" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none" required /></div>
          <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">Âge</label><input v-model="form.age" type="number" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none" /></div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">PV</label><input v-model="form.pointDeVie" type="number" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none" /></div>
          <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">État</label><select v-model="form.etat" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none"><option value="vivant">Vivant</option><option value="mort">Mort</option></select></div>
        </div>
        <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">Lieu de départ</label><select v-model="form.idLieu" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none"><option value="">-- Sélectionner --</option><option v-for="lieu in availableLocations" :key="lieu.id" :value="lieu.id">{{ lieu.nom }}</option></select></div>
        <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">Description</label><textarea v-model="form.description" rows="3" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 outline-none"></textarea></div>
        <div class="flex flex-col gap-1"><label class="text-sm font-medium text-gray-400">Commentaire MJ</label><textarea v-model="form.commentaire" rows="2" class="w-full rounded-lg px-4 py-2 outline-none bg-blue-900/10 border border-blue-500/30 text-blue-100"></textarea></div>
      </div>
      <template #footer>
        <button @click="showModal = false" class="px-4 py-2 rounded-lg font-medium text-gray-400 hover:text-white">Annuler</button>
        <button @click="savePlayer" class="px-4 py-2 rounded-lg font-medium bg-amber-600 hover:bg-amber-700 text-white" :disabled="!form.pseudoPerso">Enregistrer</button>
      </template>
    </BaseModal>

    <ConfirmModal v-if="showDeleteModal" title="Supprimer ?" message="Irréversible." confirmText="Supprimer" confirmVariant="danger" @confirm="handleDelete" @cancel="showDeleteModal = false" />
  </div>
</template>