import { useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router"
import {
  Icon,
  SmartImage,
  Shell,
  Breadcrumbs,
  SaveButton,
} from "../components/ui"
import MapView from "../components/DeferredMapView"
import GlobeExplorer from "../components/GlobeExplorer"
import { km, pathOf, placeList, type Kind } from "../data/destinations"
import { useStore } from "../lib/store"

const KINDS: (Kind | "All")[] = [
  "All",
  "Fort",
  "Palace",
  "Museum",
  "Monument",
  "Water",
  "Observatory",
]

export default function MapPage() {
  const [sp, setSp] = useSearchParams()
  const view = sp.get("view") === "globe" ? "globe" : "map"
  const [kind, setKind] = useState<Kind | "All">("All")
  const [list, setList] = useState(false)
  const [sat, setSat] = useState(false)
  const [sel, setSel] = useState<string | null>(null)
  const [pos, setPos] = useState<[number, number] | null>(null)
  const { toast } = useStore()
  const places = useMemo(
    () => placeList.filter((p) => kind === "All" || p.kind === kind),
    [kind],
  )
  const selected = placeList.find((p) => p.id === sel)

  const locate = () => {
    if (!navigator.geolocation)
      return toast("Location is not supported on this device")
    navigator.geolocation.getCurrentPosition(
      (g) => {
        setPos([g.coords.latitude, g.coords.longitude])
        toast("Showing your location")
      },
      () => toast("Location permission was not granted"),
      { timeout: 8000 },
    )
  }

  const Tab = ({
    id,
    label,
    icon,
  }: {
    id: string
    label: string
    icon: string
  }) => (
    <button
      type="button"
      aria-pressed={view === id}
      onClick={() => setSp(id === "globe" ? { view: "globe" } : {})}
      className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${
        view === id ? "bg-gold text-night" : "text-ivory/80 hover:text-gold"
      }`}
    >
      <Icon name={icon} className="size-4" />
      {label}
    </button>
  )

  return (
    <>
      <Shell className="pb-6 pt-28 sm:pt-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Breadcrumbs tail="Interactive map" />
            <h1 className="mt-6 font-display text-5xl sm:text-7xl">
              The <em className="text-gold">world map</em>
            </h1>
          </div>
          <div
            className="glass flex rounded-full p-1"
            role="group"
            aria-label="View"
          >
            <Tab id="globe" label="3D Globe" icon="globe" />
            <Tab id="map" label="Street map" icon="map" />
          </div>
        </div>
      </Shell>

      {view === "globe" ? (
        <Shell className="py-8">
          <GlobeExplorer tall />
        </Shell>
      ) : (
        <Shell>
          <div className="relative h-[72svh] min-h-[520px] overflow-hidden rounded-[2rem] border hairline">
            <MapView
              places={places}
              selectedId={sel}
              onSelect={setSel}
              satellite={sat}
              userPos={pos}
            />
            <div className="absolute inset-x-3 top-3 z-[500] flex flex-wrap items-center gap-2">
              <div
                className="glass flex max-w-full gap-1 overflow-x-auto rounded-full p-1"
                role="group"
                aria-label="Filter by category"
              >
                {KINDS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={kind === k}
                    onClick={() => {
                      setKind(k)
                      setSel(null)
                    }}
                    className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                      kind === k
                        ? "bg-gold text-night"
                        : "text-ivory/80 hover:text-gold"
                    }`}
                  >
                    {k === "Water"
                      ? "Water & stepwells"
                      : k === "All"
                        ? "All places"
                        : k + "s"}
                  </button>
                ))}
              </div>
              <div className="ml-auto flex gap-2">
                <button
                  type="button"
                  onClick={() => setSat(!sat)}
                  aria-pressed={sat}
                  className="glass flex h-10 items-center gap-2 rounded-full px-4 text-xs"
                >
                  <Icon name="layers" className="size-4" />
                  {sat ? "Satellite" : "Map"}
                </button>
                <button
                  type="button"
                  onClick={locate}
                  aria-label="Show my location"
                  className="glass grid size-10 place-items-center rounded-full hover:text-gold"
                >
                  <Icon name="locate" className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setList(!list)}
                  aria-pressed={list}
                  className="glass flex h-10 items-center gap-2 rounded-full px-4 text-xs"
                >
                  <Icon name={list ? "map" : "list"} className="size-4" />
                  {list ? "Hide list" : "List"}
                </button>
              </div>
            </div>

            {list && (
              <div className="glass fade-in absolute bottom-3 left-3 top-[68px] z-[500] hidden w-[340px] flex-col overflow-y-auto rounded-3xl p-2 sm:flex">
                {places.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSel(p.id)}
                    className={`flex items-center gap-3 rounded-2xl p-2.5 text-left transition-colors ${
                      sel === p.id ? "bg-ivory/10" : "hover:bg-ivory/5"
                    }`}
                  >
                    <SmartImage
                      src={p.image}
                      alt=""
                      className="size-14 shrink-0 rounded-xl"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-display text-xl">
                        {p.name}
                      </span>
                      <span className="block font-mono text-[0.62rem] uppercase tracking-widest text-fog">
                        {p.kind}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {selected && (
              <div
                className="glass sheet-up absolute inset-x-0 bottom-0 z-[500] rounded-t-[2rem] p-4 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[400px] sm:rounded-3xl"
                role="dialog"
                aria-label={`${selected.name} preview`}
              >
                <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-ivory/30 sm:hidden" />
                <div className="flex gap-4">
                  <SmartImage
                    src={selected.image}
                    alt={selected.name}
                    className="size-28 shrink-0 rounded-2xl"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow !text-[0.6rem]">
                      {selected.kind}
                      {pos
                        ? ` · ${km(pos, selected.coords).toFixed(1)} km away`
                        : ""}
                    </p>
                    <h3 className="mt-1 font-display text-3xl leading-none">
                      {selected.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-fog">
                      {selected.tagline}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close preview"
                    onClick={() => setSel(null)}
                    className="self-start text-fog hover:text-ivory"
                  >
                    <Icon name="close" className="size-4" />
                  </button>
                </div>
                <div className="mt-4 flex gap-2">
                  <Link
                    to={pathOf(selected)}
                    className="btn btn-gold flex-1 !py-3"
                  >
                    View details
                  </Link>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${selected.coords[0]},${selected.coords[1]}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Directions"
                    className="btn btn-ghost !px-4 !py-3"
                  >
                    <Icon name="route" className="size-4" />
                  </a>
                  <SaveButton id={selected.id} />
                </div>
              </div>
            )}
          </div>
          <p className="mt-4 text-xs text-fog">
            Pin positions are approximate demo coordinates over
            OpenStreetMap/CARTO tiles. Your location is only used if you grant
            permission and never leaves your device.
          </p>
        </Shell>
      )}
    </>
  )
}
