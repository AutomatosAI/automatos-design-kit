import { useCallback, useState } from 'react'

import { choicesOnItemChange, NO_CHOICES, type OpenChoices, withChoice } from './sub-entries'

/**
 * The person's open or closed choices for the menu's groups: view state held by the menu, never stored. When the
 * active item changes, the item now active drops its choice (so it opens by itself again); the adjustment is made
 * while rendering, React's pattern for state that follows a prop, so the first paint at a new address is right.
 */

interface ChoiceState {
  readonly seenItemId: string | null
  readonly choices: OpenChoices
}

export function useOpenChoices(
  activeItemId: string | null,
): readonly [OpenChoices, (itemId: string, open: boolean) => void] {
  const [state, setState] = useState<ChoiceState>({ seenItemId: activeItemId, choices: NO_CHOICES })
  let current = state
  if (state.seenItemId !== activeItemId) {
    current = { seenItemId: activeItemId, choices: choicesOnItemChange(state.choices, activeItemId) }
    setState(current)
  }
  const setOpen = useCallback((itemId: string, open: boolean) => {
    setState((was) => ({ ...was, choices: withChoice(was.choices, itemId, open) }))
  }, [])
  return [current.choices, setOpen]
}
