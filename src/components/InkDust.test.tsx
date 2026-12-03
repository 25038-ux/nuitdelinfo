import { act, fireEvent, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setForcedReducedMotion } from '../lib/motion'
import { InkDust } from './InkDust'

const context = {
  globalAlpha: 1,
  fillStyle: '',
  clearRect: vi.fn(),
  setTransform: vi.fn(),
  beginPath: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
} as unknown as CanvasRenderingContext2D

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(context)
  Object.defineProperty(HTMLCanvasElement.prototype, 'clientWidth', { configurable: true, value: 320 })
  Object.defineProperty(HTMLCanvasElement.prototype, 'clientHeight', { configurable: true, value: 180 })
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 2 })
  setForcedReducedMotion(false)
})

describe('InkDust', () => {
  it('anime un seul canvas et réagit immédiatement à la préférence de mouvement', () => {
    const requestFrame = vi.fn<(callback: FrameRequestCallback) => number>(() => 37)
    const cancelFrame = vi.fn()
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    vi.stubGlobal('cancelAnimationFrame', cancelFrame)

    const { unmount } = render(<InkDust density={3} className="dust" />)
    const canvas = document.querySelector('canvas')!
    expect(canvas).toHaveAttribute('aria-hidden', 'true')
    expect(canvas).toHaveClass('dust')
    // Device pixel ratio is deliberately capped at 1.75 for performance.
    expect(canvas.width).toBe(560)
    expect(canvas.height).toBe(315)
    expect(requestFrame).toHaveBeenCalledOnce()

    const step = requestFrame.mock.calls[0][0] as FrameRequestCallback
    act(() => step(16))
    expect(context.fill).toHaveBeenCalledTimes(3)
    expect(requestFrame).toHaveBeenCalledTimes(2)

    act(() => setForcedReducedMotion(true))
    expect(cancelFrame).toHaveBeenCalledWith(37)
    expect(context.fill).toHaveBeenCalledTimes(6)
    const scheduled = requestFrame.mock.calls.length
    act(() => step(32))
    expect(requestFrame).toHaveBeenCalledTimes(scheduled)

    fireEvent.resize(window)
    expect(context.fill).toHaveBeenCalledTimes(9)
    expect(context.clearRect).toHaveBeenCalled()

    act(() => setForcedReducedMotion(false))
    expect(requestFrame).toHaveBeenCalledTimes(scheduled + 1)
    unmount()
    expect(cancelFrame).toHaveBeenCalled()
    const drawn = vi.mocked(context.fill).mock.calls.length
    act(() => setForcedReducedMotion(true))
    expect(context.fill).toHaveBeenCalledTimes(drawn)
  })

  it('rend une frame statique sans boucle lorsque le mouvement est déjà réduit', () => {
    const requestFrame = vi.fn()
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    setForcedReducedMotion(true)

    render(<InkDust density={2} />)
    expect(context.fill).toHaveBeenCalledTimes(2)
    expect(requestFrame).not.toHaveBeenCalled()

    act(() => setForcedReducedMotion(false))
    expect(requestFrame).toHaveBeenCalledOnce()
  })

  it('reste inoffensif si le contexte 2D est indisponible', () => {
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null)
    const requestFrame = vi.fn()
    vi.stubGlobal('requestAnimationFrame', requestFrame)

    render(<InkDust density={0} />)
    expect(document.querySelector('canvas')).toBeInTheDocument()
    expect(requestFrame).not.toHaveBeenCalled()
  })
})
