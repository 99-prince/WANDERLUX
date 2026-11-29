import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { Link } from "react-router"
import {
  Breadcrumbs,
  Icon,
  Reveal,
  SaveButton,
  SectionHead,
  Shell,
  ShareButton,
  Skeleton,
  SmartImage,
  StatusBadge,
  reducedMotion,
} from "../components/ui"
import { PlaceCard } from "../components/cards"
import Lightbox from "../components/Lightbox"
import MapView from "../components/DeferredMapView"
import {
  byId,
  img,
  km,
  pathOf,
  type Fact,
  type Place,
} from "../data/destinations"
import { useStore } from "../lib/store"

function PlaceSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading destination">
      <Skeleton className="!rounded-none h-[80svh] w-full" />
      <Shell className="grid gap-8 pt-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-64 w-full" />
        </div>
        <Skeleton className="h-96" />
      </Shell>
    </div>
  )
}

function FactRow({
  icon,
  label,
  fact,
  fallback,
}: {
  icon: string
  label: string
  fact: Fact
  fallback?: string
}) {
  return (
    <div className="flex items-start gap-4 border-b hairline py-4 last:border-0">
      <Icon name={icon} className="mt-1 size-5 shrink-0 text-gold" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-fog">{label}</p>
        <p className={fact.value ? "mt-0.5" : "mt-0.5 text-fog/70"}>
          {fact.value ?? fallback ?? "Not yet verified"}
        </p>
      </div>
      <StatusBadge status={fact.status} />
    </div>
  )
}

