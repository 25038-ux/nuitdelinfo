import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TOUR_STOPS } from '../data/museum'

const scroll = vi.hoisted(() => ({ scrollToTarget: vi.fn() }))

vi.mock('../lib/scroll', () => ({ scrollToTarget: scroll.scrollToTarget }))

import { GuidedTour } from './GuidedTour'

beforeEach(() => {
  vi.useFakeTimers()
  vi.clearAllMocks()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('GuidedTour', () => {
  it('ne rend aucun panneau lorsque la visite est inactive', () => {
    const { container } = render(<GuidedTour active={false} onClose={vi.fn()} />)
    expect(container).toBeEmptyDOMElement()
    expect(scroll.scrollToTarget).not.toHaveBeenCalled()
  })

  it('avance automatiquement, annonce chaque étape et termine la visite', () => {
    const onClose = vi.fn()
    render(<GuidedTour active onClose={onClose} />)

    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveFocus()
    expect(dialog).toHaveAccessibleName(`Visite guidée — étape 1 sur ${TOUR_STOPS.length} : ${TOUR_STOPS[0].title}`)

    for (const [index, stop] of TOUR_STOPS.entries()) {
      expect(scroll.scrollToTarget).toHaveBeenLastCalledWith(stop.target, 2.1)
      expect(onClose).not.toHaveBeenCalled()
      act(() => vi.advanceTimersByTime(stop.dwellMs))
      if (index + 1 < TOUR_STOPS.length) {
        expect(screen.getByText(TOUR_STOPS[index + 1].title, { selector: 'h3' })).toBeVisible()
      }
    }

    expect(scroll.scrollToTarget).toHaveBeenCalledTimes(TOUR_STOPS.length)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('suspend le minuteur puis reprend à la même étape', () => {
    render(<GuidedTour active onClose={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    act(() => vi.advanceTimersByTime(TOUR_STOPS[0].dwellMs * 2))
    expect(screen.getByText(TOUR_STOPS[0].title, { selector: 'h3' })).toBeVisible()
    expect(scroll.scrollToTarget).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: 'Reprendre' }))
    act(() => vi.advanceTimersByTime(TOUR_STOPS[0].dwellMs))
    expect(screen.getByText(TOUR_STOPS[1].title, { selector: 'h3' })).toBeVisible()
  })

  it('met la visite en pause à la molette et au geste tactile', () => {
    render(<GuidedTour active onClose={vi.fn()} />)

    fireEvent.wheel(window, { deltaY: 80 })
    expect(screen.getByRole('button', { name: 'Reprendre' })).toBeVisible()
    act(() => vi.advanceTimersByTime(TOUR_STOPS[0].dwellMs))
    expect(screen.getByText(TOUR_STOPS[0].title, { selector: 'h3' })).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Reprendre' }))
    fireEvent.touchMove(window)
    expect(screen.getByRole('button', { name: 'Reprendre' })).toBeVisible()
    act(() => vi.advanceTimersByTime(TOUR_STOPS[0].dwellMs))
    expect(screen.getByText(TOUR_STOPS[0].title, { selector: 'h3' })).toBeVisible()
  })

  it('ferme avec Échap ou le bouton de fermeture et nettoie ses écouteurs', () => {
    const onClose = vi.fn()
    const { unmount } = render(<GuidedTour active onClose={onClose} />)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByRole('button', { name: 'Quitter la visite guidée' }))
    expect(onClose).toHaveBeenCalledTimes(2)

    unmount()
    fireEvent.keyDown(window, { key: 'Escape' })
    fireEvent.wheel(window)
    act(() => vi.advanceTimersByTime(TOUR_STOPS[0].dwellMs))
    expect(onClose).toHaveBeenCalledTimes(2)
    expect(scroll.scrollToTarget).toHaveBeenCalledOnce()
  })

  it('permet de sauter les étapes et ferme au dernier Suivant, même en pause', () => {
    const onClose = vi.fn()
    const { rerender } = render(<GuidedTour active onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))

    for (let index = 1; index < TOUR_STOPS.length; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Suivant' }))
      expect(screen.getByText(TOUR_STOPS[index].title, { selector: 'h3' })).toBeVisible()
      fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    }

    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Suivant' }))
    expect(onClose).toHaveBeenCalledOnce()
    act(() => vi.advanceTimersByTime(TOUR_STOPS.at(-1)!.dwellMs))
    expect(onClose).toHaveBeenCalledOnce()

    rerender(<GuidedTour active={false} onClose={onClose} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
