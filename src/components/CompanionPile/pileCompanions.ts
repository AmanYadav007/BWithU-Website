import { FACES } from '../../lib/companions'
import type { Companion } from './CompanionPile'

/** Square 320px crops of the real call faces (public/companions/), two per companion. */
export const PILE_COMPANIONS: Companion[] = ['', '-close'].flatMap((crop) =>
  FACES.map((f) => ({ id: f.id, name: f.name, src: `/companions/${f.id}${crop}.webp`, alt: f.name })),
)
