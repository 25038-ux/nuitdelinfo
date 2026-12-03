import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setForcedReducedMotion } from '../lib/motion'

const scene = vi.hoisted(() => ({
  fail: false,
  construct: vi.fn(),
  resize: vi.fn(),
  setPointer: vi.fn(),
  setProgress: vi.fn(),
  setReducedMotion: vi.fn(),
  dispose: vi.fn(),
}))

const tween = vi.hoisted(() => ({
  kill: vi.fn(),
  options: undefined as { onUpdate?: () => void; onComplete?: () => void } | undefined,
}))

const scroll = vi.hoisted(() => ({
  kill: vi.fn(),
  refresh: vi.fn(),
  options: undefined as { onUpdate?: (self: { progress: number }) => void } | undefined,
}))

vi.mock('../three/museumScene', () => ({
  MuseumScene: class {
    constructor() {
      if (scene.fail) throw new Error('WebGL indisponible')
      scene.construct()
    }
    resize = scene.resize
    setPointer = scene.setPointer
    setProgress = scene.setProgress
    setReducedMotion = scene.setReducedMotion
    dispose = scene.dispose
  },
}))

vi.mock('gsap', () => ({
  gsap: {
    registerPlugin: vi.fn(),
    to: vi.fn((_proxy: unknown, options: { onUpdate?: () => void; onComplete?: () => void }) => {
      tween.options = options
      return tween
    }),
  },
}))

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    create: vi.fn((options: { onUpdate?: (self: { progress: number }) => void }) => {
      scroll.options = options
      return { kill: scroll.kill }
    }),
    refresh: scroll.refresh,
  },
}))

import { MuseumExperience } from './MuseumExperience'

beforeEach(() => {
  vi.useFakeTimers()
  vi.clearAllMocks()
  scene.fail = false
  tween.options = undefined
  scroll.options = undefined
  setForcedReducedMotion(false)
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => 11))
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('MuseumExperience', () => {
  it('pilote la scène, la progression et le nettoyage complet', () => {
    const { container, unmount } = render(<MuseumExperience onFail={vi.fn()} />)
    expect(scene.construct).toHaveBeenCalledOnce()
    expect(screen.getByRole('img', { name: /Musée en trois dimensions/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Le Musée des Réussites de l’Humanité')
    expect(screen.getByRole('heading', { name: /Premier village lunaire/ })).toBeInTheDocument()

    fireEvent.resize(window)
    fireEvent.pointerMove(window, { clientX: window.innerWidth, clientY: 0 })
    expect(scene.resize).toHaveBeenCalledOnce()
    expect(scene.setPointer).toHaveBeenCalledWith(1, -1)

    act(() => scroll.options?.onUpdate?.({ progress: 0.5 }))
    act(() => scroll.options?.onUpdate?.({ progress: 0.5 }))
    expect(scene.setProgress).toHaveBeenCalledWith(0.5)
    expect(requestAnimationFrame).toHaveBeenCalledOnce()
    const frame = vi.mocked(requestAnimationFrame).mock.calls[0][0] as FrameRequestCallback
    act(() => frame(16))
    expect(container.querySelector('header div[aria-hidden="true"] > div')).toHaveStyle({ width: '50%' })

    unmount()
    expect(scene.dispose).toHaveBeenCalledOnce()
    expect(scroll.kill).toHaveBeenCalledOnce()
    act(() => vi.advanceTimersByTime(500))
    expect(scroll.refresh).not.toHaveBeenCalled()
  })

  it('annule une frame de progression encore en attente au démontage', () => {
    const { unmount } = render(<MuseumExperience onFail={vi.fn()} />)
    act(() => scroll.options?.onUpdate?.({ progress: 0.25 }))
    expect(requestAnimationFrame).toHaveBeenCalledOnce()

    unmount()
    expect(cancelAnimationFrame).toHaveBeenCalledWith(11)
    expect(scene.dispose).toHaveBeenCalledOnce()
  })

  it('démarre, interrompt et termine la visite automatique', () => {
    render(<MuseumExperience onFail={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: /Visite guidée/ }))
    expect(tween.options).toBeDefined()
    expect(screen.getByRole('button', { name: /Pause/ })).toBeVisible()
    act(() => tween.options?.onUpdate?.())
    expect(window.scrollTo).toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: /Pause/ }))
    expect(tween.kill).toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: /Visite guidée/ }))
    act(() => tween.options?.onComplete?.())
    expect(screen.getByRole('button', { name: /Visite guidée/ })).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: /Visite guidée/ }))
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(tween.kill).toHaveBeenCalled()
  })

  it('interrompt la visite à la molette et au geste tactile', () => {
    render(<MuseumExperience onFail={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /Visite guidée/ }))
    fireEvent.wheel(window)
    expect(tween.kill).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: /Visite guidée/ }))
    fireEvent.touchMove(window)
    expect(tween.kill).toHaveBeenCalledTimes(2)
  })

  it('propage la préférence de mouvement à la scène et arrête la visite', () => {
    render(<MuseumExperience onFail={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /Visite guidée/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Réduire les animations' }))

    expect(scene.setReducedMotion).toHaveBeenCalledWith(true)
    expect(tween.kill).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Réactiver les animations' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Réactiver les animations' }))
    expect(scene.setReducedMotion).toHaveBeenCalledWith(false)
    expect(screen.getByRole('button', { name: 'Réduire les animations' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('offre un repli lorsque WebGL est indisponible', () => {
    scene.fail = true
    const onFail = vi.fn()
    render(<MuseumExperience onFail={onFail} />)

    expect(onFail).toHaveBeenCalledOnce()
    expect(scroll.options).toBeUndefined()
    expect(scene.dispose).not.toHaveBeenCalled()
  })

  it('permet de revenir au début de la visite', () => {
    render(<MuseumExperience onFail={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Refaire la visite' }))
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })
})
