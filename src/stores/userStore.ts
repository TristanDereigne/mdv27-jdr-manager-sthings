import { defineStore } from 'pinia'
import {ref} from "vue";

export const useUserStore = defineStore('user', () => {
    const pseudo = ref('Dustin')
    return {
        pseudo,
    }
}, { persist: true })