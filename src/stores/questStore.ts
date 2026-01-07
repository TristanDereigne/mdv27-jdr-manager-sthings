import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {Quete} from "../models/game.ts";

export const useQuestStore = defineStore('quest', () => {
    const quests = ref<Quete[]>([])

    const addQuest = (item: Quete) => quests.value.push(item)
    const updateQuest = (id: string, data: Partial<Quete>) => {
        const item = quests.value.find((q: { id: string }) => q.id === id)
        if (item) Object.assign(item, data)
    }
    const deleteQuest = (id: string) => {
        quests.value = quests.value.filter((q: { id: string }) => q.id !== id)
    }

    return { quests, addQuest, updateQuest, deleteQuest }
}, { persist: true })