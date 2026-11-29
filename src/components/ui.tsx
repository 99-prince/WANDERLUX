import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'
import { chain, pathOf, type Node, type Fact } from '../data/destinations'
import { useStore } from '../lib/store'

const ICONS: Record<string, ReactNode> = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  back: <><path d="M19 12H5" /><path d="m11 6-6 6 6 6" /></>,
  heart: <path d="M12 20s-7-4.4-9-9.2C1.8 7.7 3.7 5 6.6 5c1.9 0 3.4 1 5.4 3 2-2 3.5-3 5.4-3 2.9 0 4.8 2.7 3.6 5.8C19 15.6 12 20 12 20Z" />,
  share: <><path d="M12 3v12" /><path d="m7 8 5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></>,
  pin: <><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21Z" /><circle cx="12" cy="9.500" r="2.500" /></>,
  close: <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>,
  menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h10" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
  chevron: <path d="m9 6 6 6-6 6" />,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  list: <><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3.500 6h.01" /><path d="M3.500 12h.01" /><path d="M3.500 18h.01" /></>,
  map: <><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" /><path d="M9 4v14" /><path d="M15 6v14" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></>,
  locate: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /><path d="M12 2v3" /><path d="M12 19v3" /><path d="M2 12h3" /><path d="M19 12h3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  ticket: <><path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3Z" /><path d="M14 6v12" strokeDasharray="2 3" /></>,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4Z" /><circle cx="12" cy="13" r="3.500" /></>,
  check: <path d="m5 12 5 5L20 7" />,
  alert: <><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4" /><path d="M12 17h.01" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3c3 3.500 3 14.500 0 18" /><path d="M12 3c-3 3.500-3 14.500 0 18" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.500 8.500-2 5-5 2 2-5 5-2Z" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.900 4.900 1.400 1.400" /><path d="m17.700 17.700 1.400 1.400" /><path d="M2 12h2" /><path d="M20 12h2" /></>,
  external: <><path d="M14 4h6v6" /><path d="M20 4 10 14" /><path d="M18 14v5H5V6h5" /></>,
  expand: <><path d="M4 9V4h5" /><path d="M20 15v5h-5" /><path d="M4 4l6 6" /><path d="m20 20-6-6" /></>,
  trash: <><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13" /></>,
  route: <><circle cx="6" cy="18" r="2.500" /><circle cx="18" cy="6" r="2.500" /><path d="M8.500 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.500" /></>,
}

export function Icon({ name, className = 'size-5', fill = false }: { name: keyof typeof ICONS | string; className?: string; fill?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name]}
    </svg>
  )
}

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const coarsePointer = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

