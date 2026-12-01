import { defineField, defineType } from 'sanity'

// Scores for a grab-and-go "Quick Bite": food trucks, market stalls, counters.
// Field names must match QUICKBITE_WEIGHTS in lib/ratingWeights.ts.
export default defineType({
  type: 'object',
  name: 'quickBiteRating',
  title: 'Quick Bite Ratings',
  description: 'Rating for a quick bite (0 to 10 scale)',
  options: {
    collapsible: true,
    collapsed: false,
    columns: 2,
  },
  fields: [
    defineField({
      title: 'Flavor',
      description: 'How good was it? Tip: the average of your item scores.',
      name: 'flavor',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
    }),
    defineField({
      title: 'Value',
      description: 'Was it worth the price?',
      name: 'value',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
    }),
    defineField({
      title: 'Would we get it again?',
      description: '10 = Absolutely / 0 = Never',
      name: 'getAgain',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
    }),
    defineField({
      title: 'Wait',
      description:
        'How long was the line? 10 = walked right up / 0 = way too long',
      name: 'waitTime',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
    }),
  ],
})
