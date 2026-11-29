import { Link } from 'react-router'
import { Icon, SaveButton, SmartImage, Tilt } from './ui'
import { childrenOf, levelLabel, pathOf, placesUnder, isPlace, type Node } from '../data/destinations'

export function ArchCard({ node, index = 0 }: { node: Node; index?: number }) {
  const kids = childrenOf(node.id).length
  const pl = placesUnder(node.id).length
  return (
    <Tilt className="h-full">
      <Link to={pathOf(node)} className="group img-zoom block h-full" aria-label={`Open ${node.name}`}>
        <div className={`relative overflow-hidden rounded-t-[999px] rounded-b-[2rem] border hairline ${index % 2 ? 'aspect-[3/4.4]' : 'aspect-[3/4]'}`}>
          <SmartImage src={node.image} alt={`${node.name} — ${node.tagline}`} className="absolute inset-0" imgClassName="group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 pb-7 text-center">
            <p className="eyebrow mb-2">{levelLabel[node.level]}</p>
            <h3 className="font-display text-4xl">{node.name}</h3>
            <p className="mx-auto mt-2 max-w-[22ch] text-sm text-ivory/75">{node.tagline}</p>
            <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-widest text-gold">{pl ? `${pl} places` : kids ? `${kids} ${kids > 1 ? 'regions' : 'region'}` : 'Coming soon'}</p>
          </div>
        </div>
      </Link>
    </Tilt>
  )
}

export function PlaceCard({ node, ratio = 'aspect-[4/5]', className = '' }: { node: Node; ratio?: string; className?: string }) {
  const kind = isPlace(node) ? node.kind : levelLabel[node.level]
  return (
    <Tilt className={className}>
      <Link to={pathOf(node)} className="group img-zoom relative block overflow-hidden rounded-[1.75rem] border hairline">
        <SmartImage src={node.image} alt={`${node.name}`} className={`${ratio} w-full`} />
        <div className="absolute inset-0 bg-gradient-to-t from-night/95 via-night/20 to-transparent transition-opacity group-hover:from-night" />
        <div className="absolute left-4 top-4 flex gap-2"><span className="glass rounded-full px-3 py-1 font-mono text-[0.62rem] uppercase tracking-widest">{kind}</span></div>
        <div className="absolute right-4 top-4"><SaveButton id={node.id} /></div>
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <h3 className="font-display text-3xl leading-none sm:text-4xl">{node.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-ivory/75">{node.tagline}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold opacity-80 transition-all group-hover:gap-3 group-hover:opacity-100">View details <Icon name="arrow" className="size-3.5" /></span>
        </div>
      </Link>
    </Tilt>
  )
}
