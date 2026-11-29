import { useEffect, useMemo, useState } from "react"
import { Link, useParams } from "react-router"
import {
  Breadcrumbs,
  EmptyState,
  Icon,
  Reveal,
  SaveButton,
  SectionHead,
  Shell,
  ShareButton,
  SmartImage,
  StatusBadge,
} from "../components/ui"
import { ArchCard, PlaceCard } from "../components/cards"
import MapView from "../components/DeferredMapView"
import PlacePage from "./PlacePage"
import {
  byId,
  childLabel,
  childrenOf,
  guides,
  isPlace,
  levelLabel,
  pathOf,
  placesUnder,
  resolve,
  type Kind,
  type Node,
} from "../data/destinations"
import { useStore } from "../lib/store"

type Sort = "popularity" | "relevance" | "rating" | "name"

export default function DestinationRoute() {
  const { "*": splat } = useParams()
  const node = useMemo(
    () => resolve((splat ?? "").split("/").filter(Boolean)),
    [splat],
  )
  const { pushRecent } = useStore()
  useEffect(() => {
    if (node) pushRecent(node.id)
  }, [node, pushRecent])
  if (!node) {
    return (
      <Shell className="grid min-h-[80vh] place-items-center pt-28">
        <EmptyState
          title="Destination not found"
          text="This path doesn't match anything in our hierarchy yet."
          action={
            <Link to="/explore" className="btn btn-gold">
              Browse all destinations
            </Link>
          }
        />
      </Shell>
    )
  }
  return isPlace(node) ? <PlacePage place={node} /> : <NodePage node={node} />
}

