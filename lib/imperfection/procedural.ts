import type { ImperfectionValues } from '@/types/canvas'

// Seeded pseudo-random from string
function seededRandom(seed: string): () => number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return () => {
    h ^= h << 13
    h ^= h >> 7
    h ^= h << 17
    return ((h >>> 0) / 4294967296)
  }
}

export function getImperfection(elementId: string): ImperfectionValues {
  const rand = seededRandom(elementId)
  return {
    rotation: (rand() - 0.5) * 4,       // -2° to +2°
    nudgeX: (rand() - 0.5) * 8,          // -4px to +4px
    nudgeY: (rand() - 0.5) * 8,
    opacity: 0.95 + rand() * 0.05,       // 95%–100%
  }
}

export function getRandomImperfection(): ImperfectionValues {
  return {
    rotation: (Math.random() - 0.5) * 4,
    nudgeX: (Math.random() - 0.5) * 8,
    nudgeY: (Math.random() - 0.5) * 8,
    opacity: 0.95 + Math.random() * 0.05,
  }
}
