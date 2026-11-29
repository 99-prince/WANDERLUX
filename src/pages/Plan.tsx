import { useMemo, useState } from "react"
import { Link } from "react-router"
import {
  Breadcrumbs,
  EmptyState,
  Icon,
  Shell,
  SmartImage,
  share,
} from "../components/ui"
import MapView from "../components/DeferredMapView"
import {
  byId,
  interests,
  km,
  pathOf,
  placesUnder,
  type Interest,
  type Place,
  nodes,
} from "../data/destinations"
import { useStore } from "../lib/store"

const PACE = { relaxed: 2, balanced: 3, packed: 4 } as const
type Pace = keyof typeof PACE

export default function Plan() {
  const { saveItinerary, toast } = useStore()
  const cities = nodes.filter((n) => n.level === "city")
  const [cityId, setCityId] = useState("jaipur")
  const [days, setDays] = useState(2)
  const [budget, setBudget] = useState(6000)
  const [picked, setPicked] = useState<Interest[]>(["history", "photography"])
  const [pace, setPace] = useState<Pace>("balanced")
  const [start, setStart] = useState("")
  const [plan, setPlan] = useState<Place[][] | null>(null)
  const [dayView, setDayView] = useState<number | "all">("all")
  const [busy, setBusy] = useState(false)

  const city = byId.get(cityId)!
  const pool = placesUnder(cityId)

  const generate = () => {
    setBusy(true)
    window.setTimeout(() => {
      const n = Math.min(pool.length, days * PACE[pace])
      const scored = [...pool]
        .sort((a, b) => score(b) - score(a))
        .slice(0, n)
        .sort((a, b) => a.order - b.order)
      const out: Place[][] = []
      let i = 0
      for (let d = 0; d < days && i < scored.length; d++) {
        const size =
          Math.floor(scored.length / days) + (d < scored.length % days ? 1 : 0)
        if (size) out.push(scored.slice(i, i + size))
        i += size
      }
      setPlan(out)
      setDayView("all")
      setBusy(false)
    }, 700)
    function score(p: Place) {
      return (
        p.interests.filter((x) => picked.includes(x)).length * 3 +
        p.popularity / 25
      )
    }
  }

  const route = useMemo(
    () => (plan ? (dayView === "all" ? plan.flat() : plan[dayView]) : []),
    [plan, dayView],
  )
  const lowBudget = budget < 3000

  return (
    <>
      <Shell className="pb-10 pt-36">
        <Breadcrumbs tail="Plan my journey" />
        <p className="eyebrow mb-4 mt-10">Trip planner</p>
        <h1 className="font-display text-6xl leading-[0.95] sm:text-8xl">
          Plan my <em className="text-gold">journey</em>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-fog">
          Tell us what you love. We'll group places by day along a sensible
          north-to-south route.
        </p>
      </Shell>

      <Shell className="grid gap-10 pt-6 lg:grid-cols-[400px_1fr]">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            generate()
          }}
          className="space-y-7 rounded-[2rem] border hairline bg-panel/60 p-6 lg:sticky lg:top-24 lg:self-start"
        >
          <label className="block">
            <span className="eyebrow mb-2 block">Destination</span>
            <select
              className="input"
              value={cityId}
              onChange={(e) => {
                setCityId(e.target.value)
                setPlan(null)
              }}
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id} className="bg-ink">
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="eyebrow mb-2 block">Start date</span>
              <input
                type="date"
                className="input"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="eyebrow mb-2 block">Duration</span>
              <div className="input flex items-center justify-between !py-2">
                <button
                  type="button"
                  aria-label="Fewer days"
                  onClick={() => setDays(Math.max(1, days - 1))}
                  className="grid size-8 place-items-center rounded-full border hairline hover:text-gold"
                >
                  −
                </button>
                <span>
                  {days} {days > 1 ? "days" : "day"}
                </span>
                <button
                  type="button"
                  aria-label="More days"
                  onClick={() => setDays(Math.min(5, days + 1))}
                  className="grid size-8 place-items-center rounded-full border hairline hover:text-gold"
                >
                  +
                </button>
              </div>
            </label>
          </div>
          <label className="block">
            <span className="eyebrow mb-3 flex justify-between">
              <span>Budget per day</span>
              <span className="text-ivory">
                ₹{budget.toLocaleString("en-IN")}
              </span>
            </span>
            <input
              type="range"
              min={1500}
              max={20000}
              step={500}
              value={budget}
              onChange={(e) => setBudget(+e.target.value)}
              className="w-full accent-[#d6ba86]"
            />
            <span className="mt-2 block text-xs text-fog">
              {lowBudget
                ? "This is tight for most itineraries. Public transport and street food will matter."
                : "Approximate and for planning only — fees are not verified."}
            </span>
          </label>
          <fieldset>
            <legend className="eyebrow mb-3">Interests</legend>
            <div className="flex flex-wrap gap-2">
              {interests.map((i) => (
                <button
                  key={i.id}
                  type="button"
                  className="chip"
                  aria-pressed={picked.includes(i.id)}
                  onClick={() =>
                    setPicked(
                      picked.includes(i.id)
                        ? picked.filter((x) => x !== i.id)
                        : [...picked, i.id],
                    )
                  }
                >
                  {i.label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="eyebrow mb-3">Travel pace</legend>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(PACE) as Pace[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={pace === p}
                  onClick={() => setPace(p)}
                  className={`rounded-2xl border px-3 py-3 text-sm capitalize transition-colors ${
                    pace === p
                      ? "border-gold bg-gold text-night"
                      : "hairline text-ivory/80 hover:border-ivory/40"
                  }`}
                >
                  {p}
                  <span className="block text-[0.65rem] opacity-70">
                    {PACE[p]} / day
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          <button
            type="submit"
            disabled={busy || pool.length === 0}
            className="btn btn-gold w-full disabled:opacity-50"
          >
            {busy ? "Charting your route…" : "Generate itinerary"}
          </button>
        </form>

        <div>
          {busy && (
            <div className="space-y-4" aria-busy="true">
              {[0, 1].map((i) => (
                <div key={i} className="skeleton h-56 rounded-[2rem]" />
              ))}
            </div>
          )}
          {!busy && pool.length === 0 && (
            <EmptyState
              title={`${city.name} isn't charted yet`}
              text="We have no curated places for this city in the demo. Try Jaipur."
              action={
                <button
                  className="btn btn-gold"
                  onClick={() => setCityId("jaipur")}
                >
                  Switch to Jaipur
                </button>
              }
            />
          )}
          {!busy && pool.length > 0 && !plan && (
            <EmptyState
              title="Your itinerary appears here"
              text="Set your dates, interests and pace, then generate a day-by-day route."
            />
          )}
          {!busy && plan && (
            <div className="fade-in space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow mb-2">Suggested itinerary</p>
                  <h2 className="font-display text-4xl sm:text-5xl">
                    {city.name} in {plan.length}{" "}
                    {plan.length > 1 ? "days" : "day"}
                  </h2>
                  {start && (
                    <p className="mt-1 text-sm text-fog">
                      From{" "}
                      {new Date(start).toLocaleDateString(undefined, {
                        dateStyle: "long",
                      })}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    className="btn btn-gold !py-2.5"
                    onClick={() =>
                      saveItinerary({
                        title: `${city.name} in ${plan.length} days`,
                        cityId,
                        days: plan.map((d) => d.map((p) => p.id)),
                      })
                    }
                  >
                    <Icon name="heart" className="size-4" />
                    Save
                  </button>
                  <button
                    className="btn btn-ghost !py-2.5"
                    onClick={() =>
                      share(
                        `${city.name} itinerary`,
                        plan
                          .map(
                            (d, i) =>
                              `Day ${i + 1}: ${d.map((p) => p.name).join(", ")}`,
                          )
                          .join("\n"),
                        toast,
                      )
                    }
                  >
                    <Icon name="share" className="size-4" />
                    Share
                  </button>
                </div>
              </div>

              <div className="relative h-[420px] overflow-hidden rounded-[2rem] border hairline">
                <MapView places={route} route={route} />
                <div
                  className="glass absolute left-3 top-3 z-[500] flex gap-1 rounded-full p-1"
                  role="group"
                  aria-label="Map day"
                >
                  {(["all", ...plan.map((_, i) => i)] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={dayView === d}
                      onClick={() => setDayView(d)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                        dayView === d ? "bg-gold text-night" : "text-ivory/80"
                      }`}
                    >
                      {d === "all" ? "All" : `Day ${d + 1}`}
                    </button>
                  ))}
                </div>
              </div>

              {plan.map((day, di) => (
                <section
                  key={di}
                  className="rounded-[2rem] border hairline bg-panel/50 p-5 sm:p-8"
                  aria-label={`Day ${di + 1}`}
                >
                  <div className="mb-6 flex items-baseline justify-between">
                    <h3 className="font-display text-4xl">
                      <span className="text-gold">Day {di + 1}</span>
                    </h3>
                    <span className="font-mono text-xs text-fog">
                      ~{day.reduce((s, p) => s + p.durationHrs, 0).toFixed(1)}{" "}
                      hrs on site
                    </span>
                  </div>
                  <ol className="space-y-5">
                    {day.map((p, i) => {
                      const prev = day[i - 1]
                      return (
                        <li key={p.id}>
                          {prev && (
                            <p className="mb-4 ml-8 flex items-center gap-2 border-l border-dashed border-gold/50 py-1 pl-6 text-xs text-fog">
                              <Icon
                                name="route"
                                className="size-3.5 text-gold"
                              />
                              ~{km(prev.coords, p.coords).toFixed(1)} km
                              straight-line from {prev.name}{" "}
                              <span className="opacity-60">
                                (road time not estimated)
                              </span>
                            </p>
                          )}
                          <Link
                            to={pathOf(p)}
                            className="group flex gap-4 rounded-2xl p-2 transition-colors hover:bg-ivory/5"
                          >
                            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-gold font-mono text-xs text-gold">
                              {i + 1}
                            </span>
                            <SmartImage
                              src={p.image}
                              alt=""
                              className="size-20 shrink-0 rounded-2xl sm:size-24"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block font-display text-2xl group-hover:text-gold sm:text-3xl">
                                {p.name}
                              </span>
                              <span className="block text-sm text-fog">
                                {p.bestTimeOfDay}
                              </span>
                              <span className="mt-1 block font-mono text-[0.65rem] uppercase tracking-widest text-gold">
                                {p.duration}
                              </span>
                            </span>
                          </Link>
                          {i === 1 && day.length > 2 && (
                            <p className="my-4 ml-8 rounded-xl border border-dashed hairline p-3 text-sm text-fog">
                              Food stop — try dal baati churma or pyaaz kachori
                              nearby. Suggestion only; no venue verified.
                            </p>
                          )}
                        </li>
                      )
                    })}
                  </ol>
                  {day.some((p) =>
                    p.photoSpots.some((s) => s.type === "Sunset"),
                  ) && (
                    <p className="mt-6 flex items-center gap-2 text-sm text-gold">
                      <Icon name="sun" className="size-4" />
                      Plan this day to end at golden hour.
                    </p>
                  )}
                </section>
              ))}
              <p className="text-xs text-fog">
                Distances are straight-line. Hours and fees must be confirmed
                before you go.
              </p>
            </div>
          )}
        </div>
      </Shell>
    </>
  )
}
