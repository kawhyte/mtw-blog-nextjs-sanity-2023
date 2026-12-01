import SanityImage from 'components/SanityImage'
import SectionTitle from 'components/SectionTitle'

import {
  CHEFS_KISS_MIN,
  dishPrice,
  dishScore,
  type FoodReviewDish,
} from './DishCard'

/**
 * Quick bites (food trucks, stalls, counters) are mostly about what we ate,
 * so the items show near the top as a ranked list, best first, instead of
 * the "What we ordered" swipe row further down.
 */
export default function QuickBiteRanking({
  dishes,
}: {
  dishes: FoodReviewDish[]
}) {
  if (dishes.length === 0) return null

  // Best score first; unscored items keep their order at the end
  const ranked = dishes
    .map((dish, i) => ({ dish, i }))
    .sort(
      (a, b) =>
        (b.dish.rating?.Dish ?? -1) - (a.dish.rating?.Dish ?? -1) || a.i - b.i,
    )
    .map(({ dish }) => dish)

  return (
    <section className="mb-10">
      <SectionTitle header="Our ranking" flush />
      <ol className="flex flex-col gap-4">
        {ranked.map((dish, i) => {
          const score = dishScore(dish)
          const price = dishPrice(dish)
          const chefsKiss = (dish.rating?.Dish ?? 0) >= CHEFS_KISS_MIN
          return (
            <li
              key={dish._key ?? i}
              className="flex items-start gap-4 rounded-2xl border-2 border-border p-3"
            >
              <span
                className="font-heading-family flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground text-base font-extrabold text-background"
                aria-label={`Number ${i + 1}`}
              >
                {i + 1}
              </span>
              {dish.asset && (
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-border-bold bg-border-bold sm:h-24 sm:w-24">
                  <SanityImage
                    image={dish}
                    width={240}
                    height={240}
                    alt={dish.alt || dish.name || 'What we ate'}
                    sizes="96px"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {dish.name && (
                    <span className="text-base font-bold">
                      {dish.name.trim()}
                    </span>
                  )}
                  {chefsKiss && (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-foreground">
                      Chef’s kiss
                    </span>
                  )}
                </div>
                {(score || price) && (
                  <span className="text-sm font-semibold">
                    {score && (
                      <>
                        <span aria-hidden="true">★</span> {score}
                      </>
                    )}
                    {price && (
                      <span className="font-normal text-muted-foreground">
                        {score ? ' · ' : ''}
                        {price}
                      </span>
                    )}
                  </span>
                )}
                {dish.review && (
                  <p className="text-sm italic text-muted-foreground">
                    “{dish.review.trim()}”
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
