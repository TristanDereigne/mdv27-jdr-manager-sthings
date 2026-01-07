import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {Indice, Lieu, Objet, PNJ} from "../models/game.ts";

export const useEntityStore = defineStore('entity', () => {
    const pnjs = ref<PNJ[]>([])
    const objets = ref<Objet[]>([])
    const indices = ref<Indice[]>([])
    const lieux = ref<Lieu[]>([])

    const addPnj = (item: PNJ) => pnjs.value.push(item)
    const updatePnj = (id: string, data: Partial<PNJ>) => {
        const item = pnjs.value.find((p: { id: string }) => p.id === id); if (item) Object.assign(item, data)
    }
    const deletePnj = (id: string) => { pnjs.value = pnjs.value.filter(p => p.id !== id) }

    const addObjet = (item: Objet) => objets.value.push(item)
    const updateObjet = (id: string, data: Partial<Objet>) => {
        const item = objets.value.find(o => o.id === id); if (item) Object.assign(item, data)
    }
    const deleteObjet = (id: string) => { objets.value = objets.value.filter(o => o.id !== id) }

    const addIndice = (item: Indice) => indices.value.push(item)
    const updateIndice = (id: string, data: Partial<Indice>) => {
        const item = indices.value.find((i: { id: string }) => i.id === id); if (item) Object.assign(item, data)
    }
    const deleteIndice = (id: string) => { indices.value = indices.value.filter(i => i.id !== id) }

    const addLieu = (item: Lieu) => lieux.value.push(item)
    const updateLieu = (id: string, data: Partial<Lieu>) => {
        const item = lieux.value.find((l: { id: string }) => l.id === id); if (item) Object.assign(item, data)
    }
    const deleteLieu = (id: string) => { lieux.value = lieux.value.filter((l: { id: string }) => l.id !== id) }

    return {
        pnjs, objets, indices, lieux,
        addPnj, updatePnj, deletePnj,
        addObjet, updateObjet, deleteObjet,
        addIndice, updateIndice, deleteIndice,
        addLieu, updateLieu, deleteLieu
    }
}, { persist: true })