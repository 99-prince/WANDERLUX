import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate, useRouteError, isRouteErrorResponse } from 'react-router'
import { Icon, SmartImage, Shell } from './ui'
import { useStore } from '../lib/store'
import { chain, pathOf, searchNodes, levelLabel } from '../data/destinations'

const LINKS = [
  { to: '/explore', label: 'Explore' },
  { to: '/d/india/rajasthan/jaipur', label: 'Destinations' },
  { to: '/map', label: 'Interactive Map' },
  { to: '/search?tag=hidden', label: 'Hidden Gems' },
  { to: '/guides', label: 'Travel Guides' },
  { to: '/saved', label: 'Saved Places' },
]

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" aria-label="Wanderlux — home" className={`group flex items-center gap-3 ${className}`}>
      <span className="grid size-9 place-items-center rounded-full border border-gold/60 text-gold transition-transform duration-700 group-hover:rotate-[120deg]"><Icon name="compass" className="size-5" /></span>
      <span className="font-display text-2xl tracking-[0.16em]">WANDERLUX</span>
    </Link>
  )
}

function Nav() {
  const { setSearchOpen, user, saved } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => { setOpen(false) }, [loc.pathname, loc.search])
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 40)
    f(); window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled || open ? 'glass border-x-0 border-t-0' : 'border-b border-transparent'}`}>
        <Shell className="flex h-[72px] items-center justify-between gap-6">
          <Logo />
          <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
            {LINKS.map((l) => (
              <NavLink key={l.label} to={l.to} className={({ isActive }) => `relative rounded-full px-3.5 py-2 text-[0.82rem] font-medium tracking-wide transition-colors hover:text-gold ${isActive && !l.to.includes('?') && l.to !== '/d/india/rajasthan/jaipur' ? 'text-gold' : 'text-ivory/85'}`}>
                {l.label}
                {l.label === 'Saved Places' && saved.length > 0 && <span className="ml-1.5 rounded-full bg-gold px-1.5 py-0.5 font-mono text-[0.6rem] text-night">{saved.length}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search destinations" className="glass flex h-10 items-center gap-2 rounded-full px-3.5 text-sm transition-colors hover:text-gold sm:pr-4">
              <Icon name="search" className="size-[18px]" /><span className="hidden text-fog sm:inline">Search</span>
              <kbd className="hidden rounded border hairline px-1.5 font-mono text-[0.6rem] text-fog lg:inline">/</kbd>
            </button>
            <Link to={user ? '/profile' : '/sign-in'} className="btn btn-ghost hidden !px-4 !py-2.5 sm:inline-flex">
              <Icon name="user" className="size-4" />{user ? user.name.split(' ')[0] : 'Sign in'}
            </Link>
            <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)} className="glass grid size-10 place-items-center rounded-full xl:hidden">
              <Icon name={open ? 'close' : 'menu'} className="size-5" />
            </button>
          </div>
        </Shell>
      </header>
      {open && (
        <div className="fade-in fixed inset-0 z-40 overflow-y-auto bg-night/95 pt-[88px] backdrop-blur-xl xl:hidden">
          <Shell className="flex flex-col gap-1 pb-16">
            {LINKS.map((l, i) => (
              <Link key={l.label} to={l.to} style={{ animationDelay: `${i * 50}ms` }} className="page-in flex items-center justify-between border-b hairline py-5 font-display text-4xl hover:text-gold">
                {l.label}<Icon name="arrow" className="size-5 text-gold" />
              </Link>
            ))}
            <Link to="/plan" className="btn btn-gold mt-8">Plan my journey</Link>
            <Link to={user ? '/profile' : '/sign-in'} className="btn btn-ghost mt-3">{user ? 'My profile' : 'Sign in / Create account'}</Link>
          </Shell>
        </div>
      )}
    </>
  )
}

const POPULAR = ['Hawa Mahal', 'Hidden gems', 'Sunrise photography', 'Forts', 'Kyoto', 'Museum']

function SearchOverlay() {
  const { searchOpen, setSearchOpen, recentSearches, pushSearch, clearSearches } = useStore()
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const ref = useRef<HTMLInputElement>(null)
  const nav = useNavigate()
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === '/' && !/INPUT|TEXTAREA/.test(t.tagName)) { e.preventDefault(); setSearchOpen(true) }
      if (e.key === 'Escape') setSearchOpen(false)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [setSearchOpen])
  useEffect(() => { if (searchOpen) { setQ(''); setIdx(0); setTimeout(() => ref.current?.focus(), 50) } }, [searchOpen])
  useEffect(() => { document.body.style.overflow = searchOpen ? 'hidden' : '' }, [searchOpen])
  if (!searchOpen) return null

  const results = q.trim() ? searchNodes(q).slice(0, 6) : []
  const go = (path: string, term?: string) => { if (term) pushSearch(term); setSearchOpen(false); nav(path) }
  const submit = () => {
    if (results[idx] && q.trim()) go(pathOf(results[idx]), q)
    else if (q.trim()) go(`/search?q=${encodeURIComponent(q)}`, q)
  }

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-night/90 backdrop-blur-2xl fade-in" role="dialog" aria-modal="true" aria-label="Search">
      <Shell className="max-w-4xl pb-16 pt-6 sm:pt-20">
        <div className="mb-6 flex items-center justify-between">
          <p className="eyebrow">Search the world</p>
          <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="glass grid size-10 place-items-center rounded-full"><Icon name="close" className="size-5" /></button>
        </div>
        <div className="flex items-center gap-4 border-b border-gold/50 pb-4">
          <Icon name="search" className="size-7 text-gold" />
          <input
            ref={ref} value={q} onChange={(e) => { setQ(e.target.value); setIdx(0) }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, results.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)) }
              if (e.key === 'Enter') submit()
            }}
            placeholder="Country, city, landmark or experience…" aria-label="Search" role="combobox" aria-expanded={results.length > 0} aria-controls="search-results"
            className="w-full bg-transparent font-display text-3xl placeholder:text-fog/50 focus:outline-none sm:text-5xl"
          />
        </div>
        {q.trim() ? (
          <div id="search-results" role="listbox" className="mt-8 grid gap-2">
            {results.length === 0 && <p className="py-10 text-center text-fog">No matches for “{q}”. Try “fort”, “photography” or “Jaipur”.</p>}
            {results.map((n, i) => (
              <button type="button" role="option" aria-selected={i === idx} key={n.id} onMouseEnter={() => setIdx(i)} onClick={() => go(pathOf(n), q)} className={`flex items-center gap-4 rounded-2xl p-3 text-left transition-colors ${i === idx ? 'bg-ivory/10' : 'hover:bg-ivory/5'}`}>
                <SmartImage src={n.image} alt="" className="size-16 shrink-0 rounded-xl" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-2xl">{n.name}</span>
                  <span className="block truncate text-sm text-fog">{chain(n).slice(0, -1).map((c) => c.name).join(' · ') || 'World'}</span>
                </span>
                <span className="badge text-gold">{levelLabel[n.level]}</span>
              </button>
            ))}
            <button type="button" onClick={() => go(`/search?q=${encodeURIComponent(q)}`, q)} className="mt-2 flex items-center gap-2 px-3 py-3 text-sm text-gold hover:underline">See all results <Icon name="arrow" className="size-4" /></button>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            <div>
              <div className="mb-4 flex items-center justify-between"><p className="eyebrow">Recent searches</p>{recentSearches.length > 0 && <button type="button" onClick={clearSearches} className="text-xs text-fog hover:text-gold">Clear</button>}</div>
              {recentSearches.length === 0 ? <p className="text-sm text-fog">Nothing yet — your searches will appear here.</p> : <div className="flex flex-wrap gap-2">{recentSearches.map((r) => <button key={r} type="button" className="chip" onClick={() => go(`/search?q=${encodeURIComponent(r)}`, r)}>{r}</button>)}</div>}
            </div>
            <div>
              <p className="eyebrow mb-4">Popular right now</p>
              <div className="flex flex-wrap gap-2">{POPULAR.map((r) => <button key={r} type="button" className="chip" onClick={() => go(`/search?q=${encodeURIComponent(r)}`, r)}>{r}</button>)}</div>
            </div>
          </div>
        )}
      </Shell>
    </div>
  )
}

function Footer() {
  return (
    <footer className="relative mt-32 border-t hairline bg-ink">
      <Shell className="grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-6 max-w-sm text-fog">Explore beyond ordinary. A travel magazine and exploration tool for the world's most beautiful places.</p>
          <p className="mt-6 max-w-sm font-mono text-[0.68rem] uppercase leading-relaxed tracking-wider text-fog/70">Prototype · Demo content · Photography via Unsplash · Always verify hours, fees and rules with official sources.</p>
        </div>
        {[
          { h: 'Discover', l: [['Explore', '/explore'], ['World map', '/map'], ['Capture the Moment', '/capture'], ['Hidden gems', '/search?tag=hidden']] },
          { h: 'Plan', l: [['Plan my journey', '/plan'], ['Travel guides', '/guides'], ['Saved places', '/saved'], ['Search', '/search']] },
          { h: 'Wanderlux', l: [['About', '/about'], ['Contact', '/contact'], ['Sign in', '/sign-in'], ['Profile', '/profile']] },
        ].map((c) => (
          <div key={c.h}>
            <p className="eyebrow mb-5">{c.h}</p>
            <ul className="space-y-3">{c.l.map(([t, to]) => <li key={t}><Link to={to} className="text-ivory/80 transition-colors hover:text-gold">{t}</Link></li>)}</ul>
          </div>
        ))}
      </Shell>
      <div className="border-t hairline"><Shell className="flex flex-wrap justify-between gap-3 py-6 text-xs text-fog"><span>© 2026 Wanderlux — demo prototype</span><span>Maps © OpenStreetMap, CARTO, Esri</span></Shell></div>
    </footer>
  )
}

function Toast() {
  const { toastMsg } = useStore()
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4">
      {toastMsg && <div className="glass fade-in flex items-center gap-2 rounded-full px-5 py-3 text-sm"><Icon name="check" className="size-4 text-gold" />{toastMsg}</div>}
    </div>
  )
}

export function Root() {
  const loc = useLocation()
  return (
    <div className="min-h-screen bg-night text-ivory">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-night">Skip to content</a>
      <Nav />
      <main id="main" key={loc.pathname} className="page-in"><Outlet /></main>
      <Footer />
      <SearchOverlay />
      <Toast />
      <ScrollRestoration />
    </div>
  )
}

export function ErrorPage() {
  const err = useRouteError()
  const is404 = isRouteErrorResponse(err) && err.status === 404
  return (
    <div className="min-h-screen bg-night text-ivory">
      <Nav />
      <Shell className="grid min-h-screen place-items-center pt-24 text-center">
        <div className="max-w-xl">
          <p className="eyebrow mb-4">{is404 ? 'Error 404' : 'Something went wrong'}</p>
          <h1 className="font-display text-6xl sm:text-8xl">{is404 ? 'Off the map.' : 'A wrong turn.'}</h1>
          <p className="mt-6 text-lg text-fog">{is404 ? "We couldn't find that page. The destination may have moved, or it hasn't been charted yet." : 'The page failed to load. Please try again.'}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3"><Link to="/" className="btn btn-gold">Back to home</Link><Link to="/explore" className="btn btn-ghost">Explore destinations</Link></div>
        </div>
      </Shell>
    </div>
  )
}
