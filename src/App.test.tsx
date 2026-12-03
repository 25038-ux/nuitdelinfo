import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('gsap', () => ({
  gsap: {
    registerPlugin: vi.fn(),
    context: vi.fn(() => ({ revert: vi.fn() })),
    timeline: vi.fn(),
    to: vi.fn(),
    ticker: { add: vi.fn(), lagSmoothing: vi.fn() },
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

vi.mock('./three/particleScene', () => ({
  ParticleScene: class {
    setProgress = vi.fn()
    setScrollY = vi.fn()
    setAnchors = vi.fn()
    setPointer = vi.fn()
    setReducedMotion = vi.fn()
    resize = vi.fn()
    dispose = vi.fn()
  },
}))

import App from './App'

beforeEach(() => {
  window.localStorage.clear()
})

describe('Musée des Réussites de l’Humanité', () => {
  it('présente le hall, la frise et les six salles en lecture réduite', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Le Musée des\s*Réussites\s*de l’Humanité/)
    expect(screen.getByRole('region', { name: "Hall d'entrée du musée" })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'La frise des quarante ans' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Salle des Énergies Infinies' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Salle du Vivant Régénéré' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Salle des Horizons' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Salle des Intelligences' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Salle des Solidarités' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Salle des Hasards Heureux' })).toBeInTheDocument()
  })

  it('ouvre la visite, permet pause et navigation, puis la ferme avec Échap', async () => {
    const user = userEvent.setup()
    render(<App />)
    const hero = screen.getByRole('region', { name: "Hall d'entrée du musée" })

    await user.click(within(hero).getByRole('button', { name: 'Visite guidée' }))
    const dialog = screen.getByRole('dialog', { name: /étape 1 sur 6/ })
    expect(dialog).toHaveFocus()

    await user.click(within(dialog).getByRole('button', { name: 'Pause' }))
    expect(within(dialog).getByRole('button', { name: 'Reprendre' })).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Suivant' }))
    expect(screen.getByRole('dialog', { name: /étape 2 sur 6/ })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('respecte et conserve le choix de réduction des animations', async () => {
    const user = userEvent.setup()
    render(<App />)

    const enable = screen.getByRole('button', { name: 'Réactiver les animations' })
    expect(enable).toHaveAttribute('aria-pressed', 'true')
    await user.click(enable)

    const reduce = screen.getByRole('button', { name: 'Réduire les animations' })
    expect(reduce).toHaveAttribute('aria-pressed', 'false')
    expect(window.localStorage.getItem('musee-reduced-motion')).toBe('0')
    await user.click(reduce)
    expect(window.localStorage.getItem('musee-reduced-motion')).toBe('1')
  })

  it('mène le bouton d’entrée au prologue sans bloquer la navigation', async () => {
    const user = userEvent.setup()
    render(<App />)
    const hero = screen.getByRole('region', { name: "Hall d'entrée du musée" })

    await user.click(within(hero).getByRole('button', { name: 'Entrer dans le musée' }))
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled()
    expect(screen.getByRole('region', { name: 'Prologue — le voyage en 2046' })).toBeInTheDocument()
  })
})
