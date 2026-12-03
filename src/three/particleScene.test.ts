import { beforeEach, describe, expect, it, vi } from 'vitest'

const renderer = vi.hoisted(() => ({
  setClearColor: vi.fn(),
  setPixelRatio: vi.fn(),
  setSize: vi.fn(),
  getPixelRatio: vi.fn(() => 1.5),
  render: vi.fn(),
  dispose: vi.fn(),
}))

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>()
  return {
    ...actual,
    WebGLRenderer: class {
      setClearColor = renderer.setClearColor
      setPixelRatio = renderer.setPixelRatio
      setSize = renderer.setSize
      getPixelRatio = renderer.getPixelRatio
      render = renderer.render
      dispose = renderer.dispose
    },
  }
})

import { ParticleScene } from './particleScene'

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})

describe('ParticleScene', () => {
  it('construit les six formations et réagit sans animer en mouvement réduit', () => {
    const requestFrame = vi.fn()
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    const scene = new ParticleScene(document.createElement('canvas'), { reducedMotion: true })

    expect(renderer.setClearColor).toHaveBeenCalledWith(0x000000, 0)
    expect(renderer.setPixelRatio).toHaveBeenCalled()
    expect(renderer.render).toHaveBeenCalled()
    expect(requestFrame).not.toHaveBeenCalled()

    scene.setProgress(0.55)
    scene.setProgress(-2)
    scene.setProgress(4)
    scene.setPointer(0.25, -0.5)
    scene.resize()
    scene.setReducedMotion(true)
    expect(renderer.render.mock.calls.length).toBeGreaterThanOrEqual(6)

    scene.setReducedMotion(false)
    expect(requestFrame).toHaveBeenCalledOnce()
    scene.dispose()
    expect(renderer.dispose).toHaveBeenCalledOnce()
  })

  it('anime, borne la progression et ignore les frames après destruction', () => {
    const requestFrame = vi.fn((callback: FrameRequestCallback) => {
      void callback
      return 42
    })
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    const scene = new ParticleScene(document.createElement('canvas'))

    expect(requestFrame).toHaveBeenCalledOnce()
    const firstTick = requestFrame.mock.calls[0][0]
    scene.setProgress(0.8)
    firstTick(16)
    expect(requestFrame).toHaveBeenCalledTimes(2)
    expect(renderer.render.mock.calls.length).toBeGreaterThanOrEqual(2)

    scene.setReducedMotion(true)
    scene.setReducedMotion(false)
    scene.resize()
    scene.dispose()
    const lastScheduledTick = requestFrame.mock.calls.at(-1)?.[0]
    lastScheduledTick?.(32)
    expect(renderer.dispose).toHaveBeenCalledOnce()
  })
})
