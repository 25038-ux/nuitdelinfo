import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const webgl = vi.hoisted(() => ({ fail: false }))

vi.mock('gsap', () => ({
  gsap: {
    registerPlugin: vi.fn(),
    context: vi.fn(() => ({ revert: vi.fn() })),
    timeline: vi.fn(() => ({
      to: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
    })),
    to: vi.fn(() => ({ kill: vi.fn() })),
    ticker: { add: vi.fn(), remove: vi.fn(), lagSmoothing: vi.fn() },
  },
}))

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    create: vi.fn(() => ({ kill: vi.fn() })),
    refresh: vi.fn(),
    update: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  },
}))

vi.mock('./three/doorScene', () => ({
  DoorScene: class {
    setPointer = vi.fn()
    setReducedMotion = vi.fn()
    resize = vi.fn()
    dispose = vi.fn()
    open(onProgress: (v: number) => void, onDone: () => void) {
      onProgress(1)
      onDone()
    }
  },
}))

vi.mock('./three/museumScene', () => ({
  MuseumScene: class {
    constructor() {
      if (webgl.fail) throw new Error('WebGL indisponible')
    }
    setPointer = vi.fn()
    setProgress = vi.fn()
    setReducedMotion = vi.fn()
    resize = vi.fn()
    dispose = vi.fn()
  },
}))

import App from './App'
import { setForcedReducedMotion } from './lib/motion'

beforeEach(() => {
  window.localStorage.clear()
  webgl.fail = false
  // le harnais de test simule prefers-reduced-motion: forcer les animations
  // pour que l'entrée (les portes) soit bien rendue
  setForcedReducedMotion(false)
})

describe('Musée des Réussites de l’Humanité', () => {
  it('ouvre sur les portes du musée, puis révèle le hall après l’entrée', async () => {
    const user = userEvent.setup()
    render(<App />)

    // d'abord : les portes, pas encore le contenu
    expect(screen.getByRole('dialog', { name: 'Entrée du musée' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Grand hall du musée' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /ouvrir les portes/i }))

    expect(screen.getByRole('img', { name: /Musée en trois dimensions/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: /Le Musée des\s*Réussites\s*de l’Humanité/ })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /Grande Galerie/ })).not.toBeInTheDocument()
  })

  it('présente les trois ailes et les six salles dans le site classique', () => {
    setForcedReducedMotion(true)
    render(<App />)

    expect(screen.getAllByText(/Aile des Souvenirs/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Rotonde du Présent/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Aile des Horizons/).length).toBeGreaterThan(0)

    for (const salle of [
      'Salle des Énergies Infinies',
      'Salle du Vivant Régénéré',
      'Salle des Horizons',
      'Salle des Intelligences',
      'Salle des Solidarités',
      'Salle des Hasards Heureux',
    ]) {
      expect(screen.getByRole('heading', { name: salle })).toBeInTheDocument()
    }
  })

  it('ouvre la visite guidée classique, navigue, puis la ferme avec Échap', async () => {
    const user = userEvent.setup()
    setForcedReducedMotion(true)
    render(<App />)

    const hall = screen.getByRole('region', { name: 'Grand hall du musée' })
    await user.click(within(hall).getByRole('button', { name: 'Visite guidée' }))
    const dialog = screen.getByRole('dialog', { name: /étape 1 sur 6/ })
    expect(dialog).toHaveFocus()

    await user.click(within(dialog).getByRole('button', { name: 'Pause' }))
    expect(within(dialog).getByRole('button', { name: 'Reprendre' })).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Suivant' }))
    expect(screen.getByRole('dialog', { name: /étape 2 sur 6/ })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: /étape/ })).not.toBeInTheDocument()
  })

  it('permet de passer explicitement l’introduction', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Passer l’introduction' }))

    expect(screen.getByRole('img', { name: /Musée en trois dimensions/ })).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Entrée du musée' })).not.toBeInTheDocument()
  })

  it('respecte et conserve le choix de réduction des animations', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /ouvrir les portes/i }))

    const reduce = screen.getByRole('button', { name: 'Réduire les animations' })
    expect(reduce).toHaveAttribute('aria-pressed', 'false')
    await user.click(reduce)

    const enable = screen.getByRole('button', { name: 'Réactiver les animations' })
    expect(enable).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('region', { name: 'Grand hall du musée' })).toBeInTheDocument()
    expect(window.localStorage.getItem('musee-reduced-motion')).toBe('1')
    await user.click(enable)

    expect(screen.getByRole('button', { name: 'Réduire les animations' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('img', { name: /Musée en trois dimensions/ })).toBeInTheDocument()
    expect(window.localStorage.getItem('musee-reduced-motion')).toBe('0')
  })

  it('ignore l’entrée sans verrouiller le défilement en mouvement réduit', () => {
    setForcedReducedMotion(true)
    render(<App />)

    expect(screen.getByRole('region', { name: 'Grand hall du musée' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Entrée du musée' })).not.toBeInTheDocument()
    expect(document.body.style.overflow).not.toBe('hidden')
  })

  it('bascule vers le site classique si WebGL est indisponible', async () => {
    const user = userEvent.setup()
    webgl.fail = true
    render(<App />)
    await user.click(screen.getByRole('button', { name: /ouvrir les portes/i }))

    expect(screen.getByRole('region', { name: 'Grand hall du musée' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /Musée en trois dimensions/ })).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: /Grande Galerie/ })).toBeInTheDocument()
  })
})
