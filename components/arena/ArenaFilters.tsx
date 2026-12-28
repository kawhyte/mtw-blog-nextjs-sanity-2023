import { ChevronDown } from 'lucide-react'
import {
  FILTER_OPTIONS,
  FilterCriteriaType,
  NOT_VISITED_SORT_OPTIONS,
  SORT_OPTIONS,
  SortCriteriaType,
} from 'utils/arena/arenaConstants'

interface ArenaFiltersProps {
  sortCriteria: SortCriteriaType
  filterCriteria: FilterCriteriaType
  onSortChange: (criteria: SortCriteriaType) => void
  onFilterChange: (criteria: FilterCriteriaType) => void
}

export default function ArenaFilters({
  sortCriteria,
  filterCriteria,
  onSortChange,
  onFilterChange,
}: ArenaFiltersProps) {
  const isNotVisited = filterCriteria === 'notVisited'
  const visibleSortOptions = isNotVisited
    ? SORT_OPTIONS.filter((opt) =>
        (NOT_VISITED_SORT_OPTIONS as readonly string[]).includes(opt.value),
      )
    : SORT_OPTIONS

  return (
    <div className="container mx-auto mb-8 mt-5 flex max-w-7xl flex-col gap-4 px-4 md:flex-row md:items-center md:justify-between md:px-6">
      <div className="flex gap-2" role="group" aria-label="Filter arenas">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filterCriteria === option.value}
            onClick={() => onFilterChange(option.value)}
            className={`min-h-11 whitespace-nowrap rounded-[10px] px-4 text-base font-bold transition-colors ${
              filterCriteria === option.value
                ? 'bg-foreground text-white'
                : 'bg-background text-foreground hover:bg-pastel-butter'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <label htmlFor="sort" className="whitespace-nowrap text-base">
          Sort by
        </label>
        <div className="relative min-w-0 grow md:grow-0">
          <select
            id="sort"
            value={sortCriteria}
            onChange={(e) => onSortChange(e.target.value as SortCriteriaType)}
            className="min-h-11 w-full cursor-pointer appearance-none rounded-[10px] bg-background pl-4 pr-10 text-base font-bold text-foreground transition-colors hover:bg-pastel-butter focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {visibleSortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2"
          />
        </div>
      </div>
    </div>
  )
}
