import { useEffect } from 'react'
import { FilterControls, FILTER_INPUT_ID } from './FilterControls'
import { RequestListTable } from './RequestListTable'

function isTypingTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable
}

export function RequestListView() {
  // Global "/" shortcut focuses the URL filter input, unless the user is
  // already typing somewhere (so "/" can still be typed into text fields).
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || isTypingTarget(event.target)) return
      const input = document.getElementById(FILTER_INPUT_ID)
      if (input) {
        event.preventDefault()
        input.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <FilterControls />
      <RequestListTable />
    </div>
  )
}
