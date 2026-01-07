import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {MJ} from "../models/game.ts";

export const useMJStore = defineStore('mj', () => {
    const mjs = ref<MJ[]>([])

    const addMJ = (item: MJ) => mjs.value.push(item)
    const updateMJ = (id: string, data: Partial<MJ>) => {
        const item = mjs.value.find((m: { id: string }) => m.id === id)
        if (item) Object.assign(item, data)
    }
    const deleteMJ = (id: string) => {
        mjs.value = mjs.value.filter((m: { id: string }) => m.id !== id)
    }

    return { mjs, addMJ, updateMJ, deleteMJ }
}, { persist: true })