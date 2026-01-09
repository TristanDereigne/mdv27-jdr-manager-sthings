<script setup lang="ts">
import { ref, computed } from 'vue'
import type {Campagne} from "@/models/game";
import {useCampaignStore} from "@/stores/campaignStore";
import {BaseModal, ConfirmModal, EmptyState, SearchInput} from "@/components/common";

const campaignStore = useCampaignStore()

const searchQuery = ref('')
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const selectedId = ref<string | null>(null)

const defaultForm: Campagne = {
  id: '',
  idMJ: '',
  etat: 'brouillon',
  description: '',
  commentaire: '',
  listeChapitres: [],
  listeJoueurs: [],
  nom: ''
}

const form = ref<Campagne>({ ...defaultForm })

const filteredCampaigns = computed(() => {
  if (!searchQuery.value) return campaignStore.campaigns
  return campaignStore.campaigns.filter((c: { nom: string; }) =>
      c.nom.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

function openCreate() {
  isEditing.value = false
  form.value = {
    ...defaultForm,
    idMJ: 'mj-default'
  }
  showModal.value = true
}

function openEdit(campaign: Campagne) {
  isEditing.value = true
  form.value = { ...campaign }
  showModal.value = true
}

function confirmDelete(id: string) {
  selectedId.value = id
  showDeleteModal.value = true
}

function handleDelete() {
  if (selectedId.value) {
    campaignStore.deleteCampaign(selectedId.value)
    showDeleteModal.value = false
    selectedId.value = null
  }
}

function saveCampaign() {
  if (!form.value.nom) return

  if (isEditing.value && form.value.id) {
    campaignStore.updateCampaign(form.value.id, form.value)
  } else {
    const newCampaign: Campagne = {
      ...form.value,
      id: crypto.randomUUID()
    }
    campaignStore.addCampaign(newCampaign)
  }
  showModal.value = false
}

function toggleActive(id: string) {
  campaignStore.campaigns.forEach((c: { id: string; etat: string; }) => {
    if (c.id !== id && c.etat === 'active') {
      campaignStore.updateCampaign(c.id, { etat: 'disponible' })
    }
  })

  const target = campaignStore.campaigns.find((c: { id: string; }) => c.id === id)
  if (target) {
    const newState = target.etat === 'active' ? 'disponible' : 'active'
    campaignStore.updateCampaign(id, { etat: newState })
  }
}

function exportCampaign(campaign: Campagne) {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(campaign))
  const node = document.createElement('a')
  node.href = dataStr
  node.download = `${campaign.nom.replace(/\s+/g, '_')}.cplc.json`
  document.body.appendChild(node)
  node.click()
  node.remove()
}

function handleImport(event: Event) {
  const target = event.target as HTMLInputElement
  if (!target.files?.length) return

  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const json = JSON.parse(e.target?.result as string)
      json.id = crypto.randomUUID()
      json.nom = `${json.nom} (Import)`
      campaignStore.addCampaign(json)
    } catch (err) {
      alert('Fichier invalide')
    }
  }
  if (target.files?.[0]) reader.readAsText(target.files[0]);
}