export default function PlacePage({ place: p }: { place: Place }) {
  const { toast } = useStore()
  const [loading, setLoading] = useState(true)
  const [lb, setLb] = useState<number | null>(null)
  const [tips, setTips] = useState<string[]>([])
  const [tip, setTip] = useState("")
  const cover = useRef<HTMLDivElement>(null)
  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), 450)
    return () => clearTimeout(t)
  }, [p.id])
  useEffect(() => {
    if (reducedMotion()) return
    const f = () => {
      if (cover.current)
        cover.current.style.transform = `translate3d(0, ${Math.min(window.scrollY, 900) * 0.3}px, 0)`
    }
    window.addEventListener("scroll", f, { passive: true })
    return () => window.removeEventListener("scroll", f)
  }, [])

  const city = byId.get(p.parentId!)!
  const nearby = useMemo(
    () =>
      p.nearby
        .map((id) => byId.get(id) as Place)
        .filter(Boolean)
        .map((n) => ({ n, d: km(p.coords, n.coords) }))
        .sort((a, b) => a.d - b.d),
    [p],
  )
  const items = p.gallery.map((g, i) => ({
    src: img(g, 1200),
    alt: `${p.name} — photo ${i + 1}`,
    caption: "Demo imagery via Unsplash",
    saveId: p.id,
  }))
  const accent = { "--accent-c": p.accent } as CSSProperties
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${p.coords[0]},${p.coords[1]}`

  if (loading) return <PlaceSkeleton />

  return (
    <div style={accent}>
      <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden">
        <div ref={cover} className="absolute -top-8 inset-x-0 bottom-0 -z-20">
          <SmartImage
            src={p.image}
            alt={`${p.name}, Jaipur`}
            className="size-full"
            imgClassName="kenburns"
            eager
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/30 to-night/60" />
        <div
          className="absolute inset-0 -z-10"
          style={{
            background: `radial-gradient(50% 60% at 80% 30%, ${p.accent}44, transparent 70%)`,
          }}
        />
        <Shell className="pb-14 pt-36">
          <Breadcrumbs node={p} />
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="badge" style={{ color: p.accent }}>
              {p.kind}
            </span>
            <span className="font-mono text-xs uppercase tracking-widest text-ivory/70">
              Built {p.built}
            </span>
            {p.hidden && <span className="badge text-ivory">Hidden gem</span>}
          </div>
          <h1 className="mt-5 font-display text-[clamp(3.4rem,10vw,9.5rem)] leading-[0.9]">
            {p.name}
          </h1>
          <p className="mt-6 max-w-2xl text-xl text-ivory/85 sm:text-2xl">
            {p.tagline}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <SaveButton id={p.id} label />
            <ShareButton title={p.name} text={p.tagline} label />
            <a
              href={directions}
              target="_blank"
              rel="noreferrer"
              className="btn btn-gold"
            >
              <Icon name="route" className="size-4" />
              Get directions
            </a>
            <Link to={pathOf(city)} className="btn btn-ghost">
              <Icon name="back" className="size-4" />
              Back to {city.name}
            </Link>
          </div>
        </Shell>
      </section>

      <div className="border-y hairline bg-ink/80">
        <Shell className="grid grid-cols-2 gap-px py-0 md:grid-cols-4 [&>div]:py-6">
          {([
            ["Best time of day", p.bestTimeOfDay],
            ["Best season", p.bestSeason],
            ["Visit duration", p.duration],
            ["Zone", p.zone],
          ] as const).map(([k, v]) => (
            <div key={k} className="pr-4">
              <p className="eyebrow !text-[0.6rem] !tracking-[0.18em]">{k}</p>
              <p className="mt-2 text-sm text-ivory/90 sm:text-base">{v}</p>
            </div>
          ))}
        </Shell>
      </div>

      <Shell className="grid gap-16 pt-20 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-24">
          <Reveal>
            <p className="eyebrow mb-4" style={{ color: p.accent }}>
              Overview
            </p>
            <p className="font-display text-3xl leading-snug sm:text-[2.6rem]">
              {p.description}
            </p>
            <div className="mt-10 grid gap-10 sm:grid-cols-2">
              <div>
                <h3 className="eyebrow mb-3">Historical background</h3>
                <p className="leading-relaxed text-ivory/80">{p.history}</p>
              </div>
              <div>
                <h3 className="eyebrow mb-3">Why it's worth visiting</h3>
                <p className="leading-relaxed text-ivory/80">{p.whyVisit}</p>
              </div>
            </div>
          </Reveal>

          <section aria-label="Photo gallery">
            <div className="grid grid-cols-6 gap-3 sm:gap-4">
              {p.gallery.map((g, i) => (
                <Reveal
                  key={g}
                  delay={i * 90}
                  className={
                    i === 0
                      ? "col-span-6"
                      : "col-span-3 " + (i % 2 ? "translate-y-6" : "")
                  }
                >
                  <button
                    type="button"
                    onClick={() => setLb(i)}
                    className="group img-zoom relative block w-full overflow-hidden rounded-[1.75rem] border hairline text-left"
                    aria-label={`Open photo ${i + 1} full screen`}
                  >
                    <SmartImage
                      src={img(g, 1400)}
                      alt={`${p.name} photo ${i + 1}`}
                      className={i === 0 ? "aspect-[16/9]" : "aspect-[4/5]"}
                    />
                    <span className="glass absolute bottom-3 right-3 grid size-9 place-items-center rounded-full opacity-0 transition-opacity group-hover:opacity-100">
                      <Icon name="expand" className="size-4" />
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
            <p className="mt-10 text-xs text-fog">
              Demo imagery via Unsplash; may not depict this exact location.
              Final product requires verified, attributed photography.
            </p>
          </section>

          <Reveal>
            <SectionHead
              eyebrow="Photography"
              title={
                <>
                  Where to <em style={{ color: p.accent }}>stand</em>
                </>
              }
            />
            <div className="space-y-5">
              {p.photoSpots.map((s) => (
                <article
                  key={s.name}
                  className="grid gap-5 overflow-hidden rounded-[1.75rem] border hairline bg-panel/60 sm:grid-cols-[220px_1fr]"
                >
                  <SmartImage
                    src={s.image}
                    alt={s.name}
                    className="aspect-[4/3] sm:aspect-auto sm:h-full"
                  />
                  <div className="p-5 sm:py-6 sm:pl-0 sm:pr-8">
                    <span className="badge" style={{ color: p.accent }}>
                      {s.type}
                    </span>
                    <h3 className="mt-3 font-display text-3xl">{s.name}</h3>
                    <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-fog">Best time</dt>
                        <dd>{s.bestTime}</dd>
                      </div>
                      <div>
                        <dt className="text-fog">Lighting</dt>
                        <dd>{s.lighting}</dd>
                      </div>
                    </dl>
                    <p className="mt-3 flex gap-2 text-sm text-fog">
                      <Icon name="alert" className="mt-0.5 size-4 shrink-0" />
                      {s.restrictions}
                    </p>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border hairline p-5">
                <p className="eyebrow !text-[0.62rem]">Golden hour</p>
                <p className="mt-2 text-sm text-fog">
                  Sunrise and sunset times shift through the year — check a
                  local almanac for the day you visit.
                </p>
              </div>
              <div className="rounded-2xl border hairline p-5">
                <div className="flex items-center justify-between">
                  <p className="eyebrow !text-[0.62rem]">Drone rules</p>
                  <StatusBadge status="missing" />
                </div>
                <p className="mt-2 text-sm text-fog">
                  Drone use at heritage sites is typically restricted in India.
                  Confirm current rules before flying.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <SectionHead
              eyebrow="Know before you go"
              title="Safety & etiquette"
            />
            <ul className="space-y-4">
              {p.safety.map((s) => (
                <li
                  key={s}
                  className="flex gap-4 rounded-2xl border hairline p-5"
                >
                  <Icon name="alert" className="size-5 shrink-0 text-gold" />
                  {s}
                </li>
              ))}
              <li className="flex gap-4 rounded-2xl border hairline p-5">
                <Icon name="alert" className="size-5 shrink-0 text-gold" />
                Dress modestly and remove shoes where asked.
              </li>
            </ul>
          </Reveal>

          <Reveal>
            <SectionHead eyebrow="Reviews & tips" title="From travellers" />
            {tips.length === 0 ? (
              <p className="rounded-2xl border border-dashed hairline p-6 text-fog">
                No reviews yet. Ratings are not shown until real traveller
                reviews exist.
              </p>
            ) : (
              <ul className="space-y-3">
                {tips.map((t, i) => (
                  <li key={i} className="rounded-2xl bg-panel p-5">
                    {t}
                    <p className="mt-2 font-mono text-[0.65rem] uppercase tracking-widest text-fog">
                      You · just now · local preview
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <form
              className="mt-5 flex gap-3"
              onSubmit={(e) => {
                e.preventDefault()
                if (tip.trim()) {
                  setTips([tip.trim(), ...tips])
                  setTip("")
                  toast("Tip added (local preview only)")
                }
              }}
            >
              <input
                className="input"
                value={tip}
                onChange={(e) => setTip(e.target.value)}
                placeholder="Share a tip for other travellers…"
                aria-label="Share a tip"
              />
              <button className="btn btn-gold" type="submit">
                Post
              </button>
            </form>
          </Reveal>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[2rem] border hairline bg-panel/70 p-6">
            <p className="eyebrow mb-2">Visitor information</p>
            <FactRow icon="clock" label="Opening hours" fact={p.hours} />
            <FactRow
              icon="ticket"
              label="Entry fees & booking"
              fact={p.ticket}
            />
            <FactRow icon="pin" label="Address" fact={p.address} />
            <FactRow
              icon="camera"
              label="Photography rules"
              fact={p.restrictions}
            />
            <FactRow
              icon="compass"
              label="Accessibility"
              fact={p.accessibility}
            />
            <FactRow
              icon="list"
              label="Facilities (parking, washrooms)"
              fact={p.facilities}
            />
            <p className="mt-4 text-xs leading-relaxed text-fog">
              We never publish unverified hours or prices. Confirm with the
              official site or on-site signage. Last checked {p.lastUpdated}.
            </p>
          </div>

          <div className="overflow-hidden rounded-[2rem] border hairline">
            <div className="h-72">
              <MapView
                places={[p, ...nearby.map((x) => x.n)]}
                selectedId={p.id}
                interactive={false}
              />
            </div>
            <div className="space-y-3 bg-panel/70 p-5">
              <p className="font-mono text-xs text-fog">
                {p.coords[0].toFixed(4)}° N, {p.coords[1].toFixed(4)}° E{" "}
                <span className="ml-2 badge text-gold">
                  Approx · unverified
                </span>
              </p>
              <a
                href={directions}
                target="_blank"
                rel="noreferrer"
                className="btn btn-gold w-full"
              >
                Directions in Google Maps{" "}
                <Icon name="external" className="size-4" />
              </a>
              <p className="text-xs text-fog">
                Transport options (auto, taxi, bus, parking) pending
                verification.
              </p>
            </div>
          </div>

          <div className="rounded-[2rem] border hairline p-6">
            <p className="eyebrow mb-3">Verified sources</p>
            {p.sources.length ? (
              <ul className="space-y-2">
                {p.sources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 text-sm text-gold hover:underline"
                    >
                      {s.label}
                      <Icon name="external" className="size-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-fog">
                No primary source linked yet for this place. Facts above are
                editorial summaries.
              </p>
            )}
          </div>
        </aside>
      </Shell>

      <Shell className="pt-32">
        <Reveal>
          <SectionHead
            eyebrow="Nearby attractions"
            title={
              <>
                Within <em className="text-gold">reach</em>
              </>
            }
            intro="Distances are straight-line from this place, not road distance."
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {nearby.map(({ n, d }) => (
            <div key={n.id} className="relative">
              <PlaceCard node={n} ratio="aspect-[4/3]" />
              <span className="glass pointer-events-none absolute bottom-[4.7rem] right-4 hidden rounded-full px-3 py-1 font-mono text-[0.62rem] sm:block">
                {d.toFixed(1)} km
              </span>
            </div>
          ))}
        </div>
        <p className="mt-8 text-fog">
          Suggested route:{" "}
          <span className="text-ivory">
            {[p, ...nearby.map((x) => x.n)].map((x) => x.name).join(" → ")}
          </span>{" "}
          ·{" "}
          <Link to="/plan" className="text-gold hover:underline">
            Build a full itinerary
          </Link>
        </p>
      </Shell>

      <Lightbox
        items={items}
        index={lb}
        onClose={() => setLb(null)}
        onIndex={setLb}
      />
    </div>
  )
}
