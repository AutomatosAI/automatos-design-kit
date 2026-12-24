// Copied from themes/play/src/hooks/use-mascot-player.ts (Play 1.7.1) as it is: the hook that drives Auto's <video>
// from his target state, with the queue rules of @automatos/mascot's player.ts.
'use client'

import { type SyntheticEvent, useEffect, useRef, useState } from 'react'

import { atClipBoundary, CLIP_MS, clipBoundary, jumpTo, retarget, startPlayer } from '@automatos/mascot/player'
import { type MascotName, ONE_SHOTS } from '@automatos/mascot/types'

/**
 * PRD-260 D6 — drives Auto's <video> from the reducer's target state, ported
 * from Automatos Play's hooks/useMascotPlayer.ts: it queues a change until the
 * clip boundary, restarts loops, and reports when a one-shot's clip ends. With
 * no video (reduced motion, a clip that won't play) it shows the target at once
 * and ends one-shots on a CLIP_MS timer instead. The queue rules are
 * @automatos/mascot's player.ts. The <video>'s handlers say which clip they belong to,
 * so each clip's boundary is taken once (P260-FX-15, M27).
 */

export interface MascotPlayerOptions {
  /** The reducer's state.mascot. */
  readonly target: MascotName
  /** No video plays: swap at once. */
  readonly still: boolean
  /** A one-shot's clip ended; dispatch {type: 'clip-ended', state} to the reducer. */
  readonly onClipEnded?: (state: MascotName) => void
}

export interface MascotPlayer {
  /** The state whose clip (or still) is on screen. */
  readonly showing: MascotName
  /** timeupdate from the <video> that plays `clip` (the clip it belongs to, not what shows now). */
  readonly onTimeUpdate: (event: SyntheticEvent<HTMLVideoElement>, clip: MascotName) => void
  /** ended from the <video> that plays `clip`. */
  readonly onEnded: (event: SyntheticEvent<HTMLVideoElement>, clip: MascotName) => void
}

/** How long past a clip's own length its <video> may still report the end before the player moves on without it. */
const STALL_GRACE_MS = 3000

function restart(video: HTMLVideoElement): void {
  video.currentTime = 0
  try {
    // Older browsers return undefined instead of a promise.
    Promise.resolve(video.play()).catch((error: unknown) => {
      console.warn("[mascot] Auto's clip didn't restart:", error)
    })
  } catch (error) {
    console.warn("[mascot] Auto's clip didn't restart:", error)
  }
}

export function useMascotPlayer({ target, still, onClipEnded }: MascotPlayerOptions): MascotPlayer {
  const [player, setPlayer] = useState(() => startPlayer(target))
  const onClipEndedRef = useRef(onClipEnded)

  useEffect(() => {
    onClipEndedRef.current = onClipEnded
  }, [onClipEnded])

  useEffect(() => {
    setPlayer((current) => (still ? jumpTo(current, target) : retarget(current, target)))
  }, [target, still])

  useEffect(() => {
    if (!still || !ONE_SHOTS.has(target)) return undefined
    const timer = window.setTimeout(() => onClipEndedRef.current?.(target), CLIP_MS)
    return () => window.clearTimeout(timer)
  }, [still, target])

  // A <video> that stalls reports no end and no error, so what waits on its clip (a one-shot's
  // end, or the queued clip) waits this long at most.
  const { showing } = player
  const awaited = !still && !player.finished && (player.queued !== null || ONE_SHOTS.has(showing))
  useEffect(() => {
    if (!awaited) return undefined
    const moveOn = (): void =>
      setPlayer((current) => (current.showing === showing ? clipBoundary(current).player : current))
    const timer = window.setTimeout(moveOn, CLIP_MS + STALL_GRACE_MS)
    return () => window.clearTimeout(timer)
  }, [awaited, showing])

  // Reported from state, not from the event: timeupdate and ended can both land
  // at a one-shot's end, and only the first one finishes it.
  useEffect(() => {
    if (player.finished) onClipEndedRef.current?.(player.showing)
  }, [player.finished, player.showing])

  // A boundary counts once, for the clip whose <video> reached it: a clip's last
  // timeupdate and its ended can both land before React re-renders, and the second
  // must not finish the one-shot the first one swapped in.
  const handleBoundary = (video: HTMLVideoElement, clip: MascotName): void => {
    setPlayer((current) => (current.showing === clip ? clipBoundary(current).player : current))
    // A stale restart is harmless: a swap remounts the <video>, and `ended` retries.
    if (player.showing === clip && clipBoundary(player).action === 'restart') restart(video)
  }

  return {
    showing: still ? target : player.showing,
    onTimeUpdate: (event, clip) => {
      const video = event.currentTarget
      if (atClipBoundary(video.currentTime, video.duration)) handleBoundary(video, clip)
    },
    onEnded: (event, clip) => handleBoundary(event.currentTarget, clip),
  }
}
