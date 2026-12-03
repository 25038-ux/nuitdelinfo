import { beforeEach, describe, expect, it, vi } from 'vitest'

const renderer = vi.hoisted(() => ({
  shadowMap: { enabled: false, type: 0 },
  setPixelRatio: vi.fn(),
  setSize: vi.fn(),
  render: vi.fn(),
  dispose: vi.fn(),
}))

const timeline = vi.hoisted(() => {
  const api = {
    options: undefined as { onUpdate?: () => void; onComplete?: () => void } | undefined,
    to: vi.fn(),
    kill: vi.fn(),
    progress: vi.fn(),
  }
  api.to.mockReturnValue(api)
  api.progress.mockImplementation(() => api.options?.onComplete?.())
  return api
})

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal<typeof import('three')>()
  return {
    ...actual,
    WebGLRenderer: class {
      shadowMap = renderer.shadowMap
      setPixelRatio = renderer.setPixelRatio
      setSize = renderer.setSize
      render = renderer.render
      dispose = renderer.dispose
    },
  }
})

vi.mock('gsap', () => ({
  gsap: {
    timeline: vi.fn((options: { onUpdate?: () => void; onComplete?: () => void }) => {
      timeline.options = options
      return timeline
    }),
  },
}))

import { DoorScene } from './doorScene'

beforeEach(() => {
  vi.clearAllMocks()
  timeline.options = undefined
  timeline.to.mockReturnValue(timeline)
  timeline.progress.mockImplementation(() => timeline.options?.onComplete?.())
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})

describe('DoorScene', () => {
  it('rend une entrée statique et immédiate en mouvement réduit', () => {
    const requestFrame = vi.fn()
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    const scene = new DoorScene(document.createElement('canvas'), { reducedMotion: true })
    const progress = vi.fn()
    const done = vi.fn()

    expect(renderer.setPixelRatio).toHaveBeenCalled()
    expect(renderer.render).toHaveBeenCalled()
    expect(requestFrame).not.toHaveBeenCalled()

    scene.setPointer(0.4, -0.2)
    scene.resize()
    scene.open(progress, done)
    scene.open(progress, done)

    expect(progress).toHaveBeenCalledOnce()
    expect(progress).toHaveBeenCalledWith(1)
    expect(done).toHaveBeenCalledOnce()
    expect(timeline.to).not.toHaveBeenCalled()

    scene.dispose()
    scene.dispose()
    expect(renderer.dispose).toHaveBeenCalledOnce()
  })

  it('anime le décor et termine immédiatement une ouverture si le mouvement est réduit', () => {
    const requestFrame = vi.fn<(callback: FrameRequestCallback) => number>(() => 42)
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    const scene = new DoorScene(document.createElement('canvas'))
    const firstTick = requestFrame.mock.calls[0][0] as FrameRequestCallback

    scene.setPointer(0.5, 0.5)
    firstTick(16)
    expect(requestFrame).toHaveBeenCalledTimes(2)
    expect(renderer.render.mock.calls.length).toBeGreaterThanOrEqual(2)

    const done = vi.fn()
    scene.open(vi.fn(), done)
    expect(timeline.to).toHaveBeenCalled()
    expect(timeline.options?.onUpdate).toBeTypeOf('function')
    timeline.options?.onUpdate?.()

    scene.setReducedMotion(true)
    expect(timeline.progress).toHaveBeenCalledWith(1)
    expect(done).toHaveBeenCalledOnce()
    expect(vi.mocked(cancelAnimationFrame)).toHaveBeenCalled()

    scene.dispose()
    expect(timeline.kill).toHaveBeenCalledOnce()
    expect(renderer.dispose).toHaveBeenCalledOnce()
  })

  it('ignore les callbacks et les frames après destruction', () => {
    const requestFrame = vi.fn((callback: FrameRequestCallback) => {
      void callback
      return 7
    })
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    const scene = new DoorScene(document.createElement('canvas'))
    const progress = vi.fn()
    const done = vi.fn()

    scene.open(progress, done)
    const scheduledTick = requestFrame.mock.calls.at(-1)?.[0] as FrameRequestCallback
    scene.dispose()
    timeline.options?.onUpdate?.()
    timeline.options?.onComplete?.()
    scheduledTick(32)

    expect(progress).not.toHaveBeenCalled()
    expect(done).not.toHaveBeenCalled()
    expect(timeline.kill).toHaveBeenCalledOnce()
    expect(renderer.dispose).toHaveBeenCalledOnce()
  })

  it('relance une ambiance au repos quand les animations sont autorisées', () => {
    const requestFrame = vi.fn(() => 11)
    vi.stubGlobal('requestAnimationFrame', requestFrame)
    const scene = new DoorScene(document.createElement('canvas'), { reducedMotion: true })

    scene.setReducedMotion(false)
    expect(requestFrame).toHaveBeenCalledOnce()
    scene.setReducedMotion(true)
    expect(vi.mocked(cancelAnimationFrame)).toHaveBeenCalledWith(11)
    scene.dispose()
  })
})
