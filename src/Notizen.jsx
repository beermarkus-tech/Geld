import { useEffect, useRef, useState } from 'react'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'

import { db } from './firebase'

// Notizen (Dec 2026, Markus): one plain text field for free notes, nothing else. Stored as a single
// document `notes/main` ({ text, updatedAt }), so it syncs between phone and tablet and is in the
// Sicherung. Saved by itself shortly after typing stops (and when the field loses focus); a change
// from the other device replaces the text only while nothing typed here is still unsaved.
const NOTE_DOC = () => doc(db, 'notes', 'main')
const SAVE_DELAY_MS = 800

export default function Notizen({ active }) {
  const [text, setText] = useState('')
  const [status, setStatus] = useState('loading') // loading | saved | unsaved | saving | error
  const dirtyRef = useRef(false)
  const textRef = useRef('')
  const timerRef = useRef(null)

  useEffect(
    () =>
      onSnapshot(
        NOTE_DOC(),
        (snap) => {
          if (dirtyRef.current) return
          const t = snap.data()?.text ?? ''
          textRef.current = t
          setText(t)
          setStatus('saved')
        },
        () => setStatus('error'),
      ),
    [],
  )

  function save() {
    clearTimeout(timerRef.current)
    if (!dirtyRef.current) return
    const t = textRef.current
    setStatus('saving')
    setDoc(NOTE_DOC(), { text: t, updatedAt: Date.now() })
      .then(() => {
        if (textRef.current === t) {
          dirtyRef.current = false
          setStatus('saved')
        }
      })
      .catch(() => setStatus('error'))
  }

  // Leaving the screen saves at once.
  useEffect(() => {
    if (!active) save()
  }, [active]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => save(), []) // eslint-disable-line react-hooks/exhaustive-deps

  function onChange(e) {
    textRef.current = e.target.value
    dirtyRef.current = true
    setText(e.target.value)
    setStatus('unsaved')
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(save, SAVE_DELAY_MS)
  }

  const statusText = { loading: 'Lädt…', saved: 'Gespeichert', unsaved: 'Wird gespeichert…', saving: 'Wird gespeichert…', error: 'Speichern fehlgeschlagen' }[status]

  return (
    <div className="flex flex-1 flex-col gap-2 p-3 max-md:min-h-[calc(100dvh-9rem)] md:p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">Notizen</h2>
        <span className={'text-xs ' + (status === 'error' ? 'text-[var(--color-alert)]' : 'text-[var(--color-text-muted)]')}>{statusText}</span>
      </div>
      <textarea
        value={text}
        onChange={onChange}
        onBlur={save}
        disabled={status === 'loading'}
        placeholder="Notizen…"
        spellCheck
        className="min-h-0 flex-1 resize-none rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-base leading-relaxed text-[var(--color-text)] focus:border-[var(--color-computed)] focus:outline-none"
      />
    </div>
  )
}
