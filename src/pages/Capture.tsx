import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Breadcrumbs, EmptyState, Icon, Reveal, SmartImage, Shell } from '../components/ui'
import Lightbox from '../components/Lightbox'
import { pathOf, placeList, type PhotoSpot } from '../data/destinations'

const TYPES: (PhotoSpot['type'] | 'All')[] = ['All', 'Sunrise', 'Sunset', 'Architecture', 'Night', 'Portrait', 'Landscape', 'Hidden viewpoint']

export default function Capture() {
  const [type, setType] = useState<(typeof TYPES)[number]>('All')
  const [lb, setLb] = useState<number | null>(null)
  const all = useMemo(() => placeList.flatMap((p) => p.photoSpots.map((s) => ({ ...s, place: p }))), [])
  const shown = all.filter((s) => type === 'All' || s.type === type)
  return (
    <>
      <Shell className="pb-10 pt-36">
        <Breadcrumbs tail="Capture the Moment" />
        <p className="eyebrow mb-4 mt-10">Photography discovery</p>
        <h1 className="font-display text-6xl leading-[0.95] sm:text-8xl">Capture the <em className="text-gold">Moment</em></h1>
        <p className="mt-6 max-w-2xl text-lg text-fog">Famous frames and quiet viewpoints, each with the best time to shoot, lighting advice and any rules we know about.</p>
        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Photography category">{TYPES.map((t) => <button key={t} type="button" className="chip" aria-pressed={type === t} onClick={() => setType(t)}>{t === 'Hidden viewpoint' ? 'Hidden viewpoints' : t}</button>)}</div>
      </Shell>
      <Shell className="pt-8">
        {shown.length === 0 ? <EmptyState title="No spots in this category yet" text="Try another category — we're adding more locations." action={<button className="btn btn-ghost" onClick={() => setType('All')}>Show all</button>} /> : (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
            {shown.map((s, i) => (
              <Reveal key={s.place.id + s.name} delay={(i % 3) * 80}>
                <figure className="overflow-hidden rounded-[1.75rem] border hairline bg-panel/60">
                  <button type="button" onClick={() => setLb(i)} className="group img-zoom relative block w-full" aria-label={`View ${s.name} full screen`}>
                    <SmartImage src={s.image} alt={`${s.name} at ${s.place.name}`} className={i % 3 === 0 ? 'aspect-[4/5]' : i % 3 === 1 ? 'aspect-[1/1]' : 'aspect-[4/3.4]'} />
                    <span className="badge absolute left-4 top-4 bg-night/60 text-gold backdrop-blur">{s.type}</span>
                    <span className="glass absolute right-4 top-4 grid size-9 place-items-center rounded-full opacity-0 transition-opacity group-hover:opacity-100"><Icon name="expand" className="size-4" /></span>
                  </button>
                  <figcaption className="p-5">
                    <h2 className="font-display text-2xl">{s.name}</h2>
                    <Link to={pathOf(s.place)} className="text-sm text-gold hover:underline">{s.place.name}</Link>
                    <dl className="mt-4 space-y-2 text-sm"><div className="flex gap-3"><Icon name="sun" className="mt-0.5 size-4 shrink-0 text-gold" /><div><dt className="sr-only">Best time</dt><dd>{s.bestTime}</dd></div></div><div className="flex gap-3"><Icon name="camera" className="mt-0.5 size-4 shrink-0 text-gold" /><div><dt className="sr-only">Lighting</dt><dd className="text-fog">{s.lighting}</dd></div></div><div className="flex gap-3"><Icon name="alert" className="mt-0.5 size-4 shrink-0 text-fog" /><div><dt className="sr-only">Restrictions</dt><dd className="text-xs text-fog">{s.restrictions}</dd></div></div></dl>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}
        <p className="mt-10 text-xs text-fog">Demo imagery via Unsplash; images are illustrative. “HDR” is never claimed without verification.</p>
      </Shell>
      <Lightbox index={lb} onClose={() => setLb(null)} onIndex={setLb} items={shown.map((s) => ({ src: s.image, alt: `${s.name} — ${s.place.name}`, caption: `${s.type} · ${s.bestTime}`, saveId: s.place.id }))} />
    </>
  )
}
