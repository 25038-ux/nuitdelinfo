import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const door = vi.hoisted(() => ({
  fail: false,
  construct: vi.fn(),
  setPointer: vi.fn(),
  setReducedMotion: vi.fn(),
  resize: vi.fn(),
  open: vi.fn(),
  dispose: vi.fn(),
}))

vi.mock('../three/doorScene', () => ({
  DoorScene: class {
    constructor() {
      if (door.fail) throw new Error('WebGL indisponible')
      door.construct()
    }
    setPointer = door.setPointer
    setReducedMotion = door.setReducedMotion
    resize = door.resize
    open = door.open
    dispose = door.dispose
  },
}))

import { Entrance } from './Entrance'
import { setForcedReducedMotion } from '../lib/motion'

beforeEach(() => {
  vi.clearAllMocks()
  door.open.mockReset()
  door.fail = false
  setForcedReducedMotion(false)
})

describe('Entrance', () => {
  it('relie le pointeur, le redimensionnement et la préférence de mouvement à la scène', async () => {
    const done = vi.fn()
    door.open.mockImplementation((progress: (value: number) => void, complete: () => void) => {
      progress(0.5)
      progress(1)
      complete()
    })
    const { unmount } = render(<Entrance onEntered={done} />)
    await waitFor(() => expect(door.construct).toHaveBeenCalledOnce())

    fireEvent.resize(window)
    fireEvent.pointerMove(window, { clientX: window.innerWidth, clientY: 0 })
    expect(door.resize).toHaveBeenCalledOnce()
    expect(door.setPointer).toHaveBeenCalledWith(1, -1)

    act(() => setForcedReducedMotion(true))
    expect(door.setReducedMotion).toHaveBeenCalledWith(true)

    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir les portes' }))
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir les portes' }))
    expect(door.open).toHaveBeenCalledOnce()
    expect(done).toHaveBeenCalledOnce()

    unmount()
    expect(door.dispose).toHaveBeenCalledOnce()
    const motionCalls = door.setReducedMotion.mock.calls.length
    act(() => setForcedReducedMotion(false))
    expect(door.setReducedMotion).toHaveBeenCalledTimes(motionCalls)
  })

  it('conserve une entrée utilisable lorsque WebGL est indisponible', async () => {
    door.fail = true
    const done = vi.fn()
    const { container } = render(<Entrance onEntered={done} />)

    await waitFor(() => expect(container.querySelector('canvas')).not.toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir les portes' }))
    fireEvent.click(screen.getByRole('button', { name: 'Passer l’introduction' }))

    expect(done).toHaveBeenCalledOnce()
    expect(door.open).not.toHaveBeenCalled()
  })

  it('ouvre avec une molette vers le bas mais ignore les petits gestes', async () => {
    const done = vi.fn()
    render(<Entrance onEntered={done} />)
    await waitFor(() => expect(door.construct).toHaveBeenCalledOnce())

    fireEvent.wheel(window, { deltaY: 2 })
    expect(door.open).not.toHaveBeenCalled()
    fireEvent.wheel(window, { deltaY: 8 })
    fireEvent.wheel(window, { deltaY: 12 })

    expect(door.open).toHaveBeenCalledOnce()
    expect(done).not.toHaveBeenCalled()
  })

  it('reconnaît un balayage tactile ascendant', async () => {
    render(<Entrance onEntered={vi.fn()} />)
    await waitFor(() => expect(door.construct).toHaveBeenCalledOnce())

    fireEvent.touchMove(window, { touches: [{ clientY: 50 }] })
    expect(door.open).not.toHaveBeenCalled()
    fireEvent.touchStart(window, { touches: [{ clientY: 120 }] })
    fireEvent.touchMove(window, { touches: [{ clientY: 80 }] })

    expect(door.open).toHaveBeenCalledOnce()
  })

  it('ne construit pas la scène si le composant est démonté pendant le chargement', async () => {
    const { unmount } = render(<Entrance onEntered={vi.fn()} />)
    unmount()
    await act(async () => Promise.resolve())

    expect(door.construct).not.toHaveBeenCalled()
    expect(door.dispose).not.toHaveBeenCalled()
  })
})
