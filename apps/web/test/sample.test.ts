import { describe, expect, it } from 'vitest'
import { tablesPerGroup } from '../src/lib/sample.ts'

describe('tamanho da amostra do piloto', () => {
  it('confere com contas feitas à mão', () => {
    expect(tablesPerGroup(0.2, 0.3)).toBe(294)
    expect(tablesPerGroup(0.5, 0.6)).toBe(388)
    expect(tablesPerGroup(0.1, 0.15)).toBe(686)
  })
  it('não depende da direção da mudança e não promete medir diferença zero', () => {
    expect(tablesPerGroup(0.3, 0.2)).toBe(tablesPerGroup(0.2, 0.3))
    expect(tablesPerGroup(0.2, 0.2)).toBe(Number.POSITIVE_INFINITY)
  })
})
