<script setup lang="ts">
// BaseModal.vue - Generic modal component for the application
// Developer B - Common Components
import { onMounted, onUnmounted } from 'vue'

// Props definition
interface Props {
  title: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md'
})

// Emits definition
const emit = defineEmits<{
  (e: 'close'): void
}>()

// Size classes mapping
const sizeClasses: Record<string, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl'
}

/**
 * Handle escape key press to close modal
 */
function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    emit('close')
  }
}

/**
 * Handle click on overlay to close modal
 */
function handleOverlayClick(event: MouseEvent) {
  if (event.target === event.currentTarget) {
    emit('close')
  }
}

// Lifecycle hooks - Add/remove keyboard listener
onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  document.body.style.overflow = 'hidden'
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <div class="modal-overlay" @click="handleOverlayClick">
      <div class="modal" :class="sizeClasses[props.size]">
        <!-- Modal Header -->
        <div class="modal-header">
          <h3 class="modal-title">{{ title }}</h3>
          <button 
            class="modal-close" 
            @click="emit('close')"
            aria-label="Fermer"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              stroke-width="2" 
              stroke-linecap="round" 
              stroke-linejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <!-- Modal Body -->
        <div class="modal-body">
          <slot></slot>
        </div>

        <!-- Modal Footer (optional) -->
        <div v-if="$slots.footer" class="modal-footer">
          <slot name="footer"></slot>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* Additional scoped styles if needed */
</style>

