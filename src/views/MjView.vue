<script setup lang="ts">
import { ref } from 'vue'
import { EmptyState } from '../components/common'
import CampaignManager from "@/components/campaign/CampaignManager.vue"
import ChapterManager from "@/components/campaign/ChapterManager.vue"
import QuestManager from "@/components/campaign/QuestManager.vue"
import PlayerManager from "@/components/campaign/PlayerManager.vue"
import ContentManager from "@/components/campaign/ContentManager.vue" // Import

const currentTab = ref('campaigns')

const menuItems = [
  { id: 'campaigns', label: 'Campagnes', icon: 'folder' },
  { id: 'chapters', label: 'Chapitres', icon: 'book' },
  { id: 'quests', label: 'Quêtes', icon: 'map' },
  { id: 'players', label: 'Joueurs', icon: 'users' },
  { id: 'content', label: 'Contenus', icon: 'package' },
]
</script>

<template>
  <div class="flex min-h-[calc(100vh-64px)] bg-[#121212] text-gray-200">
    <aside class="w-64 border-r border-white/10 bg-[#151515] flex-shrink-0 hidden md:flex flex-col">
      <div class="p-6">
        <h2 class="font-serif text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-600">MJ Editor</h2>
        <p class="text-xs text-gray-500 mt-1">Gérez votre univers</p>
      </div>
      <nav class="px-3 space-y-1 flex-1">
        <button v-for="item in menuItems" :key="item.id" @click="currentTab = item.id" class="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200" :class="currentTab === item.id ? 'bg-amber-600/10 text-amber-500 border border-amber-500/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'">
          <span class="capitalize">{{ item.label }}</span>
        </button>
      </nav>
    </aside>

    <div class="md:hidden w-full fixed bottom-0 left-0 bg-[#151515] border-t border-white/10 z-40 flex justify-around p-2">
      <button v-for="item in menuItems" :key="item.id" @click="currentTab = item.id" class="p-2 rounded-lg text-xs font-medium" :class="currentTab === item.id ? 'text-amber-500' : 'text-gray-400'">{{ item.label }}</button>
    </div>

    <main class="flex-1 p-4 md:p-8 overflow-y-auto h-[calc(100vh-64px)] pb-20 md:pb-8">
      <div class="mb-8">
        <h1 class="text-3xl font-serif font-bold text-white mb-2">{{ menuItems.find(i => i.id === currentTab)?.label }}</h1>
        <div class="h-1 w-20 bg-amber-600 rounded-full"></div>
      </div>

      <Transition name="fade" mode="out-in">
        <div v-if="currentTab === 'campaigns'" key="campaigns"><CampaignManager /></div>
        <div v-else-if="currentTab === 'chapters'" key="chapters"><ChapterManager /></div>
        <div v-else-if="currentTab === 'quests'" key="quests"><QuestManager /></div>
        <div v-else-if="currentTab === 'players'" key="players"><PlayerManager /></div>
        <div v-else-if="currentTab === 'content'" key="content"><ContentManager /></div>
        <div v-else key="wip"><EmptyState title="Module en construction" description="Cette section est en cours de développement." icon="package" /></div>
      </Transition>
    </main>
  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>