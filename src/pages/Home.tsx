import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Icon, Magnetic, Reveal, SectionHead, Shell, SmartImage, reducedMotion } from '../components/ui'
import { ArchCard, PlaceCard } from '../components/cards'
import GlobeExplorer from '../components/GlobeExplorer'
import { byId, chain, countries, guides, img, IMG, pathOf, placeList, searchNodes, levelLabel } from '../data/destinations'
import { useStore } from '../lib/store'

const HEADLINE = ['The', 'World', 'Is', 'Waiting.']
const EXPERIENCES = ['Sunrise photography', 'Hidden gems', 'Historic forts', 'Food & markets']

function Hero() {
  const nav = useNavigate()
  const { pushSearch, recents } = useStore()
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const root = useRef<HTMLElement>(null)
  const bg = useRef<HTMLDivElement>(null)
  const mid = useRef<HTMLDivElement>(null)
  const fg = useRef<HTMLDivElement>(null)
  const particles = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ l: (i * 71) % 100, d: 9 + (i % 5) * 3, dl: (i * 1.7) % 9 })), [])
  const matches = q.trim() ? searchNodes(q).slice(0, 5) : []

  useEffect(() => {
    if (reducedMotion()) return
    const onScroll = () => {
      const y = Math.min(window.scrollY, 900)
      if (bg.current) bg.current.style.transform = `translate3d(0, ${y * 0.28}px, 0)`
      if (mid.current) mid.current.style.transform = `translate3d(0, ${y * 0.12}px, 0)`
      if (fg.current) fg.current.style.transform = `translate3d(0, ${y * -0.08}px, 0)`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const onMove = (e: React.PointerEvent) => {
    if (reducedMotion() || e.pointerType === 'touch' || !root.current) return
    const r = root.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    root.current.style.setProperty('--px', String(x))
    root.current.style.setProperty('--py', String(y))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!q.trim()) return
    pushSearch(q)
    nav(matches[0] && matches.length === 1 ? pathOf(matches[0]) : `/search?q=${encodeURIComponent(q)}`)
  }
  const lastRecent = recents.length ? byId.get(recents[0]) : null

  return (
    <section ref={root} onPointerMove={onMove} className="relative isolate min-h-[100svh] overflow-hidden" style={{ '--px': 0, '--py': 0 } as React.CSSProperties}>
      <div ref={bg} className="absolute -inset-x-[4%] -top-[4%] bottom-0 -z-30">
        <div className="size-full transition-transform duration-[1200ms] ease-out" style={{ transform: 'translate3d(calc(var(--px) * -26px), calc(var(--py) * -16px), 0)' }}>
          <SmartImage src={img(IMG.hawaWide, 2400)} alt="Decorated white horses pass the Hawa Mahal at golden hour in Jaipur" className="size-full" imgClassName="kenburns" eager />
        </div>
      </div>
      <div className="absolute inset-0 -z-20 bg-gradient-to-b from-night/70 via-night/10 to-night" />
      <div className="absolute inset-0 -z-20 bg-gradient-to-r from-night/90 via-night/30 to-transparent" />
      <div ref={mid} className="absolute inset-0 -z-10">
        <div className="size-full" style={{ background: 'radial-gradient(60% 50% at 78% 28%, rgba(224,142,94,.28), transparent 70%)', transform: 'translate3d(calc(var(--px) * 18px), calc(var(--py) * 12px), 0)' }} />
        {particles.map((p, i) => <span key={i} className="particle" style={{ left: `${p.l}%`, animationDuration: `${p.d}s`, animationDelay: `${p.dl}s` }} />)}
      </div>

      <div ref={fg} className="relative z-10">
        <Shell className="flex min-h-[100svh] flex-col justify-end pb-20 pt-32 sm:pb-24">
          <p className="eyebrow mb-6 page-in">Wanderlux · Explore beyond ordinary</p>
          <h1 className="font-display text-[clamp(3.6rem,11.5vw,10.5rem)] leading-[0.88]" aria-label="The World Is Waiting.">
            {HEADLINE.map((w, i) => (
              <span key={w} className="word mr-[0.22em]" aria-hidden><span style={{ animationDelay: `${0.15 + i * 0.12}s` }} className={i === 1 ? 'italic text-gold' : ''}>{w}</span></span>
            ))}
          </h1>
          <p className="page-in mt-8 max-w-xl text-lg leading-relaxed text-ivory/80 sm:text-xl" style={{ animationDelay: '.7s' }}>Discover extraordinary places. Find your perspective. Create unforgettable memories.</p>

          <form onSubmit={submit} className="page-in relative mt-10 max-w-2xl" style={{ animationDelay: '.85s' }} role="search">
            <div className="glass flex items-center gap-3 rounded-full p-2 pl-6 transition-shadow focus-within:shadow-[0_0_0_2px_rgba(214,186,134,.6)]">
              <Icon name="search" className="size-5 shrink-0 text-gold" />
              <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)} placeholder="Where do you want to explore?" aria-label="Where do you want to explore?" className="min-w-0 flex-1 bg-transparent py-3 text-base placeholder:text-ivory/50 focus:outline-none sm:text-lg" />
              <button type="submit" className="btn btn-gold !px-6">Search</button>
            </div>
            {focus && (
              <div className="glass fade-in absolute left-0 right-0 top-full z-30 mt-3 overflow-hidden rounded-3xl p-2">
                {matches.length > 0 ? matches.map((n) => (
                  <Link key={n.id} to={pathOf(n)} onClick={() => pushSearch(q)} className="flex items-center gap-4 rounded-2xl p-2.5 hover:bg-ivory/10">
                    <SmartImage src={n.image} alt="" className="size-12 shrink-0 rounded-xl" />
                    <span className="flex-1"><span className="block font-display text-xl">{n.name}</span><span className="block text-xs text-fog">{chain(n).slice(0, -1).map((c) => c.name).join(' · ')}</span></span>
                    <span className="badge text-gold">{levelLabel[n.level]}</span>
                  </Link>
                )) : (
                  <div className="p-4">
                    <p className="eyebrow mb-3">Try an experience</p>
                    <div className="flex flex-wrap gap-2">{EXPERIENCES.map((x) => <Link key={x} to={`/search?q=${encodeURIComponent(x)}`} className="chip">{x}</Link>)}{countries.slice(0, 3).map((c) => <Link key={c.id} to={pathOf(c)} className="chip">{c.name}</Link>)}</div>
                  </div>
                )}
              </div>
            )}
          </form>

          <div className="page-in mt-8 flex flex-wrap gap-3" style={{ animationDelay: '1s' }}>
            <Magnetic><Link to="/explore" className="btn btn-gold">Start Exploring <Icon name="arrow" className="size-4" /></Link></Magnetic>
            <Magnetic><Link to="/map" className="btn btn-ghost"><Icon name="globe" className="size-4" />Explore the World Map</Link></Magnetic>
          </div>
        </Shell>

        <aside className="glass page-in absolute bottom-24 right-8 hidden w-[300px] rounded-3xl p-5 lg:block xl:right-14" style={{ animationDelay: '1.2s' }} aria-label="Featured location">
          <p className="eyebrow mb-3 flex items-center gap-2"><span className="size-1.5 animate-pulse rounded-full bg-gold" />Now showing</p>
          <h2 className="font-display text-3xl">Jaipur</h2>
          <p className="mb-3 font-mono text-[0.68rem] uppercase tracking-widest text-fog">Rajasthan · India</p>
          <p className="text-sm leading-relaxed text-ivory/75">A planned city of rose-washed bazaars beneath hilltop forts — founded in 1727.</p>
          <Link to="/d/india/rajasthan/jaipur" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold">Open city <Icon name="arrow" className="size-3.5" /></Link>
          {lastRecent && <p className="mt-4 border-t hairline pt-3 text-xs text-fog">Continue: <Link className="text-ivory hover:text-gold" to={pathOf(lastRecent)}>{lastRecent.name}</Link></p>}
        </aside>

        <a href="#featured" aria-label="Scroll to featured destinations" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 sm:flex">
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-ivory/70">Scroll</span>
          <span className="relative block h-12 w-px overflow-hidden bg-ivory/20"><span className="absolute inset-0 bg-gold" style={{ animation: 'scrollcue 2s var(--ease-cine) infinite' }} /></span>
        </a>
      </div>
    </section>
  )
}

