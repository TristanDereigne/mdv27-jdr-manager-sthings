import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {Chapitre} from "../models/game.ts";

export const useChapterStore = defineStore('chapter', () => {
    const chapters = ref<Chapitre[]>([])

    const addChapter = (item: Chapitre) => chapters.value.push(item)
    const updateChapter = (id: string, data: Partial<Chapitre>) => {
        const item = chapters.value.find((c: { id: string }) => c.id === id)
        if (item) Object.assign(item, data)
    }
    const deleteChapter = (id: string) => {
        chapters.value = chapters.value.filter((c: { id: string }) => c.id !== id)
    }

    return { chapters, addChapter, updateChapter, deleteChapter }
}, { persist: true })