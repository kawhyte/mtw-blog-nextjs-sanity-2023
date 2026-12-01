// Simple weight configurations for different review types

// Dine-in and takeout reranked Nov 2026 (preview sheet "MTW Restaurant
// Weights: now vs new").

// For dine-in food experiences (foodRating schema)
export const FOOD_WEIGHTS = {
  Flavor_and_Taste: 0.3, // 30% - Most important
  Food_Value: 0.22, // 22%
  Restaurant_Service: 0.16, // 16%
  Presentation_on_Plate: 0.12, // 12%
  Restaurant_Cleanliness: 0.09, // 9%
  // Shown as "Atmosphere" (decor and vibe). The field keeps its old name so
  // existing scores carry over.
  Memorability: 0.08, // 8%
  Restaurant_Location: 0.03, // 3%
}

// For takeout food experiences (takeOutFoodRating schema)
export const TAKEOUT_WEIGHTS = {
  tasteAndFlavor: 0.35, // 35% - Most important for takeout
  overallSatisfaction: 0.25, // 25% - Would we order it again?
  foodValue: 0.18, // 18%
  accuracy: 0.12, // 12% - Order correctness
  presentation: 0.05, // 5% - How it looks when delivered
  packaging: 0.05, // 5% - Packaging quality
}

// For grab-and-go "Quick Bite" reviews (quickBiteRating schema): food trucks,
// market stalls, counters. Only what matters when you just grab it and eat.
export const QUICKBITE_WEIGHTS = {
  flavor: 0.45, // 45%
  value: 0.25, // 25%
  getAgain: 0.2, // 20% - Would we get it again?
  waitTime: 0.1, // 10% - 10 = no wait
}

// Reranked Nov 2026 (preview sheet "MTW Hotel Weights: now vs new"). Every
// category is at least 3% so a great or poor gym, pool or Wi-Fi shows in the
// score. Tier (Economy, Mid-Scale, Luxury) changes what earns a high score,
// not these weights.
export const HOTEL_WEIGHTS = {
  Location: 0.2, // 20%
  Bed_Comfort: 0.18, // 18%
  Service: 0.14, // 14%
  Room_Cleanliness: 0.13, // 13%
  Value: 0.12, // 12% - did it live up to the price and the brand's promise
  Room_Amenities: 0.08, // 8%
  Internet_Speed: 0.07, // 7%
  Gym: 0.05, // 5%
  Pool: 0.03, // 3%
}

// Sports_Fan is shown as its own badge and is left out of the overall score
export const CRUISE_WEIGHTS = {
  Cabin: 0.2, // 20%
  Dining: 0.2, // 20%
  Service: 0.15, // 15% - includes embarkation and debarkation
  Ship_Flow: 0.15, // 15% - crowds, lines, space
  Entertainment: 0.1, // 10%
  Itinerary: 0.1, // 10%
  Value: 0.1, // 10%
}

// For NBA/WNBA arena reviews (arenaReview schema).
// Single source of truth: used for the site score, the /arenas ranking and the AI verdict writer.
export const ARENA_WEIGHTS = {
  vibes: 0.3, // 30% - Most important
  seatComfort: 0.22, // 22%
  view: 0.18, // 18%
  walkability: 0.15, // 15%
  food: 0.1, // 10%
  transportation: 0.05, // 5%
}
