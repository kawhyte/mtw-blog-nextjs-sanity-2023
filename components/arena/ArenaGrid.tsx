import NBAArenaCard from 'components/NBAArenaCard'
import { ArenaWithRating } from 'utils/arena/arenaConstants'

interface ArenaGridProps {
  arenas: ArenaWithRating[]
}

function ArenaCardGrid({
  arenas,
  priorityOffset = 0,
}: {
  arenas: ArenaWithRating[]
  priorityOffset?: number
}) {
  return (
    <div className="container mx-auto grid max-w-7xl grid-cols-1 gap-x-4 gap-y-5 px-4 sm:grid-cols-2 sm:gap-y-8 md:gap-x-6 md:gap-y-10 md:px-6 lg:grid-cols-3">
      {arenas.map((arena, index) => {
        const displayRating = arena.displayRating!
        const isPriority = index + priorityOffset < 6

        return (
          <NBAArenaCard
            key={arena._id}
            arenaImageSrc={arena.arenaImage}
            location={arena.location ?? ''}
            alt={`${arena.name ?? 'Arena'} exterior`}
            arenaName={arena.name ?? 'Arena'}
            slug={arena.slug ?? ''}
            visited={arena.visited ?? false}
            dateVisited={arena.date ?? ''}
            averageRating={displayRating.average}
            textRating={displayRating.textRating}
            rank={arena.rank ?? undefined}
            priority={isPriority}
            revisitCount={arena.revisitCount}
          />
        )
      })}
    </div>
  )
}

export default function ArenaGrid({ arenas }: ArenaGridProps) {
  const visitedArenas = arenas.filter((a) => a.visited)
  const bucketListArenas = arenas.filter((a) => !a.visited)

  if (arenas.length === 0) {
    return (
      <div className="container mx-auto px-4 md:px-6 py-12 text-center text-muted-foreground">
        No arenas match the current filter and sort criteria.
      </div>
    )
  }

  // If all arenas are unvisited (early-stage), show flat grid without section split
  if (visitedArenas.length === 0) {
    return <ArenaCardGrid arenas={bucketListArenas} />
  }

  return (
    <div className="space-y-14">
      <ArenaCardGrid arenas={visitedArenas} />

      {bucketListArenas.length > 0 && (
        <div>
          <div className="container mx-auto mb-6 max-w-7xl px-4 md:px-6">
            <h2 className="text-title font-bold tracking-tight md:text-section">
              Still on our bucket list
            </h2>
            <p className="mt-1 text-base text-muted-foreground">
              {bucketListArenas.length} arena
              {bucketListArenas.length !== 1 ? 's' : ''} left to visit
            </p>
          </div>
          <ArenaCardGrid
            arenas={bucketListArenas}
            priorityOffset={visitedArenas.length}
          />
        </div>
      )}
    </div>
  )
}
