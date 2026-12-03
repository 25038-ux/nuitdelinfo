import type { FactoryMetrics, Rating } from '@/domain/score'

export const STORAGE_KEY = 'andon-factory-v1'

export interface CommitEntry {
  id: string
  timestamp: string
  note: string
}

export interface FactoryState {
  metrics: FactoryMetrics
  checks: Record<string, boolean>
  entries: CommitEntry[]
}

export const COMPLIANCE_ITEMS = [
  { id: 'publicRepo', title: 'Dépôt public', description: 'Le repository reste accessible pendant tout le défi.' },
  { id: 'workflow', title: 'Fichier d’appel conforme', description: 'Le fichier généré à l’inscription est copié sans modification.' },
  { id: 'branchProtection', title: 'Branche main protégée', description: 'Un Quality Gate rouge bloque chaque merge.' },
  { id: 'sonarToken', title: 'Secret SONAR_TOKEN', description: 'Le token propre à l’équipe est stocké dans GitHub Actions.' },
  { id: 'identity', title: 'Empreinte d’identité', description: 'L’empreinte générée figure dans le fichier d’appel.' },
  { id: 'commits', title: 'Au moins 20 commits', description: 'Les commits racontent de vraies améliorations successives.' },
  { id: 'coverage', title: 'Couverture produite', description: 'Vitest génère coverage/lcov.info pour SonarCloud.' },
] as const

export function createInitialState(): FactoryState {
  return {
    metrics: {
      gateGreen: false,
      maintainability: null,
      security: null,
      coverage: null,
      criticalVulnerabilities: null,
      highVulnerabilities: null,
      firstQuality: null,
      recoveries: 0,
      commitTimes: [],
      neverRed: true,
      regressedLastBatch: false,
    },
    checks: {
      publicRepo: true,
      workflow: false,
      branchProtection: false,
      sonarToken: false,
      identity: false,
      commits: false,
      coverage: false,
    },
    entries: [],
  }
}

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function rating(value: unknown): Rating | null {
  return typeof value === 'string' && ['A', 'B', 'C', 'D', 'E'].includes(value) ? value as Rating : null
}

function validTimestamp(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(new Date(value).getTime())
}

function normalizeState(value: unknown): FactoryState {
  const fallback = createInitialState()
  if (!value || typeof value !== 'object') return fallback

  const candidate = value as Partial<FactoryState>
  const rawMetrics = candidate.metrics && typeof candidate.metrics === 'object' ? candidate.metrics : fallback.metrics
  const rawChecks = candidate.checks && typeof candidate.checks === 'object' ? candidate.checks : {}
  const checks = Object.fromEntries(
    Object.entries(fallback.checks).map(([id, defaultValue]) => [
      id,
      typeof rawChecks[id] === 'boolean' ? rawChecks[id] : defaultValue,
    ]),
  )
  const entries = Array.isArray(candidate.entries)
    ? candidate.entries.filter((entry): entry is CommitEntry => (
      Boolean(entry) && typeof entry.id === 'string' && typeof entry.note === 'string' && validTimestamp(entry.timestamp)
    ))
    : []

  return {
    metrics: {
      gateGreen: typeof rawMetrics.gateGreen === 'boolean' ? rawMetrics.gateGreen : fallback.metrics.gateGreen,
      maintainability: rating(rawMetrics.maintainability),
      security: rating(rawMetrics.security),
      coverage: finiteNumber(rawMetrics.coverage),
      criticalVulnerabilities: finiteNumber(rawMetrics.criticalVulnerabilities),
      highVulnerabilities: finiteNumber(rawMetrics.highVulnerabilities),
      firstQuality: finiteNumber(rawMetrics.firstQuality),
      recoveries: finiteNumber(rawMetrics.recoveries) ?? 0,
      commitTimes: Array.isArray(rawMetrics.commitTimes) ? rawMetrics.commitTimes.filter(validTimestamp) : [],
      neverRed: typeof rawMetrics.neverRed === 'boolean' ? rawMetrics.neverRed : true,
      regressedLastBatch: typeof rawMetrics.regressedLastBatch === 'boolean' ? rawMetrics.regressedLastBatch : false,
    },
    checks,
    entries,
  }
}

export function loadFactoryState(storage: Storage | null): FactoryState {
  if (!storage) return createInitialState()
  try {
    const saved = storage.getItem(STORAGE_KEY)
    return saved ? normalizeState(JSON.parse(saved)) : createInitialState()
  } catch {
    return createInitialState()
  }
}

export function saveFactoryState(storage: Storage | null, state: FactoryState): boolean {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function serializeFactoryState(state: FactoryState): string {
  return JSON.stringify({
    product: 'ANDON',
    schemaVersion: 1,
    metrics: state.metrics,
    checks: state.checks,
    kaizen: state.entries,
  }, null, 2)
}
