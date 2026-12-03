import { useCallback, useState } from 'react'

import { choicesOnItemChange, NO_CHOICES, type OpenChoices, withChoice } from './sub-entries'

interface Held {
  readonly choices: OpenChoices
  /** The active item the choices were last settled for. */
  readonly seen: string | null
}

/**
 * The person's open or closed choices for the menu's groups, held as view state (never stored). When the active item
 * differs from the one last seen, the item now active drops its choice, adjusted while rendering (React's pattern for
 * state that follows a prop) so the first paint at a new address already shows its group open.
 */
export function useOpenChoices(activeItemId: string | null): readonly [OpenChoices, (itemId: string, open: boolean) => void] {
  const [held, setHeld] = useState<Held>({ choices: NO_CHOICES, seen: activeItemId })
  let current = held
  if (held.seen !== activeItemId) {
    current = { choices: choicesOnItemChange(held.choices, activeItemId), seen: activeItemId }
    setHeld(current)
  }
  const setOpen = useCallback((itemId: string, open: boolean): void => {
    setHeld((previous) => ({ ...previous, choices: withChoice(previous.choices, itemId, open) }))
  }, [])
  return [current.choices, setOpen]
}
