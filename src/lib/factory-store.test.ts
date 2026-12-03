import { describe, expect, it } from 'vitest'
import {
  COMPLIANCE_ITEMS,
  STORAGE_KEY,
  createInitialState,
  loadFactoryState,
  saveFactoryState,
  serializeFactoryState,
} from './factory-store'

describe('factory-store', () => {
  it('crée un état initial indépendant et honnête', () => {
    const first = createInitialState()
    const second = createInitialState()
    first.metrics.commitTimes.push('2026-12-03T18:00:00Z')
    expect(second.metrics.commitTimes).toEqual([])
    expect(first.checks.publicRepo).toBe(true)
    expect(first.checks.workflow).toBe(false)
    expect(COMPLIANCE_ITEMS).toHaveLength(7)
  })

  it('sauvegarde puis recharge un état normalisé', () => {
    const state = createInitialState()
    state.metrics.coverage = 82
    state.entries.push({ id: 'abc', timestamp: '2026-12-03T18:00:00Z', note: 'Tests ajoutés' })
    state.metrics.commitTimes.push('2026-12-03T18:00:00Z')
    expect(saveFactoryState(window.localStorage, state)).toBe(true)
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull()
    expect(loadFactoryState(window.localStorage)).toEqual(state)
  })

  it('survit à un JSON corrompu et à un stockage indisponible', () => {
    window.localStorage.setItem(STORAGE_KEY, '{json-invalide')
    expect(loadFactoryState(window.localStorage)).toEqual(createInitialState())
    expect(loadFactoryState(null)).toEqual(createInitialState())
    expect(saveFactoryState(null, createInitialState())).toBe(false)
  })

  it('filtre les valeurs persistées invalides', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      metrics: { gateGreen: 'oui', maintainability: 'Z', coverage: '100', commitTimes: ['bad'] },
      checks: { publicRepo: 'oui', workflow: true },
      entries: [{ id: 4, note: null, timestamp: 'bad' }],
    }))
    const state = loadFactoryState(window.localStorage)
    expect(state.metrics.gateGreen).toBe(false)
    expect(state.metrics.maintainability).toBeNull()
    expect(state.metrics.coverage).toBeNull()
    expect(state.metrics.commitTimes).toEqual([])
    expect(state.checks.workflow).toBe(true)
    expect(state.entries).toEqual([])
  })

  it('ignore les écritures qui lèvent une exception', () => {
    const storage = { setItem: () => { throw new Error('quota') }, getItem: () => { throw new Error('denied') } } as unknown as Storage
    expect(saveFactoryState(storage, createInitialState())).toBe(false)
    expect(loadFactoryState(storage)).toEqual(createInitialState())
  })

  it('exporte un rapport JSON lisible sans secrets', () => {
    const report = JSON.parse(serializeFactoryState(createInitialState())) as Record<string, unknown>
    expect(report.product).toBe('ANDON')
    expect(report.schemaVersion).toBe(1)
    expect(report).not.toHaveProperty('token')
  })
})
