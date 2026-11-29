import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

export interface SavedItinerary {
  id: string
  title: string
  cityId: string
  days: string[][]
  createdAt: string
}
interface User {
  name: string
  email: string
}

interface Store {
  saved: string[]
  toggleSaved: (id: string) => void
  recents: string[]
  pushRecent: (id: string) => void
  recentSearches: string[]
  pushSearch: (q: string) => void
  clearSearches: () => void
  itineraries: SavedItinerary[]
  saveItinerary: (i: Omit<SavedItinerary, "id" | "createdAt">) => void
  removeItinerary: (id: string) => void
  user: User | null
  signIn: (u: User) => void
  signOut: () => void
  searchOpen: boolean
  setSearchOpen: (v: boolean) => void
  toast: (m: string) => void
  toastMsg: string | null
}

const Ctx = createContext<Store | null>(null)

const isStringList = (
  value: unknown,
  maxItems: number,
  maxLength: number,
): value is string[] =>
  Array.isArray(value) &&
  value.length <= maxItems &&
  value.every((item) => typeof item === "string" && item.length <= maxLength)

function isItineraryList(value: unknown): value is SavedItinerary[] {
  return (
    Array.isArray(value) &&
    value.length <= 50 &&
    value.every((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return false
      const itinerary = item as Record<string, unknown>
      return (
        typeof itinerary.id === "string" &&
        itinerary.id.length <= 100 &&
        typeof itinerary.title === "string" &&
        itinerary.title.length <= 160 &&
        typeof itinerary.cityId === "string" &&
        itinerary.cityId.length <= 100 &&
        typeof itinerary.createdAt === "string" &&
        itinerary.createdAt.length <= 40 &&
        Array.isArray(itinerary.days) &&
        itinerary.days.length <= 30 &&
        itinerary.days.every((day) => isStringList(day, 30, 100))
      )
    })
  )
}

function usePersisted<T>(
  key: string,
  initial: T,
  isValid: (value: unknown) => value is T,
) {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem("wl:" + key)
      if (!raw) return initial
      if (raw.length > 100_000) {
        console.warn(`Ignoring oversized saved ${key} data.`)
        return initial
      }
      const parsed: unknown = JSON.parse(raw)
      if (isValid(parsed)) return parsed
      console.warn(`Ignoring invalid saved ${key} data.`)
      return initial
    } catch (error) {
      console.warn(`Unable to read saved ${key} data.`, error)
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem("wl:" + key, JSON.stringify(v))
    } catch (error) {
      console.warn(`Unable to save ${key} data.`, error)
    }
  }, [key, v])
  return [v, setV] as const
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = usePersisted(
    "saved",
    [],
    (value): value is string[] => isStringList(value, 500, 100),
  )
  const [recents, setRecents] = usePersisted(
    "recents",
    [],
    (value): value is string[] => isStringList(value, 8, 100),
  )
  const [recentSearches, setRS] = usePersisted(
    "searches",
    [],
    (value): value is string[] => isStringList(value, 5, 100),
  )
  const [itineraries, setIt] = usePersisted("itineraries", [], isItineraryList)
  const [user, setUser] = useState<User | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.removeItem("wl:user")
    } catch (error) {
      console.warn("Unable to remove the previously saved demo profile.", error)
    }
  }, [])

  const toast = useCallback((m: string) => {
    setToastMsg(m)
    window.setTimeout(() => setToastMsg(null), 2600)
  }, [])

  const value = useMemo<Store>(
    () => ({
      saved,
      toggleSaved: (id) => {
        const has = saved.includes(id)
        setSaved(has ? saved.filter((s) => s !== id) : [id, ...saved])
        toast(has ? "Removed from saved places" : "Saved to your places")
      },
      recents,
      pushRecent: (id) =>
        setRecents((r) =>
          r[0] === id ? r : [id, ...r.filter((x) => x !== id)].slice(0, 8),
        ),
      recentSearches,
      pushSearch: (q) =>
        q.trim() &&
        setRS((r) =>
          [q.trim(), ...r.filter((x) => x !== q.trim())].slice(0, 5),
        ),
      clearSearches: () => setRS([]),
      itineraries,
      saveItinerary: (i) => {
        setIt((l) => [
          {
            ...i,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
          },
          ...l,
        ])
        toast("Itinerary saved to your profile")
      },
      removeItinerary: (id) => setIt((l) => l.filter((x) => x.id !== id)),
      user,
      signIn: setUser,
      signOut: () => setUser(null),
      searchOpen,
      setSearchOpen,
      toast,
      toastMsg,
    }),
    [
      saved,
      recents,
      recentSearches,
      itineraries,
      user,
      searchOpen,
      toastMsg,
      toast,
      setSaved,
      setRecents,
      setRS,
      setIt,
      setUser,
    ],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error("StoreProvider missing")
  return c
}
