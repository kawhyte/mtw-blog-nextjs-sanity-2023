import { defineField, defineType } from 'sanity'

export default defineType({
  type: 'object',
  name: 'foodRating',
  description: 'Rating for Food (0 to 10 scale)',
  title: 'Dine-in Ratings',
  fieldsets: [{ name: 'social', title: 'Give a rating 0 to 10 for each item' }],
  options: {
    collapsible: true,
    collapsed: false,
    columns: 3,
  },
  fields: [
    defineField({
      title: 'Restaurant Location',
      name: 'Restaurant_Location',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
    }),
    defineField({
      title: 'Food Flavor & Taste',
      name: 'Flavor_and_Taste',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
    }),
    defineField({
      title: 'Food Presentation',
      name: 'Presentation_on_Plate',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
    }),
    defineField({
      title: 'Restaurant Service/Staff',
      name: 'Restaurant_Service',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
    }),
    defineField({
      title: 'Restaurant Cleanliness',
      name: 'Restaurant_Cleanliness',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
    }),
    defineField({
      title: 'Atmosphere',
      description: 'Decor and vibe. 10 = A great room to be in / 0 = Nowhere you want to sit',
      name: 'Memorability',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
    }),
    defineField({
      title: 'Food Value',
      name: 'Food_Value',
      type: 'number',
      validation: (Rule) => Rule.required().min(0).max(10),
      initialValue: 6,
    }),
  ],
})