export function SmartImage({ src, alt, className = '', imgClassName = '', style, eager = false }: { src: string; alt: string; className?: string; imgClassName?: string; style?: CSSProperties; eager?: boolean }) {
  const [state, setState] = useState<'loading' | 'ok' | 'err'>('loading')
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    setState('loading')
    if (ref.current?.complete && ref.current.naturalWidth > 0) setState('ok')
  }, [src])
  return (
    <div className={`relative overflow-hidden bg-panel ${className}`} style={style}>
      {state === 'loading' && <div className="skeleton absolute inset-0" />}
      {state === 'err' ? (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-panel to-panel-2 text-center text-fog">
          <div className="flex flex-col items-center gap-2 p-4 text-xs"><Icon name="camera" className="size-6 opacity-60" />Image unavailable</div>
        </div>
      ) : (
        <img
          ref={ref}
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('err')}
          className={`size-full object-cover transition-opacity duration-700 ${state === 'ok' ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
    </div>
  )
}

export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'section' | 'li' }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const T = Tag as 'div'
  return <T ref={ref} className={`reveal ${on ? 'in' : ''} ${className}`} style={{ '--d': `${delay}ms` } as CSSProperties}>{children}</T>
}

export function Tilt({ children, className = '', max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const off = reducedMotion() || coarsePointer()
  return (
    <div
      ref={ref}
      className={`[perspective:1000px] ${className}`}
      onPointerMove={(e) => {
        if (off || !ref.current) return
        const r = ref.current.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width - 0.5
        const y = (e.clientY - r.top) / r.height - 0.5
        ref.current.firstElementChild?.setAttribute('style', `transform: rotateY(${x * max}deg) rotateX(${-y * max}deg) translateZ(0); transition: transform .1s`)
      }}
      onPointerLeave={() => ref.current?.firstElementChild?.setAttribute('style', 'transform: none; transition: transform .8s cubic-bezier(.22,1,.36,1)')}
    >
      <div className="size-full [transform-style:preserve-3d]">{children}</div>
    </div>
  )
}

export function Magnetic({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const off = reducedMotion() || coarsePointer()
  return (
    <span
      ref={ref}
      className={`inline-block ${className}`}
      onPointerMove={(e) => {
        if (off || !ref.current) return
        const r = ref.current.getBoundingClientRect()
        ref.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`
      }}
      onPointerLeave={() => { if (ref.current) ref.current.style.transform = '' }}
      style={{ transition: 'transform .4s cubic-bezier(.22,1,.36,1)' }}
    >
      {children}
    </span>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-2xl ${className}`} aria-hidden />
}

export function Breadcrumbs({ node, tail }: { node?: Node; tail?: string }) {
  const trail = node ? chain(node) : []
  return (
    <nav aria-label="Breadcrumb" className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ivory/75">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <li><Link to="/explore" className="hover:text-gold">World</Link></li>
        {trail.map((n, i) => (
          <li key={n.id} className="flex items-center gap-2">
            <Icon name="chevron" className="size-3 opacity-50" />
            {i === trail.length - 1 && !tail ? <span aria-current="page" className="text-gold">{n.name}</span> : <Link to={pathOf(n)} className="hover:text-gold">{n.name}</Link>}
          </li>
        ))}
        {tail && <li className="flex items-center gap-2"><Icon name="chevron" className="size-3 opacity-50" /><span aria-current="page" className="text-gold">{tail}</span></li>}
      </ol>
    </nav>
  )
}

export function SaveButton({ id, label = false, className = '' }: { id: string; label?: boolean; className?: string }) {
  const { saved, toggleSaved } = useStore()
  const on = saved.includes(id)
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? 'Remove from saved places' : 'Save to wishlist'}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSaved(id) }}
      className={`glass inline-flex items-center justify-center gap-2 rounded-full transition-all duration-300 hover:scale-105 ${label ? 'px-4 py-2.5 text-sm font-medium' : 'size-10'} ${on ? 'text-gold' : 'text-ivory'} ${className}`}
    >
      <Icon name="heart" className="size-[18px]" fill={on} />
      {label && (on ? 'Saved' : 'Save')}
    </button>
  )
}

export async function share(title: string, text: string, toast: (m: string) => void) {
  const url = window.location.href
  try {
    if (navigator.share) await navigator.share({ title, text, url })
    else { await navigator.clipboard.writeText(url); toast('Link copied to clipboard') }
  } catch {
    toast('Sharing cancelled')
  }
}

export function ShareButton({ title, text = '', label = false, className = '' }: { title: string; text?: string; label?: boolean; className?: string }) {
  const { toast } = useStore()
  return (
    <button type="button" aria-label="Share" onClick={() => share(title, text, toast)} className={`glass inline-flex items-center justify-center gap-2 rounded-full transition-all duration-300 hover:scale-105 ${label ? 'px-4 py-2.5 text-sm font-medium' : 'size-10'} ${className}`}>
      <Icon name="share" className="size-[18px]" />
      {label && 'Share'}
    </button>
  )
}

const statusStyle: Record<Fact['status'], string> = {
  verified: 'text-emerald-300',
  estimate: 'text-gold',
  missing: 'text-fog',
}
const statusText: Record<Fact['status'], string> = { verified: 'Verified', estimate: 'Estimate', missing: 'Not yet verified' }

export function StatusBadge({ status }: { status: Fact['status'] }) {
  return <span className={`badge ${statusStyle[status]}`}>{statusText[status]}</span>
}

export function SectionHead({ eyebrow, title, intro, action }: { eyebrow: string; title: ReactNode; intro?: string; action?: ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h2 className="font-display text-4xl leading-[1.02] sm:text-5xl lg:text-6xl">{title}</h2>
        {intro && <p className="mt-5 text-lg leading-relaxed text-fog">{intro}</p>}
      </div>
      {action}
    </div>
  )
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="hairline mx-auto flex max-w-xl flex-col items-center gap-4 rounded-[2rem] border border-dashed px-8 py-16 text-center">
      <div className="grid size-14 place-items-center rounded-full border border-gold/40 text-gold"><Icon name="compass" className="size-6" /></div>
      <h3 className="font-display text-3xl">{title}</h3>
      <p className="text-fog">{text}</p>
      {action}
    </div>
  )
}

export function Shell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 ${className}`}>{children}</div>
}
