<script setup lang="ts">
// LibraryView.vue - Main library page with tabs for different entity types
// Developer B - Library View
import { ref } from 'vue'
import { LibraryLieux, LibraryObjets, LibraryIndices, LibraryPnj } from '@/components/library'

// Available tabs
type Tab = 'lieux' | 'objets' | 'indices' | 'pnj'

// Active tab state
const activeTab = ref<Tab>('lieux')

// Tab configuration
const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: 'lieux', label: 'Lieux', icon: 'map' },
  { id: 'objets', label: 'Objets', icon: 'package' },
  { id: 'indices', label: 'Indices', icon: 'lightbulb' },
  { id: 'pnj', label: 'PNJ', icon: 'users' }
]

/**
 * Change active tab
 */
function setActiveTab(tab: Tab) {
  activeTab.value = tab
}
</script>

<template>
  <div class="library-view">
    <!-- Page Header -->
    <header class="library-page-header">
      <div class="header-content">
        <h1 class="page-title">Bibliothèque</h1>
        <p class="page-subtitle">
          Gérez vos contenus réutilisables : lieux, objets, indices et personnages non-joueurs
        </p>
      </div>
    </header>

    <!-- Tabs Navigation -->
    <nav class="tabs-container">
      <div class="tabs-wrapper">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab-button"
          :class="{ active: activeTab === tab.id }"
          @click="setActiveTab(tab.id)"
        >
          <!-- Map icon -->
          <svg 
            v-if="tab.icon === 'map'"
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
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>

          <!-- Package icon -->
          <svg 
            v-else-if="tab.icon === 'package'"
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
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            <polyline points="3.29 7 12 12 20.71 7"></polyline>
            <line x1="12" y1="22" x2="12" y2="12"></line>
          </svg>

          <!-- Lightbulb icon -->
          <svg 
            v-else-if="tab.icon === 'lightbulb'"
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
            <path d="M9 18h6"></path>
            <path d="M10 22h4"></path>
            <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
          </svg>

          <!-- Users icon -->
          <svg 
            v-else-if="tab.icon === 'users'"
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
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>

          <span>{{ tab.label }}</span>
        </button>
      </div>
    </nav>

    <!-- Tab Content -->
    <main class="tab-content">
      <LibraryLieux v-if="activeTab === 'lieux'" />
      <LibraryObjets v-else-if="activeTab === 'objets'" />
      <LibraryIndices v-else-if="activeTab === 'indices'" />
      <LibraryPnj v-else-if="activeTab === 'pnj'" />
    </main>
  </div>
</template>

<style scoped>
.library-view {
  min-height: 100vh;
  background: var(--color-bg-dark);
}

.library-page-header {
  background: linear-gradient(
    135deg,
    rgba(139, 92, 246, 0.1) 0%,
    rgba(16, 185, 129, 0.05) 100%
  );
  border-bottom: 1px solid var(--color-border);
  padding: 2.5rem 2rem;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
}

.page-title {
  font-family: 'Cinzel', serif;
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--color-text-primary);
  margin: 0 0 0.5rem 0;
  background: linear-gradient(135deg, var(--color-text-primary) 0%, var(--color-accent) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  font-size: 1.125rem;
  color: var(--color-text-secondary);
  margin: 0;
}

.tabs-container {
  background: var(--color-bg-main);
  border-bottom: 1px solid var(--color-border);
  padding: 0 2rem;
  position: sticky;
  top: 0;
  z-index: 10;
}

.tabs-wrapper {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem 0;
}

.tab-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  font-family: 'Cinzel', serif;
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--color-text-muted);
  background: transparent;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.tab-button:hover {
  color: var(--color-text-secondary);
  background: var(--color-bg-card);
}

.tab-button.active {
  color: var(--color-text-primary);
  background: var(--color-bg-card);
  border-color: var(--color-primary);
  box-shadow: 0 0 0 1px rgba(139, 92, 246, 0.2);
}

.tab-button.active svg {
  color: var(--color-primary-light);
}

.tab-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem;
}

@media (max-width: 640px) {
  .library-page-header {
    padding: 1.5rem 1rem;
  }

  .page-title {
    font-size: 1.75rem;
  }

  .page-subtitle {
    font-size: 1rem;
  }

  .tabs-container {
    padding: 0 1rem;
  }

  .tabs-wrapper {
    overflow-x: auto;
    padding-bottom: 0.5rem;
    -webkit-overflow-scrolling: touch;
  }

  .tab-button {
    padding: 0.625rem 1rem;
    font-size: 0.875rem;
    white-space: nowrap;
  }

  .tab-content {
    padding: 0.5rem;
  }
}
</style>

