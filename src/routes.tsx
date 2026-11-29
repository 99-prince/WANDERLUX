import { lazy } from "react"
import { createBrowserRouter } from "react-router"
import { ErrorPage, Root } from "./components/Layout"
import Home from "./pages/Home"
import Explore from "./pages/Explore"
import DestinationRoute from "./pages/Node"
import Capture from "./pages/Capture"
import Plan from "./pages/Plan"
import {
  About,
  Contact,
  Guides,
  Profile,
  Saved,
  Search,
  SignIn,
} from "./pages/Misc"

const MapPage = lazy(() => import("./pages/MapPage"))

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    ErrorBoundary: ErrorPage,
    children: [
      { index: true, Component: Home },
      { path: "explore", Component: Explore },
      { path: "d/*", Component: DestinationRoute },
      { path: "map", Component: MapPage },
      { path: "capture", Component: Capture },
      { path: "plan", Component: Plan },
      { path: "guides", Component: Guides },
      { path: "saved", Component: Saved },
      { path: "search", Component: Search },
      { path: "about", Component: About },
      { path: "contact", Component: Contact },
      { path: "sign-in", Component: SignIn },
      { path: "profile", Component: Profile },
      { path: "*", Component: ErrorPage },
    ],
  },
])
