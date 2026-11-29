import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Breadcrumbs, EmptyState, Icon, Reveal, SmartImage, Shell, SectionHead } from '../components/ui'
import { PlaceCard } from '../components/cards'
import { byId, chain, guides, img, IMG, pathOf, searchNodes, levelLabel, type Level, type Place } from '../data/destinations'
import { useStore } from '../lib/store'

function Header({ crumb, eyebrow, title, intro }: { crumb: string; eyebrow: string; title: React.ReactNode; intro?: string }) {
  return (
    <Shell className="pb-10 pt-36">
      <Breadcrumbs tail={crumb} />
      <p className="eyebrow mb-4 mt-10">{eyebrow}</p>
      <h1 className="font-display text-6xl leading-[0.95] sm:text-8xl">{title}</h1>
      {intro && <p className="mt-6 max-w-2xl text-lg text-fog">{intro}</p>}
    </Shell>
  )
}

export function Guides() {
  const [tag, setTag] = useState('All')
  const tags = ['All', ...Array.from(new Set(guides.map((g) => g.tag)))]
  const list = guides.filter((g) => tag === 'All' || g.tag === tag)
  return (
    <>
      <Header crumb="Travel guides" eyebrow="Travel guides" title={<>Read it <em className="text-gold">first</em></>} intro="Editorial guides pair practical planning with a sense of place." />
      <Shell>
        <div className="mb-10 flex flex-wrap gap-2">{tags.map((t) => <button key={t} className="chip" aria-pressed={tag === t} onClick={() => setTag(t)}>{t}</button>)}</div>
        <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {list.map((g, i) => (
            <Reveal key={g.id} delay={(i % 3) * 90} className={i === 0 && tag === 'All' ? 'md:col-span-2' : ''}>
              <Link to={pathOf(byId.get(g.cityId)!)} className="group img-zoom block">
                <SmartImage src={g.image} alt={g.title} className={`${i === 0 && tag === 'All' ? 'aspect-[21/9]' : 'aspect-[4/3]'} rounded-[1.75rem]`} imgClassName="group-hover:scale-105" />
                <p className="eyebrow mt-5">{g.tag} · {g.read} read</p>
                <h2 className="mt-2 font-display text-4xl group-hover:text-gold">{g.title}</h2>
                <p className="mt-2 max-w-xl text-fog">{g.dek}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </Shell>
    </>
  )
}

export function Saved() {
  const { saved } = useStore()
  const items = saved.map((id) => byId.get(id)).filter(Boolean)
  return (
    <>
      <Header crumb="Saved places" eyebrow="Wishlist" title={<>Saved <em className="text-gold">places</em></>} intro="Everything you've hearted, ready to turn into a plan." />
      <Shell>
        {items.length === 0 ? <EmptyState title="Nothing saved yet" text="Tap the heart on any destination to keep it here." action={<Link to="/explore" className="btn btn-gold">Start exploring</Link>} /> : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{items.map((n) => <PlaceCard key={n!.id} node={n!} />)}</div>
            <div className="mt-12 text-center"><Link to="/plan" className="btn btn-gold">Plan a trip with these</Link></div>
          </>
        )}
      </Shell>
    </>
  )
}

const LEVELS: (Level | 'all')[] = ['all', 'country', 'state', 'city', 'place']

export function Search() {
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') ?? ''
  const tag = sp.get('tag') ?? undefined
  const [level, setLevel] = useState<Level | 'all'>('all')
  const [text, setText] = useState(q)
  const { pushSearch } = useStore()
  const all = useMemo(() => searchNodes(q, tag), [q, tag])
  const res = all.filter((n) => level === 'all' || n.level === level)
  return (
    <>
      <Header crumb="Search" eyebrow={tag === 'hidden' ? 'Hidden gems' : 'Search results'} title={tag === 'hidden' ? <>Hidden <em className="text-gold">gems</em></> : q ? <>“{q}”</> : <>Search</>} />
      <Shell>
        <form role="search" onSubmit={(e) => { e.preventDefault(); pushSearch(text); setSp(text ? { q: text } : {}) }} className="mb-6 flex gap-3">
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Landmarks, cities, forts, photography…" aria-label="Search" /><button className="btn btn-gold" type="submit">Search</button>
        </form>
        <div className="mb-10 flex flex-wrap gap-2">{LEVELS.map((l) => <button key={l} className="chip capitalize" aria-pressed={level === l} onClick={() => setLevel(l)}>{l === 'all' ? 'Everything' : levelLabel[l as Level]}</button>)}</div>
        {!q && !tag ? <EmptyState title="Search anything" text="Try “fort”, “photography”, “Kyoto” or “hidden gems”." /> : res.length === 0 ? <EmptyState title="No results" text={`Nothing matched “${q}”. Check spelling or try a broader term.`} action={<Link to="/explore" className="btn btn-ghost">Browse destinations</Link>} /> : (
          <>
            <p className="mb-6 text-sm text-fog">{res.length} result{res.length > 1 ? 's' : ''}</p>
            <ul className="grid gap-5 md:grid-cols-2">
              {res.map((n) => (
                <li key={n.id}>
                  <Link to={pathOf(n)} className="group img-zoom flex gap-5 rounded-[1.75rem] border hairline bg-panel/50 p-3 transition-colors hover:border-gold/50">
                    <SmartImage src={n.image} alt="" className="size-32 shrink-0 rounded-[1.25rem] sm:size-40" />
                    <div className="flex min-w-0 flex-col justify-center py-1 pr-3"><span className="badge w-fit text-gold">{levelLabel[n.level]}</span><h2 className="mt-3 truncate font-display text-3xl group-hover:text-gold">{n.name}</h2><p className="truncate text-xs text-fog">{chain(n).slice(0, -1).map((c) => c.name).join(' · ') || 'World'}</p><p className="mt-2 line-clamp-2 text-sm text-fog">{n.tagline}</p></div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Shell>
    </>
  )
}

export function About() {
  return (
    <>
      <Header crumb="About" eyebrow="About Wanderlux" title={<>A magazine and a <em className="text-gold">map</em></>} intro="Wanderlux pairs cinematic storytelling with practical, trustworthy travel information — and a data model built to cover the whole world." />
      <Shell className="grid gap-12 pt-6 lg:grid-cols-2">
        <SmartImage src={img(IMG.hawa, 1400)} alt="Hawa Mahal facade" className="aspect-[4/5] rounded-t-[999px] rounded-b-[2rem]" />
        <div className="space-y-10 self-center">
          {[['Honest by design', 'Every fact is tagged verified, estimate or not yet verified. We never invent ticket prices, opening hours, ratings or coordinates.'], ['Built to scale', 'Country → State → City → Place → Photo spot. One set of templates renders every level; adding a city is a data task, not a design task.'], ['Beautiful and light', 'Motion respects reduced-motion preferences, images are lazy-loaded, and heavy effects are skipped on touch devices.']].map(([t, d]) => <div key={t}><h2 className="font-display text-4xl">{t}</h2><p className="mt-3 text-lg text-fog">{d}</p></div>)}
          <div className="rounded-3xl border hairline p-6 text-sm text-fog"><p className="eyebrow mb-3">Handoff notes</p>Prototype uses Leaflet + OpenStreetMap/CARTO/Esri tiles and a d3-geo canvas globe. Production could adopt Mapbox GL JS and React Three Fiber, a CMS for destinations, and licensed, attributed photography with AVIF/WebP delivery.</div>
        </div>
      </Shell>
    </>
  )
}

export function Contact() {
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  return (
    <>
      <Header crumb="Contact" eyebrow="Get in touch" title={<>Say <em className="text-gold">hello</em></>} intro="Spotted a wrong fact or have a place we should add? Tell us — corrections are the most valuable mail we get." />
      <Shell className="max-w-3xl pt-4">
        {sent ? <EmptyState title="Message sent" text="Thanks — this is a demo form, so nothing left your browser." action={<button className="btn btn-ghost" onClick={() => setSent(false)}>Send another</button>} /> : (
          <form noValidate className="grid gap-5" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (!/.+@.+\..+/.test(String(f.get('email')))) return setErr('Please enter a valid email address.'); if (String(f.get('msg')).trim().length < 10) return setErr('Please write at least a sentence.'); setErr(null); setSent(true) }}>
            <div className="grid gap-5 sm:grid-cols-2"><label><span className="eyebrow mb-2 block">Name</span><input name="name" className="input" required /></label><label><span className="eyebrow mb-2 block">Email</span><input name="email" type="email" className="input" required /></label></div>
            <label><span className="eyebrow mb-2 block">Topic</span><select name="topic" className="input"><option className="bg-ink">Correction</option><option className="bg-ink">Suggest a place</option><option className="bg-ink">Partnership</option><option className="bg-ink">Other</option></select></label>
            <label><span className="eyebrow mb-2 block">Message</span><textarea name="msg" rows={6} className="input" required /></label>
            {err && <p role="alert" className="flex items-center gap-2 rounded-xl border border-rose/50 bg-rose/10 p-3 text-sm text-rose"><Icon name="alert" className="size-4" />{err}</p>}
            <button className="btn btn-gold w-fit" type="submit">Send message</button>
          </form>
        )}
      </Shell>
    </>
  )
}

export function SignIn() {
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [err, setErr] = useState<string | null>(null)
  const { signIn, toast } = useStore()
  const nav = useNavigate()
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden lg:block"><SmartImage src={img(IMG.jal, 1600)} alt="Jal Mahal at dusk" className="absolute inset-0" eager /><div className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-transparent" /><p className="absolute bottom-14 left-14 max-w-sm font-display text-5xl leading-tight">Keep every place you fall for.</p></div>
      <div className="flex items-center px-6 pb-16 pt-32 sm:px-14">
        <form noValidate className="mx-auto w-full max-w-md space-y-5" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const email = String(f.get('email')); const pw = String(f.get('password')); if (!/.+@.+\..+/.test(email)) return setErr('Enter a valid email address.'); if (pw.length < 8) return setErr('Password must be at least 8 characters.'); setErr(null); signIn({ name: String(f.get('name') || email.split('@')[0]), email }); toast('Welcome to Wanderlux'); nav('/profile') }}>
          <p className="eyebrow">{mode === 'in' ? 'Welcome back' : 'Join Wanderlux'}</p>
          <h1 className="font-display text-6xl">{mode === 'in' ? 'Sign in' : 'Create account'}</h1>
          {mode === 'up' && <label className="block"><span className="eyebrow mb-2 block">Name</span><input name="name" className="input" autoComplete="name" /></label>}
          <label className="block"><span className="eyebrow mb-2 block">Email</span><input name="email" type="email" className="input" autoComplete="email" /></label>
          <label className="block"><span className="eyebrow mb-2 block">Password</span><input name="password" type="password" className="input" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} /></label>
          {err && <p role="alert" className="flex items-center gap-2 rounded-xl border border-rose/50 bg-rose/10 p-3 text-sm text-rose"><Icon name="alert" className="size-4" />{err}</p>}
          <button className="btn btn-gold w-full" type="submit">{mode === 'in' ? 'Sign in' : 'Create account'}</button>
          <p className="text-sm text-fog">{mode === 'in' ? 'New here?' : 'Already a member?'} <button type="button" className="text-gold hover:underline" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setErr(null) }}>{mode === 'in' ? 'Create an account' : 'Sign in'}</button></p>
          <p className="text-xs text-fog/70">Prototype only: no account is created and nothing is sent anywhere.</p>
        </form>
      </div>
    </div>
  )
}

