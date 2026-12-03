import { beforeEach, describe, expect, it, vi } from 'vitest'

const renderer = vi.hoisted(() => ({
  setPixelRatio: vi.fn(),
  setSize: vi.fn(),
  render: vi.fn(),
  dispose: vi.fn(),
}))

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>()
  return {
    ...actual,
    WebGLRenderer: class {
      setPixelRatio = renderer.setPixelRatio
      setSize = renderer.setSize
      render = renderer.render
      dispose = renderer.dispose
    },
  }
})

import { MuseumScene } from './museumScene'

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})

describe('MuseumScene', () => {
  it('construit tout le musée et permet une visite statique en mouvement réduit', () => {
    const requestFrame = vi.fn()
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    const scene = new MuseumScene(document.createElement('canvas'), { reducedMotion: true })

    expect(renderer.setPixelRatio).toHaveBeenCalled()
    expect(renderer.render).toHaveBeenCalled()
    expect(requestFrame).not.toHaveBeenCalled()

    const rendered = renderer.render.mock.calls.length
    scene.setProgress(2)
    scene.setPointer(0.5, -0.5)
    scene.setProgress(-1)
    scene.resize()
    expect(renderer.render.mock.calls.length).toBeGreaterThan(rendered + 2)

    scene.setReducedMotion(true)
    expect(vi.mocked(cancelAnimationFrame)).not.toHaveBeenCalled()
    scene.dispose()
    scene.dispose()
    expect(renderer.dispose).toHaveBeenCalledOnce()
  })

  it('anime la caméra, le chercheur et les particules puis respecte la réduction', () => {
    const requestFrame = vi.fn<(callback: FrameRequestCallback) => number>(() => 19)
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    const scene = new MuseumScene(document.createElement('canvas'))
    const firstTick = requestFrame.mock.calls[0][0] as FrameRequestCallback

    scene.setProgress(0.8)
    scene.setPointer(1, -1)
    firstTick(16)
    expect(renderer.render.mock.calls.length).toBeGreaterThanOrEqual(2)
    expect(requestFrame).toHaveBeenCalledTimes(2)

    scene.setReducedMotion(true)
    expect(vi.mocked(cancelAnimationFrame)).toHaveBeenCalledWith(19)
    const scheduled = requestFrame.mock.calls.length
    firstTick(32)
    expect(requestFrame).toHaveBeenCalledTimes(scheduled)

    scene.dispose()
    expect(renderer.dispose).toHaveBeenCalledOnce()
  })

  it('relance la visite et ignore toute frame après destruction', () => {
    const requestFrame = vi.fn<(callback: FrameRequestCallback) => number>(() => 23)
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    const scene = new MuseumScene(document.createElement('canvas'), { reducedMotion: true })

    scene.setReducedMotion(false)
    expect(requestFrame).toHaveBeenCalledOnce()
    const tick = requestFrame.mock.calls[0][0] as FrameRequestCallback
    scene.dispose()
    scene.setReducedMotion(true)
    scene.setProgress(0.5)
    scene.resize()
    tick(48)

    expect(requestFrame).toHaveBeenCalledOnce()
    expect(renderer.dispose).toHaveBeenCalledOnce()
  })
})
