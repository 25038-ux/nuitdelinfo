import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setForcedReducedMotion } from '../lib/motion'

const scroll = vi.hoisted(() => ({ scrollToTarget: vi.fn() }))
vi.mock('../lib/scroll', () => ({ scrollToTarget: scroll.scrollToTarget }))

import { SiteHeader } from './SiteHeader'

function setScrollY(value: number) {
  Object.defineProperty(window, 'scrollY', { configurable: true, value })
}

beforeEach(() => {
  vi.clearAllMocks()
  setScrollY(0)
  setForcedReducedMotion(false)
})

describe('SiteHeader', () => {
  it('relie les ancres à la navigation douce et ouvre la visite', () => {
    const onStartTour = vi.fn()
    render(<SiteHeader progress={0} onStartTour={onStartTour} />)

    fireEvent.click(screen.getByRole('link', { name: /Musée des Réussites/ }))
    expect(scroll.scrollToTarget).toHaveBeenLastCalledWith('#hall', 1.6)

    for (const label of ['La Frise', 'Les Salles', 'Collections', 'Épilogue']) {
      fireEvent.click(screen.getByRole('link', { name: label }))
    }
    expect(scroll.scrollToTarget.mock.calls.slice(1)).toEqual([
      ['#frise', 1.8],
      ['#salles', 1.8],
      ['#collections', 1.8],
      ['#epilogue', 1.8],
    ])

    fireEvent.click(screen.getByRole('button', { name: /Visite guidée/ }))
    expect(onStartTour).toHaveBeenCalledOnce()
  })

  it('bascule la préférence de mouvement et écoute les changements externes', () => {
    render(<SiteHeader progress={0} onStartTour={vi.fn()} />)
    const toggle = screen.getByRole('button', { name: 'Réduire les animations' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(toggle)
    expect(screen.getByRole('button', { name: 'Réactiver les animations' })).toHaveAttribute('aria-pressed', 'true')
    expect(window.localStorage.getItem('musee-reduced-motion')).toBe('1')

    act(() => setForcedReducedMotion(false))
    expect(screen.getByRole('button', { name: 'Réduire les animations' })).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(screen.getByRole('button', { name: 'Réduire les animations' }))
    expect(window.localStorage.getItem('musee-reduced-motion')).toBe('1')
  })

  it('reflète le défilement initial et ultérieur ainsi que la progression', () => {
    setScrollY(80)
    const { container, rerender } = render(<SiteHeader progress={0.12345} onStartTour={vi.fn()} />)
    expect(container.querySelector('header')).toHaveClass('py-2.5')
    expect(container.querySelector('header > div[aria-hidden="true"] > div')).toHaveStyle({ width: '12.3%' })

    setScrollY(0)
    fireEvent.scroll(window)
    expect(container.querySelector('header')).toHaveClass('py-4')

    setScrollY(33)
    fireEvent.scroll(window)
    expect(container.querySelector('header')).toHaveClass('py-2.5')
    rerender(<SiteHeader progress={1} onStartTour={vi.fn()} />)
    expect(container.querySelector('header > div[aria-hidden="true"] > div')).toHaveStyle({ width: '100%' })
  })
})
