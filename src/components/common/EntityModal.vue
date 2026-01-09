<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import BaseModal from './BaseModal.vue'
import type { Lieu, Objet, Indice, PNJ } from '@/models/game'

type Entity = Lieu | Objet | Indice | PNJ

interface Props {
  isOpen: boolean
  mode: 'create' | 'edit'
  entityType: 'lieu' | 'objet' | 'indice' | 'pnj'
  entity?: Entity | null
}

const props = withDefaults(defineProps<Props>(), {
  entity: null
})

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', entity: Entity): void
}>()

const formData = ref({
  id: '',
  nom: '',
  description: '',
  text: '', // Only for Indice
  commentaire: '',
  hidden: false
})

const modalTitle = computed(() => {
  const typeLabels: Record<string, string> = {
    lieu: 'Lieu',
    objet: 'Objet',
    indice: 'Indice',
    pnj: 'PNJ'
  }
  const action = props.mode === 'create' ? 'Créer un' : 'Modifier le'
  return `${action} ${typeLabels[props.entityType]}`
})

const isIndice = computed(() => props.entityType === 'indice')

watch(() => props.entity, (newEntity) => {
  if (newEntity) {
    formData.value = {
      id: newEntity.id,
      nom: newEntity.nom,
      description: 'description' in newEntity ? newEntity.description : '',
      text: 'text' in newEntity ? newEntity.text : '',
      commentaire: newEntity.commentaire,
      hidden: newEntity.hidden
    }
  } else {
    resetForm()
  }
}, { immediate: true })

watch(() => props.isOpen, (isOpen) => {
  if (isOpen && props.mode === 'create') {
    resetForm()
  }
})

function resetForm() {
  formData.value = {
    id: '',
    nom: '',
    description: '',
    text: '',
    commentaire: '',
    hidden: false
  }
}

function generateId(): string {
  return `${props.entityType}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

function handleSubmit() {
  if (!formData.value.nom.trim()) {
    return
  }

  const entity: Entity = {
    id: props.mode === 'create' ? generateId() : formData.value.id,
    nom: formData.value.nom.trim(),
    commentaire: formData.value.commentaire.trim(),
    hidden: formData.value.hidden,
    ...(isIndice.value 
      ? { text: formData.value.text.trim() }
      : { description: formData.value.description.trim() }
    )
  } as Entity

  emit('save', entity)
}

function handleClose() {
  emit('close')
}
</script>

<template>
  <BaseModal 
    v-if="isOpen" 
    :title="modalTitle" 
    size="lg" 
    @close="handleClose"
  >
    <form @submit.prevent="handleSubmit" class="entity-form">
      <div class="form-group">
        <label class="form-label" for="entity-nom">
          Nom <span class="text-danger">*</span>
        </label>
        <input
          id="entity-nom"
          v-model="formData.nom"
          type="text"
          class="form-input"
          placeholder="Entrez le nom..."
          required
        />
      </div>

      <div v-if="!isIndice" class="form-group">
        <label class="form-label" for="entity-description">
          Description
        </label>
        <textarea
          id="entity-description"
          v-model="formData.description"
          class="form-textarea"
          placeholder="Décrivez cet élément..."
          rows="4"
        ></textarea>
      </div>

      <div v-if="isIndice" class="form-group">
        <label class="form-label" for="entity-text">
          Texte de l'indice
        </label>
        <textarea
          id="entity-text"
          v-model="formData.text"
          class="form-textarea"
          placeholder="Entrez le contenu de l'indice..."
          rows="4"
        ></textarea>
      </div>

      <div class="form-group">
        <label class="form-label" for="entity-commentaire">
          Commentaire MJ
          <span class="text-muted text-sm">(visible uniquement en mode édition)</span>
        </label>
        <textarea
          id="entity-commentaire"
          v-model="formData.commentaire"
          class="form-textarea"
          placeholder="Notes pour le Maître du Jeu..."
          rows="3"
        ></textarea>
      </div>

      <div class="form-group">
        <label class="form-checkbox">
          <input
            v-model="formData.hidden"
            type="checkbox"
          />
          <span>Masquer aux joueurs</span>
        </label>
      </div>
    </form>

    <template #footer>
      <button type="button" class="btn btn-ghost" @click="handleClose">
        Annuler
      </button>
      <button 
        type="submit" 
        class="btn btn-primary"
        :disabled="!formData.nom.trim()"
        @click="handleSubmit"
      >
        {{ mode === 'create' ? 'Créer' : 'Enregistrer' }}
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
.entity-form {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.text-sm {
  font-size: 0.75rem;
}
</style>

