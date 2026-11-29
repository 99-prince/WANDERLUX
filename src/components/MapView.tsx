import { useEffect, useRef } from 'react'
import L from 'leaflet'
import type { Place } from '../data/destinations'

const TILES = {
  dark: { url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', attr: '&copy; OpenStreetMap contributors &copy; CARTO' },
  sat: { url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attr: 'Imagery &copy; Esri, Maxar, Earthstar Geographics' },
}

interface Props {
  places: Place[]
  selectedId?: string | null
  onSelect?: (id: string) => void
  route?: Place[]
  satellite?: boolean
  userPos?: [number, number] | null
  className?: string
  interactive?: boolean
}

export default function MapView({ places, selectedId, onSelect, route, satellite, userPos, className = '', interactive = true }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const tile = useRef<L.TileLayer | null>(null)
  const markers = useRef<L.LayerGroup | null>(null)
  const routeLayer = useRef<L.LayerGroup | null>(null)
  const userLayer = useRef<L.Marker | null>(null)
  const cb = useRef(onSelect)
  cb.current = onSelect

  useEffect(() => {
    const m = L.map(el.current!, { zoomControl: false, scrollWheelZoom: interactive, dragging: interactive, touchZoom: interactive, doubleClickZoom: interactive, attributionControl: true }).setView([26.94, 75.82], 12)
    if (interactive) L.control.zoom({ position: 'bottomright' }).addTo(m)
    map.current = m
    markers.current = L.layerGroup().addTo(m)
    routeLayer.current = L.layerGroup().addTo(m)
    return () => { m.remove(); map.current = null }
  }, [interactive])

  useEffect(() => {
    const m = map.current
    if (!m) return
    tile.current?.remove()
    const t = satellite ? TILES.sat : TILES.dark
    tile.current = L.tileLayer(t.url, { attribution: t.attr, maxZoom: 18, subdomains: 'abcd' }).addTo(m)
    tile.current.bringToBack()
  }, [satellite, interactive])

  useEffect(() => {
    const m = map.current
    if (!m || !markers.current) return
    markers.current.clearLayers()
    places.forEach((p) => {
      const icon = L.divIcon({ className: '', html: `<span class="pin ${p.id === selectedId ? 'active' : ''}"><i></i></span>`, iconSize: [28, 28], iconAnchor: [14, 14] })
      const mk = L.marker(p.coords, { icon, title: p.name, keyboard: true, riseOnHover: true })
      mk.on('click', () => cb.current?.(p.id))
      mk.addTo(markers.current!)
    })
  }, [places, selectedId])

  useEffect(() => {
    const m = map.current
    if (!m || !places.length) return
    const b = L.latLngBounds(places.map((p) => p.coords))
    m.fitBounds(b, { padding: [60, 60], maxZoom: 14, animate: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places.map((p) => p.id).join(',')])

  useEffect(() => {
    const m = map.current
    if (!m || !selectedId) return
    const p = places.find((x) => x.id === selectedId)
    if (p) m.flyTo(p.coords, Math.max(m.getZoom(), 13), { duration: 0.9 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  useEffect(() => {
    const g = routeLayer.current
    if (!g) return
    g.clearLayers()
    if (route && route.length > 1) {
      L.polyline(route.map((p) => p.coords), { color: '#d6ba86', weight: 3.5, opacity: 0.95, dashArray: '2 12', lineCap: 'round', className: 'route-line' }).addTo(g)
      route.forEach((p, i) => {
        L.marker(p.coords, { interactive: false, icon: L.divIcon({ className: '', iconSize: [26, 26], iconAnchor: [13, 13], html: `<span style="display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#060a13;border:1.5px solid #d6ba86;color:#d6ba86;font:500 11px 'DM Mono',monospace">${i + 1}</span>` }) }).addTo(g)
      })
    }
  }, [route])

  useEffect(() => {
    const m = map.current
    if (!m) return
    userLayer.current?.remove()
    userLayer.current = null
    if (userPos) {
      userLayer.current = L.marker(userPos, { icon: L.divIcon({ className: '', html: '<div class="user-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }), interactive: false }).addTo(m)
      m.flyTo(userPos, Math.max(m.getZoom(), 13), { duration: 1 })
    }
  }, [userPos])

  return <div ref={el} className={`size-full ${className}`} role="application" aria-label="Interactive map of tourist attractions" />
}
