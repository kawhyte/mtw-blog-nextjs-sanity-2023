import { defineField, defineType } from 'sanity'

import { HOTEL_WEIGHTS } from '../lib/ratingWeights'
import { MbpsInternetInput } from '../plugins/MbpsInternetInput'
import {
  TierGuideObjectInput,
  TierGuideRatingInput,
} from '../plugins/TierGuideInput'

// Field titles show each rating's share of the overall score
const pct = (key: keyof typeof HOTEL_WEIGHTS) =>
  `${Math.round(HOTEL_WEIGHTS[key] * 100)}%`

export default defineType({
  name: 'hotelRating',
  type: 'object',
  title: 'Hotel Ratings',
  description:
    'Rating for HOTEL (0 to 10 scale; 0 = Not available for Gym, Pool, Internet)',
  fieldsets: [{ name: 'social', title: 'Give a rating 0 to 10 for each item' }],
  options: {
    collapsible: true,
    collapsed: false,
  },
  // The tier note and per-rating guide come from lib/hotelTierGuide.ts
  components: { input: TierGuideObjectInput },
  initialValue: {
    Bed_Comfort: 6,
    Gym: 0,
    Internet_Speed: 0,
    Location: 6,
    Pool: 0,
    Room_Amenities: 6,
    Room_Cleanliness: 6,
    Service: 6,
    Value: 6,
  },
  // Ordered by weight, heaviest first
  fields: [
    defineField({
      title: `Location · ${pct('Location')}`,
      name: 'Location',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
      components: { input: TierGuideRatingInput },
    }),
    defineField({
      title: `Bed Comfort · ${pct('Bed_Comfort')}`,
      name: 'Bed_Comfort',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
      components: { input: TierGuideRatingInput },
    }),
    defineField({
      title: `Service · ${pct('Service')}`,
      name: 'Service',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
      components: { input: TierGuideRatingInput },
    }),
    defineField({
      title: `Room Cleanliness · ${pct('Room_Cleanliness')}`,
      name: 'Room_Cleanliness',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
      components: { input: TierGuideRatingInput },
    }),
    defineField({
      title: `Value · ${pct('Value')}`,
      name: 'Value',
      description:
        "Did it live up to what we paid and the brand's promise? Judge the price we paid that night, not the usual rate. On points, use the cash price.",
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
      components: { input: TierGuideRatingInput },
    }),
    defineField({
      title: `Room Amenities (TV, coffee machine etc.) · ${pct('Room_Amenities')}`,
      name: 'Room_Amenities',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
      components: { input: TierGuideRatingInput },
    }),
    defineField({
      name: 'internetSpeed',
      title: `Internet Speed (Mbps) · ${pct('Internet_Speed')}`,
      description:
        'Measured speed in Mbps, set to 0 for no internet. The rating is set from this.',
      type: 'number',
      validation: (Rule) => Rule.min(0),
      components: { input: MbpsInternetInput },
    }),
    defineField({
      title: 'Internet Speed Rating',
      name: 'Internet_Speed',
      type: 'number',
      hidden: true,
      validation: (Rule) => Rule.min(0).max(10),
      initialValue: 0,
    }),
    defineField({
      title: `Gym · ${pct('Gym')}`,
      name: 'Gym',
      description:
        'Set to 0 if there is no gym. No gym counts as a 0 in the overall score (a missing pool does not).',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 0,
      components: { input: TierGuideRatingInput },
    }),
    defineField({
      title: `Pool · ${pct('Pool')}`,
      name: 'Pool',
      description:
        'Set to 0 if there is no pool. No pool only lowers the score at resorts and warm places (worked out automatically).',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 0,
      components: { input: TierGuideRatingInput },
    }),
  ],
})
