import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const lenisDriver = vi.hoisted(() => ({
  construct: vi.fn(),
  on: vi.fn(),
  raf: vi.fn(),
  scrollTo: vi.fn(),
  destroy: vi.fn(),
}))

vi.mock('lenis', () => ({
  default: class {
    constructor(options: unknown) {
      lenisDriver.construct(options)
    }
    on = lenisDriver.on
    raf = lenisDriver.raf
    scrollTo = lenisDriver.scrollTo
    destroy = lenisDriver.destroy
  },
}))

vi.mock('gsap', () => ({
  gsap: {
    registerPlugin: vi.fn(),
    ticker: { add: vi.fn(), remove: vi.fn(), lagSmoothing: vi.fn() },
  },
}))

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: { update: vi.fn() },
}))

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getLenis, scrollToTarget, startSmoothScroll, stopSmoothScroll } from './scroll'
import { setForcedReducedMotion } from './motion'

beforeEach(() => {
  stopSmoothScroll()
  vi.clearAllMocks()
  setForcedReducedMotion(false)
  document.body.innerHTML = '<div id="cible">Section</div>'
  vi.mocked(Element.prototype.scrollIntoView).mockClear()
})

afterEach(() => {
  stopSmoothScroll()
  setForcedReducedMotion(null)
})

describe('défilement Lenis', () => {
  it('partage une instance et détruit le ticker comme les écouteurs', () => {
    const first = startSmoothScroll()
    const second = startSmoothScroll()

    expect(first).toBe(second)
    expect(lenisDriver.construct).toHaveBeenCalledOnce()
    expect(lenisDriver.on).toHaveBeenCalledWith('scroll', ScrollTrigger.update)
    expect(gsap.ticker.add).toHaveBeenCalledOnce()

    const tick = vi.mocked(gsap.ticker.add).mock.calls[0][0]
    tick(2, 16, 1, 2)
    expect(lenisDriver.raf).toHaveBeenCalledWith(2000)

    stopSmoothScroll()
    expect(gsap.ticker.remove).toHaveBeenCalledWith(tick)
    expect(lenisDriver.destroy).toHaveBeenCalledOnce()
    expect(getLenis()).toBeNull()

    stopSmoothScroll()
    expect(lenisDriver.destroy).toHaveBeenCalledOnce()
  })

  it('utilise Lenis pour les ancres lorsque les animations sont autorisées', () => {
    startSmoothScroll()
    scrollToTarget('#cible', 1.4)

    const target = document.querySelector('#cible')
    expect(lenisDriver.scrollTo).toHaveBeenCalledWith(target, {
      duration: 1.4,
      easing: expect.any(Function),
    })
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled()

    scrollToTarget('#introuvable')
    expect(lenisDriver.scrollTo).toHaveBeenCalledOnce()
  })

  it('détruit Lenis et revient au défilement natif en mouvement réduit', () => {
    startSmoothScroll()
    setForcedReducedMotion(true)

    expect(startSmoothScroll()).toBeNull()
    expect(lenisDriver.destroy).toHaveBeenCalledOnce()
    expect(gsap.ticker.remove).toHaveBeenCalledOnce()
    expect(lenisDriver.construct).toHaveBeenCalledOnce()

    scrollToTarget('#cible')
    expect(lenisDriver.scrollTo).not.toHaveBeenCalled()
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' })

    vi.mocked(Element.prototype.scrollIntoView).mockClear()
    setForcedReducedMotion(false)
    scrollToTarget('#cible')
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
  })
})