export function Profile() {
  const { user, signOut, saved, itineraries, removeItinerary } = useStore()
  const nav = useNavigate()
  if (!user) return (<Shell className="grid min-h-[80vh] place-items-center pt-28"><EmptyState title="You're not signed in" text="Sign in to see your profile and saved itineraries." action={<Link to="/sign-in" className="btn btn-gold">Sign in</Link>} /></Shell>)
  return (
    <>
      <Header crumb="Profile" eyebrow="Your profile" title={<>Hello, <em className="text-gold">{user.name.split(' ')[0]}</em></>} />
      <Shell className="grid gap-10 lg:grid-cols-[320px_1fr]">
        <div className="space-y-4 rounded-[2rem] border hairline bg-panel/60 p-6 lg:self-start">
          <div className="grid size-16 place-items-center rounded-full bg-gold font-display text-3xl text-night">{user.name[0]?.toUpperCase()}</div>
          <div><p className="font-display text-3xl">{user.name}</p><p className="text-sm text-fog">{user.email}</p></div>
          <div className="grid grid-cols-2 gap-3 border-t hairline pt-4 text-center"><div><p className="font-display text-4xl text-gold">{saved.length}</p><p className="text-xs text-fog">Saved places</p></div><div><p className="font-display text-4xl text-gold">{itineraries.length}</p><p className="text-xs text-fog">Itineraries</p></div></div>
          <button className="btn btn-ghost w-full" onClick={() => { signOut(); nav('/') }}>Sign out</button>
        </div>
        <div>
          <SectionHead eyebrow="Saved itineraries" title="Your trips" action={<Link to="/plan" className="btn btn-ghost">New itinerary</Link>} />
          {itineraries.length === 0 ? <EmptyState title="No itineraries yet" text="Generate a plan and press Save to keep it here." action={<Link to="/plan" className="btn btn-gold">Plan my journey</Link>} /> : (
            <ul className="space-y-4">{itineraries.map((it) => (
              <li key={it.id} className="rounded-[1.75rem] border hairline bg-panel/50 p-6">
                <div className="flex items-start justify-between gap-4"><div><h3 className="font-display text-3xl">{it.title}</h3><p className="font-mono text-[0.65rem] uppercase tracking-widest text-fog">Saved {new Date(it.createdAt).toLocaleDateString()}</p></div><button aria-label="Delete itinerary" onClick={() => removeItinerary(it.id)} className="text-fog hover:text-rose"><Icon name="trash" className="size-5" /></button></div>
                <div className="mt-4 space-y-2 text-sm">{it.days.map((d, i) => <p key={i}><span className="text-gold">Day {i + 1}</span> <span className="text-fog">— {d.map((id) => (byId.get(id) as Place | undefined)?.name).join(' → ')}</span></p>)}</div>
              </li>))}</ul>
          )}
        </div>
      </Shell>
    </>
  )
}

