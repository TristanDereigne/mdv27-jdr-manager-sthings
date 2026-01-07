import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {Campagne} from "../models/game.ts";

export const useCampaignStore = defineStore('campaign', () => {
    const campaigns = ref<Campagne[]>([])

    const addCampaign = (item: Campagne) => campaigns.value.push(item)
    const updateCampaign = (id: string, data: Partial<Campagne>) => {
        const item = campaigns.value.find(c => c.id === id)
        if (item) Object.assign(item, data)
    }
    const deleteCampaign = (id: string) => {
        campaigns.value = campaigns.value.filter(c => c.id !== id)
    }

    return { campaigns, addCampaign, updateCampaign, deleteCampaign }
}, { persist: true })