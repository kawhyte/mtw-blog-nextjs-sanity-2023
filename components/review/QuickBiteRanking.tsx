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
    <section>
      <SectionTitle header="Our ranking" flush />
      <ol className="flex flex-col gap-4">
        {ranked.map((dish, i) => {
          const score = dishScore(dish)
          const price = dishPrice(dish)
          const chefsKiss = (dish.rating?.Dish ?? 0) >= CHEFS_KISS_MIN
          return (
            <li
              key={dish._key ?? i}
              className="flex items-start gap-4 rounded-2xl bg-background p-4"
            >
              <span
                className={`flex h-10.5 min-w-10.5 shrink-0 items-center justify-center rounded-[10px] px-2 text-xl font-bold leading-none tracking-tight text-foreground ${i === 0 ? 'bg-pastel-butter' : 'bg-white'}`}
                aria-label={`Number ${i + 1}`}
              >
                #{i + 1}
              </span>
              {dish.asset && (
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white sm:h-24 sm:w-24">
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
                    <span className="rounded-md bg-white px-2 py-0.5 text-sm font-bold text-foreground">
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
