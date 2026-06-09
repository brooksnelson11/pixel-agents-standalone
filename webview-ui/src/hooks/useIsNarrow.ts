import { useState, useEffect } from 'react'

/**
 * True when the viewport is phone-width OR a narrow/half-screen browser window.
 * Drives the mobile layout for the slide-in panels WITHOUT touching the desktop look:
 * desktop (wide) keeps its exact current styling; only below `maxWidth` do panels go
 * full-screen with bigger touch targets. Uses matchMedia so a half-page desktop window
 * (the user's "only half the page" case) also flips to the readable mobile layout.
 */
export function useIsNarrow(maxWidth = 760): boolean {
  const query = `(max-width: ${maxWidth}px)`
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  )
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setNarrow(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])
  return narrow
}
