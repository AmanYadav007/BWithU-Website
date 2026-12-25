/** DOM-free sizing and ordering for the companion pile. */

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** Stable size factors in [1 - 0.5v, 1 + 0.2v]: the same index always gets the same factor. */
export function sizeFactors(count: number, variance: number): number[] {
  return Array.from({ length: count }, (_, i) => {
    const r = (Math.sin((i + 1) * 12.9898) * 43758.5453) % 1
    return 1 - 0.5 * variance + Math.abs(r) * 0.7 * variance
  })
}

/** Diameters scaled down so the circles cover at most `fill` of the container. */
export function diameters(width: number, height: number, size: number, fill: number, factors: number[]): number[] {
  const raw = factors.map((f) => size * f)
  const total = raw.reduce((a, d) => a + Math.PI * (d / 2) ** 2, 0)
  const scale = Math.min(1, Math.sqrt((width * height * fill) / total))
  return raw.map((d) => d * scale)
}

/**
 * Item indexes in spawn order: the items repeated to `count`, each round shuffled, with the same
 * companion (by id) never twice in a row when there is another to pick.
 */
export function spawnOrder(ids: string[], count: number, random: () => number = Math.random): number[] {
  const pool: number[] = Array.from({ length: count }, (_, i) => i % ids.length)
  const out: number[] = []
  let last = ''
  while (pool.length) {
    const left = new Map<string, number>()
    for (const i of pool) left.set(ids[i], (left.get(ids[i]) ?? 0) + 1)
    // A companion holding half of what is left must go now, or it would end up next to itself.
    const urgent = [...left].find(([id, n]) => id !== last && n * 2 > pool.length)?.[0]
    let options = pool.map((_, k) => k).filter((k) => (urgent ? ids[pool[k]] === urgent : ids[pool[k]] !== last))
    if (!options.length) options = pool.map((_, k) => k)
    const [picked] = pool.splice(options[Math.floor(random() * options.length)], 1)
    out.push(picked)
    last = ids[picked]
  }
  return out
}
