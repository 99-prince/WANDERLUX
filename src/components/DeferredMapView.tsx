import { lazy, Suspense, type ComponentProps } from "react"

const MapView = lazy(() => import("./MapView"))

export default function DeferredMapView(props: ComponentProps<typeof MapView>) {
  return (
    <Suspense
      fallback={
        <div
          className={`grid size-full place-items-center bg-ink/50 text-sm text-fog ${props.className ?? ""}`}
          role="status"
        >
          Loading map…
        </div>
      }
    >
      <MapView {...props} />
    </Suspense>
  )
}
