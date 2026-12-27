import { useEffect, useRef, type ReactNode } from 'react'

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog ref={ref} className="sheet" aria-labelledby="sheet-title" onCancel={e => { e.preventDefault(); onClose() }}>
      <header><h2 id="sheet-title" tabIndex={-1} autoFocus>{title}</h2><button className="close" onClick={onClose} aria-label="닫기">✕</button></header>
      {children}
    </dialog>
  )
}
