export type Rating = 'A' | 'B' | 'C' | 'D' | 'E'

export interface FactoryMetrics {
  gateGreen: boolean
  maintainability: Rating | null
  security: Rating | null
  coverage: number | null
  criticalVulnerabilities: number | null
  highVulnerabilities: number | null
  firstQuality: number | null
  recoveries: number
  commitTimes: string[]
  neverRed: boolean
  regressedLastBatch: boolean
}

export interface ScoreBreakdown {
  quality: number
  slope: number
  resilience: number
  heijunka: number
  bonus: number
  total: number
  commits: number
  eligible: boolean
  qualityParts: {
    gate: number
    maintainability: number
    security: number
    coverage: number
    supplyChain: number
  }
}

const MAINTAINABILITY_POINTS: Record<Rating, number> = { A: 15, B: 10, C: 5, D: 0, E: 0 }
const SECURITY_POINTS: Record<Rating, number> = { A: 10, B: 6, C: 3, D: 0, E: 0 }

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), maximum)
}

function round(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function heijunkaScore(commitTimes: string[]): number {
  const buckets = new Map<number, number>()

  for (const timestamp of commitTimes) {
    const date = new Date(timestamp)
    if (Number.isNaN(date.getTime())) continue
    const hour = date.getUTCHours()
    buckets.set(hour, (buckets.get(hour) ?? 0) + 1)
  }

  const total = [...buckets.values()].reduce((sum, count) => sum + count, 0)
  if (total === 0) return 0

  const entropy = [...buckets.values()].reduce((sum, count) => {
    const probability = count / total
    return sum - probability * Math.log2(probability)
  }, 0)
  const maxEntropy = Math.log2(buckets.size) || 1
  return round(10 * entropy / maxEntropy)
}

export function calculateScore(metrics: FactoryMetrics): ScoreBreakdown {
  const coverage = metrics.coverage === null ? null : clamp(metrics.coverage, 0, 100)
  const qualityParts = {
    gate: metrics.gateGreen ? 20 : 0,
    maintainability: metrics.maintainability ? MAINTAINABILITY_POINTS[metrics.maintainability] : 0,
    security: metrics.security ? SECURITY_POINTS[metrics.security] : 0,
    coverage: coverage === null ? 0 : round(clamp(coverage / 60, 0, 1) * 10),
    supplyChain: metrics.criticalVulnerabilities === 0 && metrics.highVulnerabilities === 0 ? 5 : 0,
  }
  const quality = round(Object.values(qualityParts).reduce((sum, points) => sum + points, 0))
  const slope = metrics.firstQuality === null
    ? 0
    : round(clamp((quality - clamp(metrics.firstQuality, 0, 60)) / 30 * 20, 0, 20))
  const resilience = round(clamp(metrics.recoveries, 0, 4) * 2.5)
  const heijunka = heijunkaScore(metrics.commitTimes)
  const bonus = (metrics.neverRed ? 5 : 0) - (metrics.regressedLastBatch ? 5 : 0) - (metrics.gateGreen ? 0 : 10)
  const commits = metrics.commitTimes.filter((timestamp) => !Number.isNaN(new Date(timestamp).getTime())).length

  return {
    quality,
    slope,
    resilience,
    heijunka,
    bonus,
    total: round(quality + slope + resilience + heijunka + bonus),
    commits,
    eligible: commits >= 20 && metrics.gateGreen,
    qualityParts,
  }
}

export function nextBestActions(metrics: FactoryMetrics, score: ScoreBreakdown): string[] {
  const actions: string[] = []
  if (!metrics.gateGreen) actions.push('Rétablir le Quality Gate vert avant toute nouvelle fonctionnalité.')
  if (metrics.maintainability !== 'A') actions.push('Réduire la dette technique pour atteindre la maintenabilité A.')
  if (metrics.security !== 'A') actions.push('Traiter les alertes SonarCloud pour atteindre la sécurité A.')
  if (metrics.coverage === null || metrics.coverage < 60) actions.push('Générer le rapport LCOV et couvrir au moins 60 % du code.')
  if (metrics.criticalVulnerabilities !== 0 || metrics.highVulnerabilities !== 0) {
    actions.push('Mettre à jour les dépendances jusqu’à zéro vulnérabilité haute ou critique.')
  }
  if (score.commits < 20) actions.push(`Documenter encore ${20 - score.commits} améliorations par commits distincts.`)
  if (score.heijunka < 10) actions.push('Répartir les prochains commits réels sur plusieurs heures, sans antidater l’historique.')
  if (actions.length === 0) actions.push('Maintenir le cap : vérifier le dernier scan et éviter toute régression finale.')
  return actions.slice(0, 4)
}
