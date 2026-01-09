<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuestStore } from '@/stores/questStore'
import { useEntityStore } from '@/stores/entityStore'
import { usePasswordVerification } from '@/composables/usePasswordVerification'
import { PasswordModal } from '@/components/player'
import type { Joueur, Quete } from '@/models/game'

interface Props {
  player: Joueur | null
}
const props = defineProps<Props>()

const questStore = useQuestStore()
const entityStore = useEntityStore()
const { activateQuest, resolveQuest, isAtQuestLocation } = usePasswordVerification()

const searchQuery = ref('')
const filterStatus = ref<string>('all')
const isPasswordModalOpen = ref(false)
const passwordModalConfig = ref({
  title: '',
  description: '',
  actionLabel: '',
  questId: '',
  action: '' as 'activate' | 'resolve'
})
const feedbackMessage = ref({ text: '', type: '' as 'success' | 'error' | '' })

const visibleQuests = computed(() => questStore.quests.filter(q => !q.hidden))

const filteredQuests = computed(() => {
  let quests = visibleQuests.value
  if (filterStatus.value !== 'all') quests = quests.filter(q => q.etat === filterStatus.value)
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    quests = quests.filter(q => q.nom.toLowerCase().includes(query) || q.description.toLowerCase().includes(query))
  }
  return quests
})

function getLocationName(locationId: string): string {
  return entityStore.lieux.find(l => l.id === locationId)?.nom || 'Lieu inconnu'
}

function getStatusClass(status: string): string {
  const classes: Record<string, string> = { inactive: 'badge-muted', active: 'badge-secondary', terminee: 'badge-primary', abandonnee: 'badge-danger' }
  return classes[status] || 'badge-muted'
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = { inactive: 'Inactive', active: 'Active', terminee: 'Terminée', abandonnee: 'Abandonnée' }
  return labels[status] || status
}

function canResolveQuest(quest: Quete): boolean {
  if (!props.player) return false
  if (quest.etat !== 'active') return false
  return isAtQuestLocation(props.player, quest)
}

function openActivateModal(quest: Quete) {
  passwordModalConfig.value = { title: 'Activer la quête', description: `Entrez le mot de passe pour activer "${quest.nom}"`, actionLabel: 'Activer', questId: quest.id, action: 'activate' }
  isPasswordModalOpen.value = true
}

function openResolveModal(quest: Quete) {
  passwordModalConfig.value = { title: 'Résoudre la quête', description: `Entrez le mot de passe pour terminer "${quest.nom}"`, actionLabel: 'Résoudre', questId: quest.id, action: 'resolve' }
  isPasswordModalOpen.value = true
}

function handlePasswordSubmit(password: string) {
  if (!props.player) return
  const result = passwordModalConfig.value.action === 'activate' 
    ? activateQuest(passwordModalConfig.value.questId, password)
    : resolveQuest(passwordModalConfig.value.questId, password, props.player.id)

  if (result.success) {
    feedbackMessage.value = { text: result.message, type: 'success' }
    isPasswordModalOpen.value = false
    setTimeout(() => { feedbackMessage.value = { text: '', type: '' } }, 3000)
  } else {
    feedbackMessage.value = { text: result.message, type: 'error' }
  }
}

function closeModal() {
  isPasswordModalOpen.value = false
  feedbackMessage.value = { text: '', type: '' }
}
</script>

