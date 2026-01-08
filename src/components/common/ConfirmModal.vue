<script setup lang="ts">
// ConfirmModal.vue - Confirmation dialog component
// Developer B - Common Components
import BaseModal from './BaseModal.vue'

// Props definition
interface Props {
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  confirmVariant?: 'primary' | 'danger' | 'secondary'
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Confirmation',
  confirmText: 'Confirmer',
  cancelText: 'Annuler',
  confirmVariant: 'primary'
})

// Emits definition
const emit = defineEmits<{
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

// Button class based on variant
const confirmButtonClass = {
  primary: 'btn btn-primary',
  danger: 'btn btn-danger',
  secondary: 'btn btn-secondary'
}
</script>

<template>
  <BaseModal :title="props.title" size="sm" @close="emit('cancel')">
    <!-- Message -->
    <p class="text-secondary text-center py-4">
      {{ message }}
    </p>

    <!-- Actions -->
    <template #footer>
      <button class="btn btn-ghost" @click="emit('cancel')">
        {{ cancelText }}
      </button>
      <button 
        :class="confirmButtonClass[confirmVariant]" 
        @click="emit('confirm')"
      >
        {{ confirmText }}
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
/* Additional scoped styles if needed */
</style>

