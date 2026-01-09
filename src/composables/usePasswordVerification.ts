import { useChapterStore } from '@/stores/chapterStore'
import { useQuestStore } from '@/stores/questStore'
import { usePlayerStore } from '@/stores/playerStore'
import { useEntityStore } from '@/stores/entityStore'
import type { Quete, Joueur } from '@/models/game'

export type VerificationResult = {
  success: boolean
  message: string
  rewards?: string[]
}

export function usePasswordVerification() {
  const chapterStore = useChapterStore()
  const questStore = useQuestStore()
  const playerStore = usePlayerStore()
  const entityStore = useEntityStore()

  function hasRequiredObjects(player: Joueur, requiredObjects: string[]): boolean {
    if (!requiredObjects || requiredObjects.length === 0) return true
    return requiredObjects.every(objId => player.listeObjet.includes(objId))
  }

  function isAtQuestLocation(player: Joueur, quest: Quete): boolean {
    return player.idLieu === quest.lieu
  }

  function activateChapter(chapterId: string, password: string, playerId: string): VerificationResult {
    const chapter = chapterStore.chapters.find(c => c.id === chapterId)
    const player = playerStore.players.find(p => p.id === playerId)

    if (!chapter) return { success: false, message: 'Chapitre introuvable' }
    if (!player) return { success: false, message: 'Joueur introuvable' }
    if (chapter.etat !== 'inactif') return { success: false, message: 'Ce chapitre est déjà actif ou terminé' }

    if (!hasRequiredObjects(player, chapter.listeObjetsActivation)) {
      const missingObjects = chapter.listeObjetsActivation
        .filter(objId => !player.listeObjet.includes(objId))
        .map(objId => entityStore.objets.find(o => o.id === objId)?.nom || 'Objet inconnu')
      return { success: false, message: `Objets manquants : ${missingObjects.join(', ')}` }
    }

    if (password !== chapter.mdpActivation) return { success: false, message: 'Mot de passe incorrect' }

    chapterStore.updateChapter(chapterId, { etat: 'actif' })
    return { success: true, message: 'Chapitre activé avec succès !' }
  }

  function resolveChapter(chapterId: string, password: string, playerId: string): VerificationResult {
    const chapter = chapterStore.chapters.find(c => c.id === chapterId)
    const player = playerStore.players.find(p => p.id === playerId)

    if (!chapter) return { success: false, message: 'Chapitre introuvable' }
    if (!player) return { success: false, message: 'Joueur introuvable' }
    if (chapter.etat !== 'actif') return { success: false, message: 'Ce chapitre doit être actif pour être résolu' }
    if (password !== chapter.mdpResolution) return { success: false, message: 'Mot de passe incorrect' }

    chapterStore.updateChapter(chapterId, { etat: 'termine' })

    const rewards: string[] = []
    if (chapter.listeRecompenses && chapter.listeRecompenses.length > 0) {
      chapter.listeRecompenses.forEach(rewardId => {
        const isObject = entityStore.objets.some(o => o.id === rewardId)
        if (isObject) {
          const currentInventory = player.listeObjet || []
          if (!currentInventory.includes(rewardId)) {
            playerStore.updatePlayer(playerId, { listeObjet: [...currentInventory, rewardId] })
          }
        }
        rewards.push(rewardId)
      })
    }

    return { success: true, message: 'Chapitre terminé ! Récompenses obtenues.', rewards }
  }

  function activateQuest(questId: string, password: string): VerificationResult {
    const quest = questStore.quests.find(q => q.id === questId)

    if (!quest) return { success: false, message: 'Quête introuvable' }
    if (quest.etat !== 'inactive') return { success: false, message: 'Cette quête est déjà active ou terminée' }
    if (quest.mdpActivation && password !== quest.mdpActivation) return { success: false, message: 'Mot de passe incorrect' }

    questStore.updateQuest(questId, { etat: 'active' })
    return { success: true, message: 'Quête activée avec succès !' }
  }

  function resolveQuest(questId: string, password: string, playerId: string): VerificationResult {
    const quest = questStore.quests.find(q => q.id === questId)
    const player = playerStore.players.find(p => p.id === playerId)

    if (!quest) return { success: false, message: 'Quête introuvable' }
    if (!player) return { success: false, message: 'Joueur introuvable' }
    if (quest.etat !== 'active') return { success: false, message: 'Cette quête doit être active pour être résolue' }

    if (!isAtQuestLocation(player, quest)) {
      const questLocation = entityStore.lieux.find(l => l.id === quest.lieu)
      return { success: false, message: `Vous devez être à "${questLocation?.nom || 'lieu inconnu'}" pour résoudre cette quête` }
    }

    if (password !== quest.mdpResolution) return { success: false, message: 'Mot de passe incorrect' }

    questStore.updateQuest(questId, { etat: 'terminee' })

    const rewards: string[] = []
    if (quest.listeRecompenses && quest.listeRecompenses.length > 0) {
      quest.listeRecompenses.forEach(rewardId => {
        const isObject = entityStore.objets.some(o => o.id === rewardId)
        if (isObject) {
          const currentInventory = player.listeObjet || []
          if (!currentInventory.includes(rewardId)) {
            playerStore.updatePlayer(playerId, { listeObjet: [...currentInventory, rewardId] })
          }
        }
        rewards.push(rewardId)
      })
    }

    return { success: true, message: 'Quête terminée ! Récompenses obtenues.', rewards }
  }

  function abandonQuest(questId: string): VerificationResult {
    const quest = questStore.quests.find(q => q.id === questId)
    if (!quest) return { success: false, message: 'Quête introuvable' }
    if (quest.etat === 'terminee' || quest.etat === 'abandonnee') return { success: false, message: 'Cette quête ne peut plus être abandonnée' }

    questStore.updateQuest(questId, { etat: 'abandonnee' })
    return { success: true, message: 'Quête abandonnée' }
  }

  return {
    activateChapter,
    resolveChapter,
    activateQuest,
    resolveQuest,
    abandonQuest,
    hasRequiredObjects,
    isAtQuestLocation
  }
}
