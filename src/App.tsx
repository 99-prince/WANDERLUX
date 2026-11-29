import { Suspense } from "react"
import { RouterProvider } from "react-router"
import { router } from "./routes"
import { StoreProvider } from "./lib/store"

export default function App() {
  return (
    <StoreProvider>
      <Suspense
        fallback={
          <div
            className="grid min-h-screen place-items-center bg-night text-ivory"
            role="status"
          >
            Loading…
          </div>
        }
      >
        <RouterProvider router={router} />
      </Suspense>
    </StoreProvider>
  )
}
