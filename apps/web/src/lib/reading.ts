import { itemById, type Person } from '@mesa/core'
import { resolveAudience, type Intent } from '@mesa/language'

/** Quantas pessoas a frase alcança, antes de qualquer regra. */
export const decideAudience = (x: Intent, people: readonly Person[], hostId: string) => resolveAudience(x.audience, itemById(x.item), people, hostId).length