function NodePage({ node }: { node: Node }) {
  const kids = childrenOf(node.id)
  const parent = node.parentId ? byId.get(node.parentId) : null
  const places = placesUnder(node.id)
  const siblings = parent
    ? childrenOf(parent.id).filter((s) => s.id !== node.id)
    : []
  const isCity = node.level === "city"
  const [kind, setKind] = useState<Kind | "All">("All")
  const [sort, setSort] = useState<Sort>("popularity")
  const [sel, setSel] = useState<string | null>(null)
  const [sat, setSat] = useState(false)

  const kinds = useMemo(
    () =>
      [
        "All",
        ...Array.from(new Set(places.map((p) => p.kind))),
      ] as (Kind | "All")[],
    [places],
  )
  const shown = useMemo(() => {
    const l = places.filter((p) => kind === "All" || p.kind === kind)
    return [...l].sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "rating"
          ? (b.rating ?? -1) - (a.rating ?? -1)
          : b[sort] - a[sort],
    )
  }, [places, kind, sort])
  const selected = places.find((p) => p.id === sel)
  const hidden = places.filter((p) => p.hidden)
  const spots = places
    .flatMap((p) => p.photoSpots.map((s) => ({ ...s, place: p })))
    .slice(0, 6)
  const related = guides.filter((g) => g.cityId === node.id)

  return (
    <>
      <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden">
        <SmartImage
          src={node.image}
          alt={`${node.name} cover`}
          className="absolute inset-0 -z-20"
          imgClassName="kenburns"
          eager
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/40 to-night/50" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night/80 to-transparent" />
        <Shell className="pb-14 pt-36">
          <Breadcrumbs node={node} />
          <p className="eyebrow mb-4 mt-8">{levelLabel[node.level]}</p>
          <h1 className="font-display text-[clamp(3.5rem,10vw,9rem)] leading-[0.9]">
            {node.name}
          </h1>
          <p className="mt-6 max-w-2xl text-xl text-ivory/85 sm:text-2xl">
            {node.tagline}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {parent && (
              <Link to={pathOf(parent)} className="btn btn-ghost">
                <Icon name="back" className="size-4" />
                Back to {parent.name}
              </Link>
            )}
            {isCity && (
              <Link to="/plan" className="btn btn-gold">
                Plan {node.name} <Icon name="arrow" className="size-4" />
              </Link>
            )}
            <SaveButton id={node.id} label />
            <ShareButton title={node.name} text={node.tagline} label />
          </div>
        </Shell>
      </section>

      <Shell className="pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <p className="eyebrow mb-4">Overview</p>
            <p className="font-display text-3xl leading-snug sm:text-4xl">
              {node.description}
            </p>
            {node.info?.notes && (
              <ul className="mt-8 space-y-3 text-fog">
                {node.info.notes.map((n) => (
                  <li key={n} className="flex gap-3">
                    <Icon
                      name="sun"
                      className="mt-0.5 size-4 shrink-0 text-gold"
                    />
                    {n}
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
          {node.info && (
            <Reveal delay={120}>
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border hairline bg-ivory/10">
                {([
                  ["Best time to visit", node.info.bestTime],
                  ["Approx. budget", node.info.budget],
                  ["Suggested duration", node.info.duration],
                  ["Language", node.info.language],
                  ["Currency", node.info.currency],
                ] as const).map(([k, v]) => (
                  <div key={k} className="bg-ink p-5 first:col-span-2">
                    <dt className="eyebrow mb-2 !text-[0.62rem]">{k}</dt>
                    <dd className="text-ivory/90">{v}</dd>
                  </div>
                ))}
                <div className="col-span-2 flex items-center justify-between bg-ink p-5">
                  <span className="text-sm text-fog">Weather summary</span>
                  <StatusBadge status="missing" />
                </div>
              </dl>
              <p className="mt-3 text-xs text-fog">
                Figures marked as editorial estimates; not live or official
                data.
              </p>
            </Reveal>
          )}
        </div>

        {node.highlights && (
          <div className="mt-20 grid gap-px overflow-hidden rounded-3xl border hairline bg-ivory/10 md:grid-cols-3">
            {node.highlights.map((h, i) => (
              <Reveal key={h.title} delay={i * 80}>
                <div className="h-full bg-ink p-8">
                  <p className="font-mono text-xs text-gold">0{i + 1}</p>
                  <h3 className="mt-6 font-display text-3xl">{h.title}</h3>
                  <p className="mt-3 text-fog">{h.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </Shell>

      <Shell className="pt-28">
        <Reveal>
          <SectionHead
            eyebrow={childLabel[node.level]}
            title={
              isCity ? (
                <>
                  Popular <em className="text-gold">attractions</em>
                </>
              ) : (
                <>
                  Choose your <em className="text-gold">next level</em>
                </>
              )
            }
            intro={
              isCity
                ? undefined
                : `Every ${levelLabel[node.level].toLowerCase()} page is generated from the same data-driven template.`
            }
          />
        </Reveal>
        {kids.length === 0 && places.length === 0 && (
          <EmptyState
            title="Still being charted"
            text={`We haven't curated places in ${node.name} yet. This is a demo of how an empty destination appears.`}
            action={
              <Link to="/explore" className="btn btn-ghost">
                Browse curated destinations
              </Link>
            }
          />
        )}
        {!isCity && kids.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {kids.map((k, i) => (
              <Reveal key={k.id} delay={i * 90}>
                <ArchCard node={k} index={i} />
              </Reveal>
            ))}
          </div>
        )}
        {isCity && (
          <>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Filter by destination type"
              >
                {kinds.map((k) => (
                  <button
                    key={k}
                    type="button"
                    className="chip"
                    aria-pressed={kind === k}
                    onClick={() => setKind(k)}
                  >
                    {k === "All" ? "All types" : k}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-3 text-sm text-fog">
                Sort by
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="input !w-auto !rounded-full !py-2 !pr-8"
                >
                  <option value="popularity" className="bg-ink">
                    Popularity
                  </option>
                  <option value="relevance" className="bg-ink">
                    Travel relevance
                  </option>
                  <option value="rating" className="bg-ink">
                    Rating
                  </option>
                  <option value="name" className="bg-ink">
                    Name A–Z
                  </option>
                </select>
              </label>
            </div>
            {sort === "rating" && (
              <p className="mb-6 text-sm text-fog">
                Ratings arrive with user reviews. Unrated places are listed
                last.
              </p>
            )}
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {shown.map((p, i) => (
                <Reveal
                  key={p.id}
                  delay={(i % 4) * 80}
                  className={
                    i % 4 === 1 || i % 4 === 3 ? "lg:translate-y-10" : ""
                  }
                >
                  <PlaceCard
                    node={p}
                    ratio={i % 3 === 0 ? "aspect-[3/4.2]" : "aspect-[3/3.6]"}
                  />
                </Reveal>
              ))}
            </div>
            {shown.length === 0 && (
              <EmptyState
                title="No matches"
                text="Try a different destination type."
                action={
                  <button
                    className="btn btn-ghost"
                    onClick={() => setKind("All")}
                  >
                    Reset filters
                  </button>
                }
              />
            )}
          </>
        )}
      </Shell>

      {isCity && (
        <>
          <Shell className="pt-40">
            <Reveal>
              <SectionHead
                eyebrow="Interactive map"
                title={
                  <>
                    Every place,{" "}
                    <em className="text-gold">where it really is</em>
                  </>
                }
                intro="Coordinates are approximate demo values — verify before navigating."
              />
            </Reveal>
            <div className="relative h-[620px] overflow-hidden rounded-[2rem] border hairline">
              <MapView
                places={places}
                selectedId={sel}
                onSelect={setSel}
                satellite={sat}
              />
              <button
                type="button"
                onClick={() => setSat(!sat)}
                aria-pressed={sat}
                className="glass absolute right-4 top-4 z-[500] flex items-center gap-2 rounded-full px-4 py-2.5 text-sm"
              >
                <Icon name="layers" className="size-4" />
                {sat ? "Satellite" : "Map"}
              </button>
              {selected && (
                <div className="glass fade-in absolute inset-x-4 bottom-4 z-[500] flex gap-4 rounded-3xl p-3 sm:inset-x-auto sm:left-4 sm:w-[380px]">
                  <SmartImage
                    src={selected.image}
                    alt=""
                    className="size-24 shrink-0 rounded-2xl"
                  />
                  <div className="min-w-0 flex-1 py-1">
                    <p className="eyebrow !text-[0.6rem]">{selected.kind}</p>
                    <p className="truncate font-display text-2xl">
                      {selected.name}
                    </p>
                    <Link
                      to={pathOf(selected)}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-gold"
                    >
                      View details <Icon name="arrow" className="size-3.5" />
                    </Link>
                  </div>
                  <button
                    type="button"
                    aria-label="Close preview"
                    onClick={() => setSel(null)}
                    className="self-start p-1 text-fog hover:text-ivory"
                  >
                    <Icon name="close" className="size-4" />
                  </button>
                </div>
              )}
            </div>
          </Shell>

          {spots.length > 0 && (
            <Shell className="pt-32">
              <Reveal>
                <SectionHead
                  eyebrow="Best photography spots"
                  title={
                    <>
                      Frame it <em className="text-gold">like this</em>
                    </>
                  }
                  action={
                    <Link to="/capture" className="btn btn-ghost">
                      Capture the Moment
                    </Link>
                  }
                />
              </Reveal>
              <div className="flex snap-x gap-5 overflow-x-auto pb-4">
                {spots.map((s, i) => (
                  <Link
                    key={s.name + i}
                    to={pathOf(s.place)}
                    className="group img-zoom relative w-[280px] shrink-0 snap-start overflow-hidden rounded-[1.75rem] border hairline sm:w-[340px]"
                  >
                    <SmartImage
                      src={s.image}
                      alt={s.name}
                      className="aspect-[4/5]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-night via-transparent to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <p className="eyebrow !text-[0.6rem]">
                        {s.type} · {s.bestTime}
                      </p>
                      <p className="mt-2 font-display text-2xl">{s.name}</p>
                      <p className="text-sm text-fog">{s.place.name}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </Shell>
          )}

          {hidden.length > 0 && (
            <Shell className="pt-32">
              <Reveal>
                <SectionHead
                  eyebrow="Hidden gems"
                  title={
                    <>
                      Quieter, <em className="text-gold">and worth it</em>
                    </>
                  }
                />
              </Reveal>
              <div className="grid gap-6 md:grid-cols-2">
                {hidden.map((p) => (
                  <PlaceCard key={p.id} node={p} ratio="aspect-[16/10]" />
                ))}
              </div>
            </Shell>
          )}

          <Shell className="grid gap-16 pt-32 lg:grid-cols-2">
            {node.food && (
              <Reveal>
                <p className="eyebrow mb-4">Local food</p>
                <h3 className="font-display text-4xl sm:text-5xl">
                  At the table
                </h3>
                <ul className="mt-8 divide-y hairline border-y hairline">
                  {node.food.map((f) => (
                    <li key={f.name} className="py-5">
                      <p className="font-display text-2xl">{f.name}</p>
                      <p className="mt-1 text-fog">{f.note}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {node.culture && (
              <Reveal delay={120}>
                <p className="eyebrow mb-4">Cultural experiences</p>
                <h3 className="font-display text-4xl sm:text-5xl">
                  Made by hand
                </h3>
                <ul className="mt-8 divide-y hairline border-y hairline">
                  {node.culture.map((f) => (
                    <li key={f.name} className="py-5">
                      <p className="font-display text-2xl">{f.name}</p>
                      <p className="mt-1 text-fog">{f.note}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </Shell>
        </>
      )}

      {related.length > 0 && (
        <Shell className="pt-32">
          <Reveal>
            <SectionHead eyebrow="Related travel guides" title="Keep reading" />
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {related.slice(0, 3).map((g) => (
              <Link key={g.id} to="/guides" className="group img-zoom block">
                <SmartImage
                  src={g.image}
                  alt={g.title}
                  className="aspect-[4/3] rounded-3xl"
                />
                <p className="eyebrow mt-4">
                  {g.tag} · {g.read}
                </p>
                <h3 className="mt-1 font-display text-3xl group-hover:text-gold">
                  {g.title}
                </h3>
              </Link>
            ))}
          </div>
        </Shell>
      )}

      {siblings.length > 0 && (
        <Shell className="pt-32">
          <Reveal>
            <SectionHead
              eyebrow={`Nearby ${childLabel[parent!.level].toLowerCase()}`}
              title={`More in ${parent!.name}`}
            />
          </Reveal>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {siblings.slice(0, 4).map((s, i) => (
              <ArchCard key={s.id} node={s} index={i} />
            ))}
          </div>
        </Shell>
      )}
    </>
  )
}