<template>
  <div class="quest-list-section">
    <div class="section-header">
      <h3 class="section-title">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <line x1="10" y1="9" x2="8" y2="9"></line>
        </svg>
        Quêtes
        <span class="count">{{ filteredQuests.length }}</span>
      </h3>
    </div>

    <div class="filters">
      <input v-model="searchQuery" type="text" class="form-input search" placeholder="Rechercher une quête..." />
      <select v-model="filterStatus" class="form-select filter">
        <option value="all">Tous les statuts</option>
        <option value="inactive">Inactives</option>
        <option value="active">Actives</option>
        <option value="terminee">Terminées</option>
        <option value="abandonnee">Abandonnées</option>
      </select>
    </div>

    <div v-if="feedbackMessage.text" class="feedback" :class="feedbackMessage.type">{{ feedbackMessage.text }}</div>

    <div v-if="filteredQuests.length > 0" class="quests-grid">
      <div v-for="quest in filteredQuests" :key="quest.id" class="quest-card" :class="quest.etat">
        <div class="quest-header">
          <h4 class="quest-name">{{ quest.nom }}</h4>
          <span class="badge" :class="getStatusClass(quest.etat)">{{ getStatusLabel(quest.etat) }}</span>
        </div>
        <p class="quest-description">{{ quest.description || 'Aucune description' }}</p>
        <div class="quest-location">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          {{ getLocationName(quest.lieu) }}
          <span v-if="player && isAtQuestLocation(player, quest)" class="here-badge">Vous êtes ici</span>
        </div>
        <div class="quest-actions">
          <button v-if="quest.etat === 'inactive' && quest.mdpActivation" class="btn btn-sm btn-ghost" @click="openActivateModal(quest)">🔓 Activer</button>
          <button v-if="quest.etat === 'active'" class="btn btn-sm btn-primary" :disabled="!canResolveQuest(quest)" :title="!canResolveQuest(quest) ? 'Vous devez être au bon endroit' : ''" @click="openResolveModal(quest)">✓ Résoudre</button>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <p>{{ searchQuery ? 'Aucune quête trouvée' : 'Aucune quête disponible' }}</p>
    </div>

    <PasswordModal :is-open="isPasswordModalOpen" :title="passwordModalConfig.title" :description="passwordModalConfig.description" :action-label="passwordModalConfig.actionLabel" @close="closeModal" @submit="handlePasswordSubmit" />
  </div>
</template>

<style scoped>
.quest-list-section { background: var(--color-bg-card); border-radius: 12px; border: 1px solid var(--color-border); padding: 1.25rem; }
.section-header { margin-bottom: 1rem; }
.section-title { display: flex; align-items: center; gap: 0.5rem; font-family: 'Cinzel', serif; font-size: 1rem; font-weight: 600; color: var(--color-text-primary); margin: 0; }
.section-title svg { color: var(--color-accent); }
.count { margin-left: auto; font-size: 0.75rem; color: var(--color-text-muted); background: var(--color-bg-main); padding: 0.25rem 0.5rem; border-radius: 9999px; }
.filters { display: flex; gap: 0.75rem; margin-bottom: 1rem; }
.search { flex: 1; }
.filter { width: 180px; }
.feedback { padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1rem; font-size: 0.875rem; }
.feedback.success { background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); color: var(--color-success); }
.feedback.error { background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); color: var(--color-danger); }
.quests-grid { display: flex; flex-direction: column; gap: 0.75rem; }
.quest-card { padding: 1rem; background: var(--color-bg-main); border: 1px solid var(--color-border); border-radius: 10px; transition: all 0.2s; }
.quest-card.active { border-color: var(--color-secondary); }
.quest-card.terminee { opacity: 0.7; }
.quest-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem; }
.quest-name { font-family: 'Cinzel', serif; font-size: 1rem; font-weight: 600; color: var(--color-text-primary); margin: 0; }
.quest-description { font-size: 0.875rem; color: var(--color-text-secondary); margin: 0 0 0.75rem 0; line-height: 1.5; }
.quest-location { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8125rem; color: var(--color-text-muted); margin-bottom: 0.75rem; }
.here-badge { background: rgba(16, 185, 129, 0.2); color: var(--color-secondary-light); padding: 0.125rem 0.5rem; border-radius: 4px; font-size: 0.6875rem; font-weight: 600; text-transform: uppercase; }
.quest-actions { display: flex; gap: 0.5rem; padding-top: 0.75rem; border-top: 1px solid var(--color-border); }
.btn-sm { padding: 0.375rem 0.75rem; font-size: 0.8125rem; }
.empty-state { text-align: center; padding: 2rem; color: var(--color-text-muted); }
@media (max-width: 640px) { .filters { flex-direction: column; } .filter { width: 100%; } }
</style>