export default function Home() {
  const { recents } = useStore()
  const recentNodes = recents.map((r) => byId.get(r)).filter(Boolean).slice(0, 4)
  const feature = placeList.filter((p) => ['hawa-mahal', 'amer-fort', 'jal-mahal', 'city-palace'].includes(p.id))
  const spots = placeList.flatMap((p) => p.photoSpots.map((s) => ({ ...s, place: p }))).slice(0, 7)

  return (
    <>
      <Hero />

      <section id="featured" className="relative scroll-mt-20 pt-28 sm:pt-40">
        <Shell>
          <Reveal><SectionHead eyebrow="01 — Featured countries" title={<>Five doors into <em className="text-gold">the world</em></>} intro="Choose a country, then a region, then a city — every level uses the same template, ready to scale to thousands of destinations." action={<Link to="/explore" className="btn btn-ghost">All destinations <Icon name="arrow" className="size-4" /></Link>} /></Reveal>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-5">
            {countries.map((c, i) => <Reveal key={c.id} delay={i * 90} className={i % 2 ? 'lg:translate-y-14' : ''}><ArchCard node={c} index={i} /></Reveal>)}
          </div>
        </Shell>
      </section>

      <section className="relative mt-40 overflow-hidden py-24 sm:mt-52">
        <div className="absolute inset-0 -z-10" style={{ background: 'radial-gradient(70% 60% at 30% 50%, rgba(40,70,140,.35), transparent 70%)' }} />
        <Shell>
          <Reveal><SectionHead eyebrow="02 — The globe" title={<>Spin it. Pick a place. <em className="text-gold">Go.</em></>} intro="Drag to rotate, tap a glowing marker, and the camera glides to that country." /></Reveal>
          <Reveal><GlobeExplorer /></Reveal>
        </Shell>
      </section>

      <section className="py-24">
        <Shell>
          <Reveal><SectionHead eyebrow="03 — Now charting: Jaipur" title={<>The Pink City, <em className="text-gold">in ten places</em></>} intro="India → Rajasthan → Jaipur → Hawa Mahal. Our demo city, organised exactly like every other." action={<Link to="/d/india/rajasthan/jaipur" className="btn btn-gold">Open Jaipur <Icon name="arrow" className="size-4" /></Link>} /></Reveal>
          <div className="grid gap-5 md:grid-cols-12">
            <Reveal className="md:col-span-5 md:row-span-2"><PlaceCard node={feature[0]} ratio="aspect-[4/5.4]" /></Reveal>
            <Reveal delay={100} className="md:col-span-7"><PlaceCard node={feature[1]} ratio="aspect-[16/9]" /></Reveal>
            <Reveal delay={180} className="md:col-span-4"><PlaceCard node={feature[2]} ratio="aspect-[4/3.3]" /></Reveal>
            <Reveal delay={240} className="md:col-span-3"><PlaceCard node={feature[3]} ratio="aspect-[4/5]" /></Reveal>
          </div>
        </Shell>
      </section>

      <section className="py-24">
        <Shell>
          <Reveal><SectionHead eyebrow="04 — Capture the Moment" title={<>Where the light <em className="text-gold">does the work</em></>} intro="Viewpoints, golden-hour windows and lighting notes for photographers." action={<Link to="/capture" className="btn btn-ghost">Photography discovery <Icon name="arrow" className="size-4" /></Link>} /></Reveal>
          <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 [&>*]:mb-4">
            {spots.map((s, i) => (
              <Reveal key={s.name + i} delay={i * 60}>
                <Link to={pathOf(s.place)} className="group img-zoom relative block overflow-hidden rounded-3xl border hairline">
                  <SmartImage src={s.image} alt={`${s.name}, ${s.place.name}`} className={i % 3 === 0 ? 'aspect-[3/4]' : i % 3 === 1 ? 'aspect-square' : 'aspect-[4/5]'} />
                  <div className="absolute inset-0 bg-gradient-to-t from-night/90 to-transparent opacity-80" />
                  <div className="absolute inset-x-0 bottom-0 p-4"><p className="eyebrow !text-[0.6rem]">{s.type}</p><p className="mt-1 font-display text-xl leading-tight">{s.name}</p></div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Shell>
      </section>

      <section className="relative my-24 overflow-hidden py-32">
        <SmartImage src={img(IMG.camels, 2000)} alt="Camels crossing the Rajasthan desert" className="absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/80 to-night/30" />
        <Shell>
          <Reveal className="max-w-2xl">
            <p className="eyebrow mb-5">05 — Plan my journey</p>
            <h2 className="font-display text-5xl leading-[0.98] sm:text-7xl">Explore Jaipur in <em className="text-gold">two days.</em></h2>
            <p className="mt-6 text-lg text-ivory/80">Pick your interests and pace. We'll group places by day along a sensible route, with food stops and golden-hour windows.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Magnetic><Link to="/plan" className="btn btn-gold">Build my itinerary <Icon name="arrow" className="size-4" /></Link></Magnetic><Link to="/guides" className="btn btn-ghost">Read the guides</Link></div>
          </Reveal>
        </Shell>
      </section>

      {recentNodes.length > 0 && (
        <section className="py-12">
          <Shell>
            <Reveal><SectionHead eyebrow="Pick up where you left off" title="Recently explored" /></Reveal>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{recentNodes.map((n) => <PlaceCard key={n!.id} node={n!} ratio="aspect-[4/3]" />)}</div>
          </Shell>
        </section>
      )}

      <section className="py-16">
        <Shell>
          <Reveal><SectionHead eyebrow="Travel guides" title="Stories before the trip" action={<Link to="/guides" className="btn btn-ghost">All guides</Link>} /></Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {guides.slice(0, 3).map((g, i) => (
              <Reveal key={g.id} delay={i * 100}>
                <Link to="/guides" className="group img-zoom block">
                  <SmartImage src={g.image} alt={g.title} className="aspect-[4/3] rounded-3xl" imgClassName="group-hover:scale-105" />
                  <p className="eyebrow mt-5">{g.tag} · {g.read}</p>
                  <h3 className="mt-2 font-display text-3xl group-hover:text-gold">{g.title}</h3>
                  <p className="mt-2 text-fog">{g.dek}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </Shell>
      </section>
    </>
  )
}
