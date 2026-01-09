<script setup lang="ts">
import BaseModal from './BaseModal.vue'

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

const emit = defineEmits<{
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()

const confirmButtonClass = {
  primary: 'btn btn-primary',
  danger: 'btn btn-danger',
  secondary: 'btn btn-secondary'
}
</script>

<template>
  <BaseModal :title="props.title" size="sm" @close="emit('cancel')">
    <p class="text-secondary text-center py-4">
      {{ message }}
    </p>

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
</style>

