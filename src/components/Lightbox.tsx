import { useEffect, useRef } from 'react'
import { Icon, SaveButton, ShareButton } from './ui'

export interface LightboxItem { src: string; alt: string; caption?: string; saveId?: string }

export default function Lightbox({ items, index, onClose, onIndex }: { items: LightboxItem[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const start = useRef<number | null>(null)
  const open = index !== null
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index! + 1) % items.length)
      if (e.key === 'ArrowLeft') onIndex((index! - 1 + items.length) % items.length)
    }
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [open, index, items.length, onClose, onIndex])
  if (!open) return null
  const it = items[index!]
  const step = (d: number) => onIndex((index! + d + items.length) % items.length)
  return (
    <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fade-in fixed inset-0 z-[80] flex flex-col bg-night/95 backdrop-blur-xl" onPointerDown={(e) => { start.current = e.clientX }} onPointerUp={(e) => { if (start.current !== null && Math.abs(e.clientX - start.current) > 60) step(e.clientX < start.current ? 1 : -1); start.current = null }}>
      <div className="flex items-center justify-between p-4 sm:p-6">
        <p className="font-mono text-xs tracking-widest text-fog">{index! + 1} / {items.length}</p>
        <div className="flex gap-2">
          {it.saveId && <SaveButton id={it.saveId} />}
          <ShareButton title={it.alt} text={it.caption} />
          <button type="button" aria-label="Close" onClick={onClose} className="glass grid size-10 place-items-center rounded-full"><Icon name="close" className="size-5" /></button>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
        <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className="glass absolute left-3 z-10 hidden size-12 place-items-center rounded-full sm:grid sm:left-6"><Icon name="back" className="size-5" /></button>
        <img key={it.src} src={it.src.replace(/w=\d+/, 'w=2000')} alt={it.alt} draggable={false} className="fade-in max-h-full max-w-full rounded-2xl object-contain" />
        <button type="button" aria-label="Next photo" onClick={() => step(1)} className="glass absolute right-3 z-10 hidden size-12 place-items-center rounded-full sm:grid sm:right-6"><Icon name="arrow" className="size-5" /></button>
      </div>
      <div className="p-5 text-center sm:p-8"><p className="font-display text-2xl">{it.alt}</p>{it.caption && <p className="mt-1 text-sm text-fog">{it.caption}</p>}</div>
    </div>
  )
}
