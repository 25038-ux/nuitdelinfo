import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setForcedReducedMotion } from '../lib/motion'
import { Reveal } from './Reveal'

const observers: MockIntersectionObserver[] = []

class MockIntersectionObserver implements IntersectionObserver {
  readonly root = null
  readonly rootMargin: string
  readonly thresholds: number[]
  readonly disconnect = vi.fn()
  readonly observe = vi.fn()
  readonly unobserve = vi.fn()
  readonly takeRecords = vi.fn(() => [])
  private readonly callback: IntersectionObserverCallback

  constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit = {}) {
    this.callback = callback
    this.rootMargin = options.rootMargin ?? '0px'
    this.thresholds = Array.isArray(options.threshold)
      ? options.threshold
      : [options.threshold ?? 0]
    observers.push(this)
  }

  intersect(isIntersecting: boolean) {
    this.callback([{ isIntersecting } as IntersectionObserverEntry], this)
  }
}

const OriginalIntersectionObserver = globalThis.IntersectionObserver

beforeEach(() => {
  observers.length = 0
  globalThis.IntersectionObserver = MockIntersectionObserver
  setForcedReducedMotion(false)
})

afterEach(() => {
  globalThis.IntersectionObserver = OriginalIntersectionObserver
})

describe('Reveal', () => {
  it('révèle le contenu dès son entrée dans le viewport et se déconnecte', () => {
    render(
      <Reveal as="section" className="exhibit" delay={120}>
        <p>Œuvre</p>
      </Reveal>,
    )

    const section = screen.getByText('Œuvre').closest('section')!
    expect(section).toHaveClass('exhibit')
    expect(section).toHaveStyle({ opacity: '0', transform: 'translateY(28px)' })
    expect(section.style.transitionDelay).toBe('120ms')
    expect(observers).toHaveLength(1)
    expect(observers[0].thresholds).toEqual([0.15])
    expect(observers[0].rootMargin).toBe('0px 0px -8% 0px')
    expect(observers[0].observe).toHaveBeenCalledWith(section)

    act(() => observers[0].intersect(false))
    expect(section).toHaveStyle({ opacity: '0' })
    act(() => observers[0].intersect(true))
    expect(section).toHaveStyle({ opacity: '1', transform: 'translateY(0)' })
    expect(observers[0].disconnect).toHaveBeenCalled()
  })

  it('affiche immédiatement le contenu avec le mouvement réduit, sans observer', () => {
    setForcedReducedMotion(true)
    render(<Reveal><p>Sans animation</p></Reveal>)

    expect(screen.getByText('Sans animation').parentElement).toHaveStyle({ opacity: '1' })
    expect(observers).toHaveLength(0)
  })

  it('respecte la bascule du header et ne masque plus un contenu déjà révélé', () => {
    render(<Reveal><p>Préférence dynamique</p></Reveal>)
    const wrapper = screen.getByText('Préférence dynamique').parentElement!
    expect(wrapper).toHaveStyle({ opacity: '0' })

    act(() => setForcedReducedMotion(true))
    expect(wrapper).toHaveStyle({ opacity: '1' })
    expect(observers[0].disconnect).toHaveBeenCalled()

    act(() => setForcedReducedMotion(false))
    expect(wrapper).toHaveStyle({ opacity: '1' })
    expect(observers).toHaveLength(1)
  })
})
