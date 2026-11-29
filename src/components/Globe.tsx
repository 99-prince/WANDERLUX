import { useEffect, useRef } from 'react'
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import world from 'world-atlas/countries-110m.json'
import type { Node } from '../data/destinations'
import { reducedMotion } from './ui'

const topo = world as any
const countriesFC: any = feature(topo, topo.objects.countries)
const land: any = feature(topo, topo.objects.land)
const borders: any = mesh(topo, topo.objects.countries, (a: any, b: any) => a !== b)
const grat = geoGraticule10()

interface Props { countries: Node[]; selectedId: string | null; onSelect: (id: string) => void; className?: string }

export default function Globe({ countries, selectedId, onSelect, className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const state = useRef({ rot: [-60, -24] as [number, number], target: null as null | [number, number], scale: 1, drag: null as null | { x: number; y: number; moved: number }, hits: [] as { id: string; x: number; y: number }[], hover: null as string | null })
  const props = useRef({ countries, selectedId, onSelect })
  props.current = { countries, selectedId, onSelect }

  useEffect(() => {
    const c = props.current
    const sel = c.countries.find((n) => n.id === c.selectedId)
    if (sel) state.current.target = [-sel.coords[1], -sel.coords[0] + 8]
  }, [selectedId])

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const s = state.current
    const still = reducedMotion()
    let raf = 0
    let w = 0, h = 0
    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(canvas)

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    const draw = () => {
      raf = requestAnimationFrame(draw)
      if (!visible || !w) return
      if (s.target) {
        s.rot[0] += (s.target[0] - s.rot[0]) * 0.07
        s.rot[1] += (s.target[1] - s.rot[1]) * 0.07
        if (Math.abs(s.target[0] - s.rot[0]) < 0.1 && Math.abs(s.target[1] - s.rot[1]) < 0.1) s.target = null
      } else if (!s.drag && !still && !props.current.selectedId) {
        s.rot[0] += 0.12
      }
      const R = (Math.min(w, h) / 2 - 14) * s.scale
      const cx = w / 2, cy = h / 2
      const proj = geoOrthographic().scale(R).translate([cx, cy]).rotate([s.rot[0], s.rot[1]]).clipAngle(90)
      const path = geoPath(proj, ctx)
      ctx.clearRect(0, 0, w, h)

      const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.28)
      halo.addColorStop(0, 'rgba(214,186,134,0.22)'); halo.addColorStop(0.35, 'rgba(90,130,220,0.14)'); halo.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, R * 1.28, 0, 7); ctx.fill()

      const ocean = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R)
      ocean.addColorStop(0, '#1b3358'); ocean.addColorStop(0.6, '#0c1a33'); ocean.addColorStop(1, '#050913')
      ctx.fillStyle = ocean; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill()

      ctx.beginPath(); path(grat); ctx.strokeStyle = 'rgba(244,236,220,0.06)'; ctx.lineWidth = 0.6; ctx.stroke()
      ctx.beginPath(); path(land); ctx.fillStyle = '#26364f'; ctx.fill()

      const featured = new Set(props.current.countries.map((n) => String(n.isoNum)))
      for (const f of countriesFC.features) {
        if (!featured.has(String(f.id))) continue
        const isSel = props.current.countries.find((n) => String(n.isoNum) === String(f.id))?.id === props.current.selectedId
        ctx.beginPath(); path(f)
        ctx.fillStyle = isSel ? 'rgba(236,211,160,0.85)' : 'rgba(214,186,134,0.38)'; ctx.fill()
      }
      ctx.beginPath(); path(borders); ctx.strokeStyle = 'rgba(6,10,19,0.55)'; ctx.lineWidth = 0.5; ctx.stroke()

      const shade = ctx.createRadialGradient(cx - R * 0.5, cy - R * 0.5, R * 0.2, cx, cy, R * 1.02)
      shade.addColorStop(0, 'rgba(255,255,255,0.05)'); shade.addColorStop(0.7, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,10,0.6)')
      ctx.fillStyle = shade; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill()
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.strokeStyle = 'rgba(244,236,220,0.18)'; ctx.lineWidth = 1; ctx.stroke()

      s.hits = []
      const t = performance.now() / 1000
      for (const n of props.current.countries) {
        const lngLat: [number, number] = [n.coords[1], n.coords[0]]
        if (geoDistance(lngLat, [-s.rot[0], -s.rot[1]]) > Math.PI / 2 - 0.05) continue
        const p = proj(lngLat)
        if (!p) continue
        s.hits.push({ id: n.id, x: p[0], y: p[1] })
        const active = n.id === props.current.selectedId
        const pulse = (t * 0.8 + n.coords[0]) % 1
        ctx.beginPath(); ctx.arc(p[0], p[1], 5 + pulse * 18, 0, 7); ctx.strokeStyle = `rgba(236,211,160,${0.55 * (1 - pulse)})`; ctx.lineWidth = 1.2; ctx.stroke()
        const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 16)
        g.addColorStop(0, 'rgba(255,236,190,0.95)'); g.addColorStop(1, 'rgba(214,186,134,0)')
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], 16, 0, 7); ctx.fill()
        ctx.fillStyle = '#fff6df'; ctx.beginPath(); ctx.arc(p[0], p[1], active ? 4.5 : 3.2, 0, 7); ctx.fill()
        if (active || s.hover === n.id) {
          ctx.font = '500 12px "DM Mono", monospace'; ctx.fillStyle = '#f4ecdc'; ctx.textAlign = 'left'
          ctx.fillText(n.name.toUpperCase(), p[0] + 12, p[1] + 4)
        }
      }
    }
    draw()
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [])

  const pos = (e: React.PointerEvent) => { const r = canvasRef.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const }

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="size-full cursor-grab touch-pan-y active:cursor-grabbing"
        role="img"
        aria-label="Interactive 3D globe. Drag to rotate; select a glowing marker to open a country."
        onPointerDown={(e) => { (e.target as Element).setPointerCapture(e.pointerId); state.current.target = null; state.current.drag = { x: e.clientX, y: e.clientY, moved: 0 } }}
        onPointerMove={(e) => {
          const s = state.current
          if (s.drag) {
            const dx = e.clientX - s.drag.x, dy = e.clientY - s.drag.y
            s.drag.x = e.clientX; s.drag.y = e.clientY; s.drag.moved += Math.abs(dx) + Math.abs(dy)
            s.rot[0] += dx * 0.35; s.rot[1] = Math.max(-80, Math.min(80, s.rot[1] - dy * 0.35))
          } else {
            const [x, y] = pos(e)
            s.hover = s.hits.find((m) => Math.hypot(m.x - x, m.y - y) < 18)?.id ?? null
            canvasRef.current!.style.cursor = s.hover ? 'pointer' : ''
          }
        }}
        onPointerUp={(e) => {
          const s = state.current
          const moved = s.drag?.moved ?? 99
          s.drag = null
          if (moved < 6) {
            const [x, y] = pos(e)
            const hit = s.hits.find((m) => Math.hypot(m.x - x, m.y - y) < 22)
            if (hit) props.current.onSelect(hit.id)
          }
        }}
      />
      <div className="absolute bottom-3 right-3 flex flex-col gap-2">
        {[['+', 1.15], ['−', 0.87]].map(([l, f]) => (
          <button key={l as string} type="button" aria-label={l === '+' ? 'Zoom in' : 'Zoom out'} onClick={() => { state.current.scale = Math.max(0.7, Math.min(1.7, state.current.scale * (f as number))) }} className="glass grid size-10 place-items-center rounded-xl text-lg hover:text-gold">{l}</button>
        ))}
      </div>
    </div>
  )
}
