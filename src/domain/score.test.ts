import { describe, expect, it } from 'vitest'
import { calculateScore, heijunkaScore, nextBestActions, type FactoryMetrics } from './score'

const perfectMetrics: FactoryMetrics = {
  gateGreen: true,
  maintainability: 'A',
  security: 'A',
  coverage: 100,
  criticalVulnerabilities: 0,
  highVulnerabilities: 0,
  firstQuality: 30,
  recoveries: 4,
  commitTimes: Array.from({ length: 24 }, (_, hour) => `2026-12-03T${String(hour).padStart(2, '0')}:15:00Z`),
  neverRed: true,
  regressedLastBatch: false,
}

describe('calculateScore', () => {
  it('reproduit le score maximal du barème public', () => {
    const score = calculateScore(perfectMetrics)
    expect(score.quality).toBe(60)
    expect(score.slope).toBe(20)
    expect(score.resilience).toBe(10)
    expect(score.heijunka).toBe(10)
    expect(score.bonus).toBe(5)
    expect(score.total).toBe(105)
    expect(score.eligible).toBe(true)
  })

  it('plafonne la couverture à 60 % et accepte les notes B et C', () => {
    const score = calculateScore({ ...perfectMetrics, maintainability: 'B', security: 'C', coverage: 30 })
    expect(score.qualityParts).toMatchObject({ maintainability: 10, security: 3, coverage: 5 })
  })

  it('refuse les points supply chain si les rapports sont absents', () => {
    const score = calculateScore({ ...perfectMetrics, criticalVulnerabilities: null, highVulnerabilities: null })
    expect(score.qualityParts.supplyChain).toBe(0)
  })

  it('applique les malus de gate rouge et de régression', () => {
    const score = calculateScore({ ...perfectMetrics, gateGreen: false, neverRed: false, regressedLastBatch: true })
    expect(score.qualityParts.gate).toBe(0)
    expect(score.bonus).toBe(-15)
    expect(score.eligible).toBe(false)
  })

  it('exige 20 commits valides et un gate vert pour être éligible', () => {
    const score = calculateScore({ ...perfectMetrics, commitTimes: perfectMetrics.commitTimes.slice(0, 19) })
    expect(score.commits).toBe(19)
    expect(score.eligible).toBe(false)
  })

  it('borne les entrées numériques et ignore les dates invalides', () => {
    const score = calculateScore({
      ...perfectMetrics,
      coverage: 250,
      firstQuality: -20,
      recoveries: 99,
      commitTimes: ['invalide', ...perfectMetrics.commitTimes],
    })
    expect(score.qualityParts.coverage).toBe(10)
    expect(score.slope).toBe(20)
    expect(score.resilience).toBe(10)
    expect(score.commits).toBe(24)
  })
})

describe('heijunkaScore', () => {
  it('retourne zéro sans commit ou avec un seul créneau horaire', () => {
    expect(heijunkaScore([])).toBe(0)
    expect(heijunkaScore(['2026-12-03T18:00:00Z', '2026-12-03T18:45:00Z'])).toBe(0)
  })

  it('récompense une distribution uniforme sur plusieurs heures', () => {
    expect(heijunkaScore(perfectMetrics.commitTimes.slice(0, 8))).toBe(10)
  })

  it('pénalise une distribution déséquilibrée', () => {
    const times = ['2026-12-03T18:00:00Z', '2026-12-03T18:10:00Z', '2026-12-03T18:20:00Z', '2026-12-03T20:00:00Z']
    expect(heijunkaScore(times)).toBe(8.11)
  })
})

describe('nextBestActions', () => {
  it('priorise le rétablissement du gate', () => {
    const score = calculateScore({ ...perfectMetrics, gateGreen: false })
    expect(nextBestActions({ ...perfectMetrics, gateGreen: false }, score)[0]).toContain('Quality Gate')
  })

  it('propose une action de maintien lorsque tout est maîtrisé', () => {
    const score = calculateScore(perfectMetrics)
    expect(nextBestActions(perfectMetrics, score)).toHaveLength(1)
    expect(nextBestActions(perfectMetrics, score)[0]).toContain('Maintenir le cap')
  })
})
