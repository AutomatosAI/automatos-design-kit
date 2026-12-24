// Play 1.7.1: Auto moves on when a clip stalls. In a file of its own: auto-mascot.test.tsx is a test moved from core, and
// the ledger counts its cases. jsdom plays no media, so a <video> nobody fires an event on is one that stalled.
import { act, fireEvent, render } from '@testing-library/react'
import { host } from '@automatos/theme-harness/host'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CLIP_MS } from '@automatos/mascot/player'

import { AutoMascot } from '../../src/components/mascot/auto-mascot.tsx'
import { FILES_ROOT, MASCOT_FILES } from './helpers.ts'

function videoOf(container: HTMLElement): HTMLVideoElement {
  const video = container.querySelector('video')
  if (!video) throw new Error('no video')
  return video
}

describe('AutoMascot when a clip stalls (its <video> reports no end and no error)', () => {
  beforeEach(() => {
    host.setFilesRoot(FILES_ROOT)
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  })
  afterEach(() => void vi.useRealTimers())
  const wait = (ms: number): void => act(() => void vi.advanceTimersByTime(ms))

  it('ends a greeting that never finishes, once, a little after its clip should have', () => {
    const onClipEnded = vi.fn()
    const { container } = render(<AutoMascot state="hello" onClipEnded={onClipEnded} />)
    wait(CLIP_MS)
    expect(onClipEnded).not.toHaveBeenCalled()
    wait(CLIP_MS)
    expect(onClipEnded.mock.calls).toEqual([['hello']])
    fireEvent.ended(videoOf(container))
    expect(onClipEnded.mock.calls).toEqual([['hello']])
  })

  it('swaps in the queued clip, however often the queue changes', () => {
    const { container, rerender } = render(<AutoMascot state="idle" />)
    rerender(<AutoMascot state="working" />)
    wait(CLIP_MS)
    rerender(<AutoMascot state="listening" />)
    expect(videoOf(container).getAttribute('src')).toBe(`${MASCOT_FILES}idle.webm`)
    wait(CLIP_MS)
    expect(videoOf(container).getAttribute('src')).toBe(`${MASCOT_FILES}listening.webm`)
  })

  it('gives each clip its own limit, and leaves a loop nothing waits on alone', () => {
    const onClipEnded = vi.fn()
    const { container, rerender } = render(<AutoMascot state="hello" onClipEnded={onClipEnded} />)
    wait(CLIP_MS - 1)
    fireEvent.ended(videoOf(container))
    rerender(<AutoMascot state="celebrate" onClipEnded={onClipEnded} />)
    wait(CLIP_MS)
    expect(onClipEnded.mock.calls).toEqual([['hello']])
    fireEvent.ended(videoOf(container))
    rerender(<AutoMascot state="idle" onClipEnded={onClipEnded} />)
    const idle = videoOf(container)
    wait(CLIP_MS * 10)
    expect(videoOf(container)).toBe(idle)
    expect(onClipEnded.mock.calls).toEqual([['hello'], ['celebrate']])
  })
})
