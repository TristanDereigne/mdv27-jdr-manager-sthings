<script setup lang="ts">
// PasswordModal.vue - Modal for entering passwords to activate/resolve quests/chapters
// Developer B - Player Components
import { ref, watch } from 'vue'
import BaseModal from '@/components/common/BaseModal.vue'

// Props definition
interface Props {
  isOpen: boolean
  title: string
  description?: string
  actionLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  actionLabel: 'Valider'
})

// Emits definition
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', password: string): void
}>()

// Password input
const password = ref('')
const showPassword = ref(false)
const isSubmitting = ref(false)
const error = ref('')

// Reset when modal opens
watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    password.value = ''
    showPassword.value = false
    error.value = ''
    isSubmitting.value = false
  }
})

/**
 * Handle form submission
 */
async function handleSubmit() {
  if (!password.value.trim()) {
    error.value = 'Veuillez entrer un mot de passe'
    return
  }
  
  isSubmitting.value = true
  error.value = ''
  
  emit('submit', password.value)
}

/**
 * Toggle password visibility
 */
function togglePasswordVisibility() {
  showPassword.value = !showPassword.value
}

/**
 * Set error message (called from parent)
 */
function setError(message: string) {
  error.value = message
  isSubmitting.value = false
}

// Expose setError to parent
defineExpose({ setError })
</script>

<template>
  <BaseModal 
    v-if="isOpen"
    :title="title" 
    size="sm" 
    @close="emit('close')"
  >
    <form @submit.prevent="handleSubmit" class="password-form">
      <!-- Description -->
      <p v-if="description" class="form-description">
        {{ description }}
      </p>

      <!-- Password input -->
      <div class="form-group">
        <label class="form-label" for="password-input">
          Mot de passe
        </label>
        <div class="password-input-wrapper">
          <input
            id="password-input"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            class="form-input"
            placeholder="Entrez le mot de passe..."
            autocomplete="off"
            :disabled="isSubmitting"
          />
          <button
            type="button"
            class="toggle-visibility"
            @click="togglePasswordVisibility"
          >
            <!-- Eye icon (show) -->
            <svg 
              v-if="!showPassword"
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
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <!-- Eye off icon (hide) -->
            <svg 
              v-else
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
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
              <line x1="1" y1="1" x2="23" y2="23"></line>
            </svg>
          </button>
        </div>
      </div>

      <!-- Error message -->
      <p v-if="error" class="error-message">
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          width="14" 
          height="14" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          stroke-width="2" 
          stroke-linecap="round" 
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        {{ error }}
      </p>
    </form>

    <template #footer>
      <button 
        type="button" 
        class="btn btn-ghost" 
        @click="emit('close')"
        :disabled="isSubmitting"
      >
        Annuler
      </button>
      <button 
        type="submit" 
        class="btn btn-primary"
        :disabled="!password.trim() || isSubmitting"
        @click="handleSubmit"
      >
        <template v-if="isSubmitting">
          <svg 
            class="animate-spin"
            xmlns="http://www.w3.org/2000/svg" 
            width="16" 
            height="16" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            stroke-width="2" 
            stroke-linecap="round" 
            stroke-linejoin="round"
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
          </svg>
          Vérification...
        </template>
        <template v-else>
          {{ actionLabel }}
        </template>
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
.password-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-description {
  color: var(--color-text-secondary);
  font-size: 0.9375rem;
  line-height: 1.5;
  margin: 0;
}

.password-input-wrapper {
  position: relative;
}

.password-input-wrapper .form-input {
  padding-right: 3rem;
}

.toggle-visibility {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  padding: 0.25rem;
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: color var(--transition-fast);
}

.toggle-visibility:hover {
  color: var(--color-text-primary);
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 8px;
  color: var(--color-danger);
  font-size: 0.875rem;
  margin: 0;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
</style>