function triggerImport() {
  document.getElementById('importFile')?.click()
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
      <div class="w-full sm:w-64">
        <SearchInput v-model="searchQuery" placeholder="Rechercher une campagne..." />
      </div>

      <div class="flex gap-3 w-full sm:w-auto">
        <input id="importFile" type="file" accept=".json" class="hidden" @change="handleImport" />
        <button
            @click="triggerImport"
            class="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200 bg-white/10 hover:bg-white/20 text-white border border-white/10"
        >
          <span>Importer</span>
        </button>
        <button
            @click="openCreate"
            class="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200 bg-amber-600 hover:bg-amber-700 text-white"
        >
          <span>Nouvelle Campagne</span>
        </button>
      </div>
    </div>

    <div v-if="filteredCampaigns.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
          v-for="campaign in filteredCampaigns"
          :key="campaign.id"
          class="group relative bg-[#1e1e1e] border border-white/10 rounded-xl overflow-hidden hover:border-amber-500/50 transition-all duration-300"
      >
        <div
            class="absolute top-0 left-0 right-0 h-1"
            :class="{
            'bg-green-500': campaign.etat === 'active',
            'bg-blue-500': campaign.etat === 'disponible',
            'bg-gray-600': campaign.etat === 'brouillon'
          }"
        ></div>

        <div class="p-6 space-y-4">
          <div class="flex justify-between items-start">
            <h3 class="text-xl font-serif font-bold text-gray-100 group-hover:text-amber-500 transition-colors truncate pr-4">
              {{ campaign.nom }}
            </h3>
            <button @click="toggleActive(campaign.id)" :title="campaign.etat === 'active' ? 'Désactiver' : 'Activer'">
              <div class="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors"
                   :class="campaign.etat === 'active' ? 'border-green-500 bg-green-500/20' : 'border-gray-500 hover:border-green-500'">
                <div v-if="campaign.etat === 'active'" class="w-2.5 h-2.5 bg-green-500 rounded-full"></div>
              </div>
            </button>
          </div>

          <p class="text-gray-400 text-sm line-clamp-3 h-15">
            {{ campaign.description || 'Aucune description...' }}
          </p>

          <div class="pt-4 border-t border-white/5 flex justify-between items-center">
            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wide font-serif"
                  :class="{
                'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30': campaign.etat === 'active',
                'text-blue-400 border border-blue-400/30 bg-blue-400/10': campaign.etat === 'disponible',
                'text-gray-500 border border-gray-500/30 bg-gray-500/10': campaign.etat === 'brouillon'
              }"
            >
              {{ campaign.etat }}
            </span>

            <div class="flex gap-2">
              <button @click="exportCampaign(campaign)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white transition-colors" title="Exporter">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              </button>
              <button @click="openEdit(campaign)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white transition-colors" title="Éditer">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </button>
              <button @click="confirmDelete(campaign.id)" class="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-red-400 transition-colors" title="Supprimer">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <EmptyState
        v-else
        title="Aucune campagne trouvée"
        description="Créez votre première campagne pour commencer l'aventure."
        icon="folder"
        actionLabel="Créer une campagne"
        @action="openCreate"
    />

    <BaseModal
        v-if="showModal"
        :title="isEditing ? 'Modifier la campagne' : 'Nouvelle campagne'"
        size="lg"
        @close="showModal = false"
    >
      <div class="space-y-4">
        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Nom <span class="text-red-500">*</span></label>
          <input v-model="form.nom" type="text" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 focus:outline-none transition-colors" placeholder="L'Ombre du Dragon..." required />
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Description</label>
          <textarea v-model="form.description" rows="3" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 focus:outline-none transition-colors"></textarea>
        </div>

        <div class="flex flex-col gap-1">
          <label class="text-sm font-medium text-gray-400">Commentaire MJ (Privé)</label>
          <textarea
              v-model="form.commentaire"
              rows="2"
              class="w-full rounded-lg px-4 py-2 focus:outline-none transition-colors bg-blue-900/10 border border-blue-500/30 text-blue-100 placeholder-blue-300/30 focus:border-blue-400"
              placeholder="Notes visibles uniquement par le MJ...">
          </textarea>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col gap-1">
            <label class="text-sm font-medium text-gray-400">État</label>
            <select v-model="form.etat" class="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-amber-500 focus:outline-none transition-colors">
              <option value="brouillon">Brouillon</option>
              <option value="disponible">Disponible</option>
              <option value="active">Active</option>
            </select>
          </div>
        </div>
      </div>

      <template #footer>
        <button @click="showModal = false" class="px-4 py-2 rounded-lg font-medium transition-colors duration-200 text-gray-400 hover:text-white hover:bg-white/5">Annuler</button>
        <button @click="saveCampaign" class="px-4 py-2 rounded-lg font-medium transition-colors duration-200 bg-amber-600 hover:bg-amber-700 text-white" :disabled="!form.nom">Enregistrer</button>
      </template>
    </BaseModal>

    <ConfirmModal
        v-if="showDeleteModal"
        title="Supprimer la campagne ?"
        message="Cette action est irréversible. Toutes les données associées seront perdues."
        confirmText="Supprimer"
        confirmVariant="danger"
        @confirm="handleDelete"
        @cancel="showDeleteModal = false"
    />
  </div>
</template>