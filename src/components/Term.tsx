import { useEffect, useId, useRef, useState } from 'react'
import { TERMS, type TermKey } from '../lib/assessment'

/** A small "?" beside a technical or legal term; opens on hover, focus or click. */
export function Term({ term }: { term: TermKey }) {
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const id = useId()
  const ref = useRef<HTMLSpanElement>(null)
  const t = TERMS[term]

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setPinned(false)
      }
    }
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
        setPinned(false)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  return (
    <span
      ref={ref}
      className="term"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => !pinned && setOpen(false)}
    >
      <button
        type="button"
        className="term__btn text-xs font-semibold"
        aria-label={`อธิบายคำว่า ${t.label}`}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => {
          setPinned((p) => !p)
          setOpen((o) => !(o && pinned))
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => !pinned && setOpen(false)}
      >
        ?
      </button>
      {open && (
        <span role="tooltip" id={id} className="term__pop">
          <strong>{t.label}</strong>
          {t.body}
        </span>
      )}
    </span>
  )
}
