import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {Joueur} from "../models/game.ts";

export const usePlayerStore = defineStore('player', () => {
    const players = ref<Joueur[]>([])

    const addPlayer = (item: Joueur) => players.value.push(item)
    const updatePlayer = (id: string, data: Partial<Joueur>) => {
        const item = players.value.find((p: { id: string }) => p.id === id)
        if (item) Object.assign(item, data)
    }
    const deletePlayer = (id: string) => {
        players.value = players.value.filter((p: { id: string }) => p.id !== id)
    }

    return { players, addPlayer, updatePlayer, deletePlayer }
}, { persist: true })