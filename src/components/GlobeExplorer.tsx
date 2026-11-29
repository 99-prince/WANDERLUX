import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import { SmartImage, Icon } from "./ui"
import {
  countries,
  childrenOf,
  pathOf,
  placesUnder,
} from "../data/destinations"

const Globe = lazy(() => import("./Globe"))

export default function GlobeExplorer({ tall = false }: { tall?: boolean }) {
  const [sel, setSel] = useState<string | null>("india")
  const [globeVisible, setGlobeVisible] = useState(false)
  const globeRef = useRef<HTMLDivElement>(null)
  const node = countries.find((c) => c.id === sel)

  useEffect(() => {
    const element = globeRef.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setGlobeVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: "200px" },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="relative grid items-center gap-6 lg:grid-cols-[1.25fr_1fr]">
      <div
        ref={globeRef}
        className={`relative mx-auto w-full ${
          tall ? "aspect-square max-h-[78vh]" : "aspect-square max-h-[640px]"
        }`}
      >
        {globeVisible ? (
          <Suspense
            fallback={
              <div
                className="grid size-full place-items-center text-sm text-fog"
                role="status"
              >
                Loading globe…
              </div>
            }
          >
            <Globe
              countries={countries}
              selectedId={sel}
              onSelect={setSel}
              className="size-full"
            />
          </Suspense>
        ) : (
          <div
            className="grid size-full place-items-center text-sm text-fog"
            aria-hidden="true"
          >
            Explore the globe
          </div>
        )}
      </div>
      <div
        className="glass relative overflow-hidden rounded-[2rem] lg:-ml-16"
        aria-live="polite"
      >
        {node ? (
          <div key={node.id} className="fade-in">
            <SmartImage
              src={node.image}
              alt={`${node.name} landscape`}
              className="aspect-[16/10]"
            />
            <div className="absolute inset-x-0 top-0 aspect-[16/10] bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
            <div className="p-6 sm:p-8">
              <p className="eyebrow mb-3">Selected country</p>
              <h3 className="font-display text-4xl">{node.name}</h3>
              <p className="mt-3 text-fog">{node.tagline}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {node.tags.slice(0, 4).map((t) => (
                  <span key={t} className="chip capitalize">
                    {t}
                  </span>
                ))}
              </div>
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t hairline pt-5 text-sm">
                <div>
                  <dt className="text-fog">Regions</dt>
                  <dd className="mt-1 font-medium">
                    {childrenOf(node.id).length}
                  </dd>
                </div>
                <div>
                  <dt className="text-fog">Curated places</dt>
                  <dd className="mt-1 font-medium">
                    {placesUnder(node.id).length || "Coming soon"}
                  </dd>
                </div>
              </dl>
              <Link to={pathOf(node)} className="btn btn-gold mt-6 w-full">
                Open {node.name} <Icon name="arrow" className="size-4" />
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
