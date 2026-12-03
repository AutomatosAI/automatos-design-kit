import { useCallback, useState } from 'react'

import { choicesOnItemChange, NO_CHOICES, withChoice, type OpenChoices } from './sub-entries'

interface Held {
  readonly choices: OpenChoices
  /** The active item the choices were last settled for. */
  readonly seen: string | null
}

/**
 * The person's open or closed choices for the menu's groups: view state, never stored. When the active item differs
 * from the one last seen, the item now active drops its choice (so it opens by itself), adjusted while rendering so
 * the first paint at a new address already shows the group open.
 */
export function useOpenChoices(activeItemId: string | null): readonly [OpenChoices, (itemId: string, open: boolean) => void] {
  const [held, setHeld] = useState<Held>({ choices: NO_CHOICES, seen: activeItemId })
  let current = held
  if (held.seen !== activeItemId) {
    current = { choices: choicesOnItemChange(held.choices, activeItemId), seen: activeItemId }
    setHeld(current)
  }
  const setOpen = useCallback(
    (itemId: string, open: boolean) => setHeld((before) => ({ ...before, choices: withChoice(before.choices, itemId, open) })),
    [],
  )
  return [current.choices, setOpen]
}
