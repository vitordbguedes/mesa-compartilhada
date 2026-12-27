/** Mesas por grupo para comparar duas proporções. Teste bilateral a 5%, com 80% de chance de ver a diferença se ela existir. */
const Z_ALPHA = 1.959964
const Z_POWER = 0.841621

export function tablesPerGroup(before: number, after: number): number {
  if (before === after) return Number.POSITIVE_INFINITY
  const mean = (before + after) / 2
  const spread = Z_ALPHA * Math.sqrt(2 * mean * (1 - mean)) + Z_POWER * Math.sqrt(before * (1 - before) + after * (1 - after))
  return Math.ceil(spread ** 2 / (before - after) ** 2)
}
