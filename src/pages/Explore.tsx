import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Breadcrumbs, EmptyState, Icon, Reveal, SectionHead, Shell } from '../components/ui'
import { ArchCard, PlaceCard } from '../components/cards'
import { byId, countries, interests, placeList } from '../data/destinations'
import { useStore } from '../lib/store'

export default function Explore() {
  const { recents } = useStore()
  const [q, setQ] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [sort, setSort] = useState<'popularity' | 'name'>('popularity')
  const list = useMemo(() => countries.filter((c) => (!tag || c.tags.includes(tag)) && (!q || (c.name + c.tagline + c.tags.join(' ')).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : b.popularity - a.popularity), [q, tag, sort])
  const recent = recents.map((r) => byId.get(r)).filter(Boolean).slice(0, 4)
  return (
    <>
      <Shell className="pb-10 pt-36">
        <Breadcrumbs />
        <p className="eyebrow mb-4 mt-10">Level 1 · Countries</p>
        <h1 className="font-display text-6xl leading-[0.95] sm:text-8xl">Explore <em className="text-gold">destinations</em></h1>
        <p className="mt-6 max-w-2xl text-lg text-fog">Country → region → city → place. Begin anywhere; every page is built from the same reusable template.</p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <div className="relative min-w-[260px] flex-1 sm:max-w-md"><Icon name="search" className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-fog" /><input className="input !pl-11" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter countries…" aria-label="Filter countries" /></div>
          <select aria-label="Sort" className="input !w-auto" value={sort} onChange={(e) => setSort(e.target.value as 'popularity' | 'name')}><option value="popularity" className="bg-ink">Popularity</option><option value="name" className="bg-ink">Name A–Z</option></select>
        </div>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by experience type">
          {interests.map((i) => <button key={i.id} type="button" className="chip" aria-pressed={tag === i.id} onClick={() => setTag(tag === i.id ? null : i.id)}>{i.label}</button>)}
        </div>
      </Shell>
      <Shell className="pt-10">
        {list.length === 0 ? <EmptyState title="No countries match" text="Clear a filter or try a different search." action={<button className="btn btn-ghost" onClick={() => { setQ(''); setTag(null) }}>Reset</button>} /> : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-5">{list.map((c, i) => <Reveal key={c.id} delay={i * 80}><ArchCard node={c} index={i} /></Reveal>)}</div>
        )}
      </Shell>
      <Shell className="pt-32">
        <Reveal><SectionHead eyebrow="Recently explored" title="Your trail" /></Reveal>
        {recent.length ? <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{recent.map((n) => <PlaceCard key={n!.id} node={n!} ratio="aspect-[4/3]" />)}</div> : <EmptyState title="Nothing explored yet" text="Places you open will appear here so you can pick up where you left off." />}
      </Shell>
      <Shell className="pt-32">
        <Reveal><SectionHead eyebrow="Featured destinations" title="Most-visited right now" action={<Link to="/d/india/rajasthan/jaipur" className="btn btn-ghost">Jaipur <Icon name="arrow" className="size-4" /></Link>} /></Reveal>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{[...placeList].sort((a, b) => b.popularity - a.popularity).slice(0, 4).map((p) => <PlaceCard key={p.id} node={p} />)}</div>
      </Shell>
    </>
  )
}
