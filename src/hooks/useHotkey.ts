import { useEffect, useRef } from 'react'

export function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

export function useHotkey(match: (e: KeyboardEvent) => boolean, handler: (e: KeyboardEvent) => void, enabled = true) {
  const ref = useRef({ match, handler })
  useEffect(() => {
    ref.current = { match, handler }
  })
  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if (ref.current.match(e)) ref.current.handler(e)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])
}
