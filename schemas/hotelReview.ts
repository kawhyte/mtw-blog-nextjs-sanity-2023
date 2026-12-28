import { HomeIcon } from '@sanity/icons'
import { format, parseISO } from 'date-fns'
import { defineField, defineType } from 'sanity'

import { AltTextGeneratorInput } from '../plugins/AltTextGeneratorInput'
import { PublishDateInput } from '../plugins/PublishDateInput'
import { SeoExcerptGeneratorInput } from '../plugins/SeoExcerptGeneratorInput'
import { VerdictHeadlineGeneratorInput } from '../plugins/VerdictHeadlineGeneratorInput'
import {
  archivedField,
  faqsField,
  galleryField,
  heroPhotosField,
  negativesField,
  positivesField,
  revisitPhotoItem,
  verdictField,
} from './sharedReviewFields'

/**
 * This is the schema definition for a hotel review.
 * Independent from the complex post document type.
 */

// Shared by heroPhotos and gallery so both offer the same photo categories
const GALLERY_ARGS: Parameters<typeof galleryField> = [
  "Choose a category. Bedroom: bed, pillows, sleeping area. Bathroom: shower, tub, vanity. Living Area: sofa, desk, sitting space. Kitchen / Coffee Station: coffee maker, mini fridge, kitchenette. View from the Room: cityscape, scenery, or balcony shot as seen from inside the room. Pool & Fitness: gym equipment, pool area. Additional Photos: anything that doesn't fit above.",
  [
    { title: 'Bedroom', value: 'bedroom' },
    { title: 'Bathroom', value: 'bathroom' },
    { title: 'Living Area', value: 'living-area' },
    { title: 'Kitchen / Coffee Station', value: 'kitchen-coffee' },
    { title: 'View from the Room', value: 'view' },
    { title: 'Pool & Fitness', value: 'pool-fitness' },
    { title: 'Additional Photos', value: 'other' },
  ],
  {
    bedroom: 'Bedroom',
    bathroom: 'Bathroom',
    'living-area': 'Living Area',
    'kitchen-coffee': 'Kitchen / Coffee Station',
    view: 'View',
    'pool-fitness': 'Pool & Fitness',
    other: 'Additional Photos',
  },
]

export default defineType({
  name: 'hotelReview',
  title: 'Hotel Review',
  icon: HomeIcon,
  type: 'document',

  groups: [
    { name: 'overview', title: 'Overview', default: true },
    { name: 'photos', title: 'Photos & Video' },
    { name: 'ratings', title: 'Ratings & Room' },
    { name: 'verdict', title: 'Verdict' },
    { name: 'practical', title: 'Practical Info' },
    { name: 'seo', title: 'SEO & Links' },
    { name: 'revisits', title: 'Revisits' }
  ],

  // Optional override, collapsed by default, cards and share previews use
  // Hero Photo #1 when it's empty.
  fieldsets: [
    {
      name: 'cardImage',
      title: 'Card & Share Image (optional)',
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      name: 'title',
      group: 'overview',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'slug',
      group: 'overview',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
        isUnique: (value, context) => context.defaultIsUnique(value, context),
      },
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'date',
      group: 'overview',
      title: 'Visited Date',
      type: 'datetime',
      description: 'When you visited this hotel',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'location',
      group: 'overview',
      title: 'Location',
      type: 'string',
      description: 'City, State/Country where the hotel is located',
      validation: (rule) => rule.required(),
    }),

    defineField({
      title: 'Hotel Category',
      name: 'category',
      group: 'overview',
      type: 'string',
      description: 'What type of hotel is this?',
      options: {
        list: [
          { title: 'Luxury', value: 'luxury' },
          { title: 'Mid-Scale', value: 'mid-scale' },
          { title: 'Economy', value: 'economy' },
        ],
        layout: 'radio',
      },
      initialValue: 'mid-scale',
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'room',
      group: 'overview',
      title: 'Room Type',
      type: 'string',
      description: 'e.g., 1 King Bed Lagoon Access, max 45 characters (optional)',
      validation: (Rule) => Rule.max(45), // Limit to 45 characters
    }),

    defineField({
      title: 'Lounge Access available at this hotel?',
      name: 'lounge',
      group: 'overview',
      type: 'string',
      description: '(optional)',
      options: {
        list: [
          {
            title: 'Yes, paid or member only access',
            value: 'yes, paid or member only access',
          },
          { title: 'Yes, free access', value: 'Yes, free access' },
          { title: 'No', value: 'No' },
        ],
        layout: 'radio',
      },
      initialValue: 'No',
    }),

    defineField({ ...heroPhotosField(...GALLERY_ARGS), group: 'photos' }),

    defineField({
      name: 'coverImage',
      group: 'photos',
      fieldset: 'cardImage',
      title: 'Card & Share Image',
      type: 'image',
      description:
        'Used on listing cards and when the page is shared. Optional: leave empty to use Hero Photo #1. Upload at 2400 × 1600 px (3:2 landscape), WebP 85% or JPEG 88%.',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          description: 'Describe the image for SEO and accessibility.',
          components: { input: AltTextGeneratorInput },
        }),
      ],
    }),

    defineField({
      // Legacy short summary (rich text). Hidden in Studio and not shown on the
      // site, but still searched. Stored name kept so existing content isn't lost, see docs/FIELD-GLOSSARY.md.
      name: 'excerpt2',
      group: 'verdict',
      title: 'Hotel Summary',
      type: 'array',
      description: 'Add a short summary of your hotel experience',
      of: [{ type: 'block' }],
      hidden: true,
    }),

    defineField({
      name: 'seoExcerpt',
      group: 'seo',
      title: 'SEO Excerpt / Meta Description',
      type: 'string',
      description:
        'Plain text shown in Google search results and social shares. 120 to 155 characters ideal. If left blank, Google will show the site\'s generic description. Always fill this in.',
      validation: (Rule) => [
        Rule.max(155).warning('Keep under 155 characters for Google search results'),
        Rule.min(120).warning('At least 120 characters recommended for Google search results'),
      ],
      components: { input: SeoExcerptGeneratorInput },
    }),

    defineField({
      name: 'verdictHeadline',
      group: 'verdict',
      title: 'Verdict Headline (optional)',
      type: 'string',
      description:
        'One punchy sentence shown under the photos as "Our take", e.g. "A 5-star stay at a 5-star brand, and we\'ll definitely be back." If left blank, the SEO excerpt is shown there instead.',
      validation: (Rule) =>
        Rule.max(120).warning('Keep it to one short sentence (under 120 characters)'),
      components: { input: VerdictHeadlineGeneratorInput },
    }),

    defineField({
      name: 'blurbSource',
      group: 'seo',
      title: 'Blurb Source',
      type: 'string',
      description:
        'The source of the blurb (e.g., Hyatt Regency Boston Harbor).',
      hidden: true,
    }),

    defineField({
      name: 'blurbUrl',
      group: 'seo',
      title: 'Blurb Source URL',
      type: 'url',
      description: 'The URL to the source of the blurb.',
      hidden: true,
    }),

    defineField({
      name: 'tip',
      group: 'verdict',
      title: 'Hotel Quick Tip',
      type: 'array',
      description:
        'Add a helpful tip for this hotel. Aim for 1 to 2 sentences (under 200 characters is ideal). Optional.',
      of: [{ type: 'block' }],
    }),

    defineField({ ...galleryField(...GALLERY_ARGS), group: 'photos' }),

    defineField({
      name: 'youtube',
      group: 'photos',
      title: 'Youtube URL (optional)',
      type: 'string',
      description: 'Youtube link is optional',
    }),

    // Hotel-specific rating system
    defineField({
      name: 'hotelRating',
      group: 'ratings',
      title: 'Hotel Ratings',
      description: 'Add a rating for each hotel section.',
      type: 'hotelRating',
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'internetSpeed',
      group: 'ratings',
      title: 'Internet Speed (legacy)',
      type: 'number',
      description: 'Legacy field, now stored inside hotelRating.internetSpeed. Kept for GROQ fallback.',
      hidden: true,
    }),

    defineField({
      name: 'roomAmenities',
      group: 'ratings',
      title: 'Room Amenities',
      description: 'A breakdown of the amenities in the room',
      type: 'roomAmenities',
    }),

    defineField({
      name: 'techRating',
      group: 'ratings',
      title: 'Technology in Hotel Room',
      description: 'What technology items were present in the hotel room?',
      type: 'techRating',
    }),

    defineField({ ...positivesField('hotel'), group: 'verdict' }),

    defineField({ ...negativesField('hotel'), group: 'verdict' }),

    defineField({ ...verdictField('hotel', 150), group: 'verdict' }),

    defineField({
      name: 'content',
      group: 'verdict',
      title: 'Content',
      description: 'Main article content about your hotel experience',
      type: 'array',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            {
              name: 'caption',
              type: 'string',
              title: 'Image Caption',
              description: 'This text will be displayed below the image',
            },
            {
              name: 'alt',
              type: 'string',
              title: 'Alternative Text',
              description: 'Important for SEO and accessibility',
              components: { input: AltTextGeneratorInput },
            },
          ],
        },
        {
          type: 'object',
          name: 'imageGroup',
          title: 'Image Grid',
          fields: [
            {
              name: 'images',
              type: 'array',
              title: 'Images',
              of: [{ type: 'image' }],
              // validation: (Rule) => Rule.min(2).max(6),
            },
          ],
        },
      ],
      // validation: (rule) => rule.required(),
    }),

    defineField({
      ...faqsField('Is breakfast included at Cross Hotel Sapporo?'),
      group: 'verdict',
    }),

    defineField({
      name: 'wouldReturn',
      group: 'verdict',
      title: 'Would You Return?',
      type: 'string',
      description: 'Your honest verdict on returning (optional)',
      options: {
        list: [
          { title: 'Yes, absolutely', value: 'yes' },
          { title: 'Yes, if prices drop', value: 'if_prices_drop' },
          { title: 'Maybe', value: 'maybe' },
          { title: 'No', value: 'no' },
        ],
        layout: 'radio',
      },
    }),

    defineField({
      name: 'priceTier',
      group: 'practical',
      title: 'Approximate Nightly Rate (at time of visit)',
      type: 'string',
      description:
        'Approximate cash rate per night, not points value (optional)',
      options: {
        list: [
          { title: 'Under $100/night', value: 'under_100' },
          { title: '$100 to $200/night', value: '100_200' },
          { title: '$200 to $350/night', value: '200_350' },
          { title: '$350 to $500/night', value: '350_500' },
          { title: '$500+/night', value: '500_plus' },
        ],
        layout: 'radio',
      },
    }),

    defineField({
      name: 'bestFor',
      group: 'verdict',
      title: 'Best For (traveler type)',
      type: 'array',
      description: 'Select all traveler types this hotel suits (optional)',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'Business Travel', value: 'business' },
          { title: 'Couples / Romance', value: 'couples' },
          { title: 'Families', value: 'families' },
          { title: 'Solo Travel', value: 'solo' },
          { title: 'Leisure / Vacation', value: 'leisure' },
          { title: 'Points Redemption', value: 'points' },
        ],
        layout: 'grid',
      },
    }),

    defineField({
      name: 'resortFee',
      group: 'practical',
      title: 'Resort Fee',
      description: 'Daily resort fee details (optional)',
      type: 'object',
      options: { collapsible: true, collapsed: false, columns: 2 },
      fields: [
        defineField({
          name: 'amount',
          title: 'Daily Fee ($)',
          type: 'number',
          description: 'Daily resort fee in USD (e.g. 45)',
        }),
        defineField({
          name: 'worthIt',
          title: 'Is the resort fee worth it?',
          type: 'string',
          options: {
            list: [
              { title: 'Yes', value: 'yes' },
              { title: 'Partially', value: 'partially' },
              { title: 'No', value: 'no' },
            ],
            layout: 'radio',
          },
        }),
        defineField({
          name: 'covers',
          title: 'What does it cover?',
          type: 'array',
          description:
            'Add each item the fee covers (e.g. WiFi, Parking, Beach Chairs)',
          of: [{ type: 'string' }],
          options: { layout: 'tags' },
        }),
      ],
    }),

    defineField({
      name: 'parking',
      group: 'practical',
      title: 'Parking',
      description: 'Parking options at this hotel (optional)',
      type: 'object',
      options: { collapsible: true, collapsed: false, columns: 2 },
      fields: [
        defineField({
          name: 'parkingType',
          title: 'Parking Type',
          type: 'string',
          options: {
            list: [
              { title: 'Valet', value: 'valet' },
              { title: 'Self-park', value: 'self_park' },
              { title: 'Street', value: 'street' },
              { title: 'None / No parking', value: 'none' },
            ],
            layout: 'radio',
          },
        }),
        defineField({
          name: 'dailyCost',
          title: 'Daily Parking Cost ($)',
          type: 'number',
          description: 'Daily parking cost in USD (leave blank if free or N/A)',
        }),
      ],
    }),

    defineField({
      name: 'breakfast',
      group: 'practical',
      title: 'Breakfast',
      type: 'string',
      description: 'Breakfast availability at this hotel (optional)',
      options: {
        list: [
          { title: 'Included with stay', value: 'included' },
          { title: 'Available for purchase', value: 'paid' },
          { title: 'Not available on-site', value: 'none' },
        ],
        layout: 'radio',
      },
    }),

    defineField({
      name: 'tags',
      group: 'seo',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        layout: 'tags',
      },
      description:
        'Add relevant tags for better searchability (e.g., business travel, family friendly, etc.)',
    }),

    defineField({
      name: 'nearestArena',
      group: 'seo',
      title: 'Nearest NBA Arena',
      type: 'reference',
      to: [{ type: 'arenas' }],
      description:
        'Optional: Link to the nearest NBA/WNBA arena for internal SEO linking.',
    }),

    defineField({
      name: 'publishedAt',
      group: 'seo',
      title: 'Publish Date / Scheduled Time',
      description:
        'Leave on "Publish now" to go live when you hit Publish, or pick a time to schedule it (Pacific time).',
      type: 'datetime',
      components: { input: PublishDateInput },
      validation: (rule) =>
        rule
          .custom((value) => {
            if (!value) return true
            if (new Date(value as string) > new Date()) {
              return `Scheduled: this post will not appear publicly until ${new Date(value as string).toLocaleDateString('en-US', { dateStyle: 'long' })}.`
            }
            return true
          })
          .warning(),
    }),

    defineField({
      name: 'revisits',
      group: 'revisits',
      title: 'Revisit History',
      description:
        'Log subsequent visits. Only fill in the rating categories that actually changed.',
      type: 'array',
      of: [
        {
          type: 'object',
          title: 'Revisit',
          options: { collapsible: true, collapsed: false },
          fields: [
            defineField({
              name: 'visitDate',
              title: 'Visit Date',
              type: 'datetime',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'summary',
              title: 'Summary',
              description:
                'One or two sentences shown in Visit History near the top of the page, e.g. "Back for 4 nights in Nov 2026. The 6th floor fixed the noise, but amenities slipped." The full story goes in What Changed? below.',
              type: 'text',
              rows: 2,
              validation: (rule) =>
                rule.max(200).warning('Keep it to one or two short sentences'),
            }),
            defineField({
              name: 'headline',
              title: 'Headline (optional)',
              description:
                'Added after the date in the full revisit section, e.g. "5.5 years later" shows as "Our Nov 2026 revisit: 5.5 years later".',
              type: 'string',
              validation: (rule) => rule.max(60),
            }),
            defineField({
              name: 'highlights',
              title: 'Quick facts (optional)',
              description:
                'Up to 3 short chips under the headline, e.g. "4 nights · Nov 26 to 30", "Room 0602, 6th floor", "$146 a night".',
              type: 'array',
              of: [{ type: 'string', validation: (rule) => rule.max(40) }],
              validation: (rule) => rule.max(3),
            }),
            defineField({
              name: 'notes',
              title: 'What Changed?',
              description:
                'The full revisit story. With a Summary filled in, this shows in its own section lower on the page.',
              type: 'array',
              of: [{ type: 'block' }],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'photos',
              title: 'Photos from this visit',
              description:
                'New photos taken on this revisit. They show in the revisit section and in "Show all photos" tagged with this visit\'s month, kept apart from the original photos.',
              type: 'array',
              of: [revisitPhotoItem(...GALLERY_ARGS)],
            }),
            // Optional details for a revisit in a different room. Each one
            // shows in the revisit section; leave blank when nothing changed.
            defineField({
              name: 'room',
              title: 'Room (optional)',
              description:
                'Fill in only if this visit was in a different room, e.g. "Presidential Suite | Room 1112". Shows as a "Different room" chip.',
              type: 'string',
              validation: (rule) => rule.max(45),
            }),
            defineField({
              name: 'internetSpeed',
              title: 'Internet Speed (Mbps, optional)',
              description:
                'Measured speed on this visit. Shows as a "Wi-Fi 30 to 110 Mbps" chip.',
              type: 'number',
              validation: (rule) => rule.min(0),
            }),
            defineField({
              ...positivesField('visit'),
              title: 'What we loved (optional)',
              validation: undefined,
            }),
            defineField({
              ...negativesField('visit'),
              title: "What we didn't like (optional)",
            }),
            defineField({
              name: 'youtube',
              title: 'Youtube URL (optional)',
              description:
                'A video from this visit. Shows in the revisit section.',
              type: 'string',
            }),
            defineField({
              name: 'techRating',
              title: 'Technology in the room (optional)',
              description: 'Only if this visit was in a different room.',
              type: 'techRating',
            }),
            defineField({
              // Keys must match the `hotelRating` object's field names exactly
              // (mixed case like Bed_Comfort is how the data is stored).
              name: 'ratingUpdates',
              title: 'Changed Ratings Only',
              description:
                'Leave blank for any category that did NOT change. Enter 0 to explicitly downgrade to 0.',
              type: 'object',
              options: { collapsible: true, collapsed: true, columns: 3 },
              fields: [
                {
                  name: 'Location',
                  title: 'Location',
                  type: 'number',
                  validation: (rule) => rule.min(0).max(10),
                },
                {
                  name: 'Bed_Comfort',
                  title: 'Bed Comfort',
                  type: 'number',
                  validation: (rule) => rule.min(0).max(10),
                },
                {
                  name: 'Service',
                  title: 'Service',
                  type: 'number',
                  validation: (rule) => rule.min(0).max(10),
                },
                {
                  name: 'Value',
                  title: 'Value',
                  type: 'number',
                  validation: (rule) => rule.min(0).max(10),
                },
                {
                  name: 'Room_Cleanliness',
                  title: 'Cleanliness',
                  type: 'number',
                  validation: (rule) => rule.min(0).max(10),
                },
                {
                  name: 'Room_Amenities',
                  title: 'Room Amenities',
                  type: 'number',
                  validation: (rule) => rule.min(0).max(10),
                },
                {
                  name: 'Internet_Speed',
                  title: 'Internet Speed',
                  type: 'number',
                  validation: (rule) => rule.min(0).max(10),
                },
                {
                  name: 'Gym',
                  title: 'Gym',
                  type: 'number',
                  validation: (rule) => rule.min(0).max(10),
                },
                {
                  name: 'Pool',
                  title: 'Pool',
                  type: 'number',
                  validation: (rule) => rule.min(0).max(10),
                },
              ],
            }),
          ],
          preview: {
            select: { date: 'visitDate' },
            prepare({ date }) {
              return {
                title: date
                  ? `Revisit: ${new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium' })}`
                  : 'Revisit: No date set',
              }
            },
          },
        },
      ],
    }),
    defineField({ ...archivedField, group: 'overview' }),
  ],

  preview: {
    select: {
      title: 'title',
      date: 'date',
      media: 'coverImage',
      heroMedia: 'heroPhotos.0.asset',
      location: 'location',
      category: 'category',
    },
    prepare({ title, media, heroMedia, date, location, category }) {
      const subtitles = [
        location && `📍 ${location}`,
        category && `🏨 ${category}`,
        date && `📅 ${format(parseISO(date), 'LLL d, yyyy')}`,
      ].filter(Boolean)

      return { title, media: media || heroMedia, subtitle: subtitles.join(' • ') }
    },
  },

  orderings: [
    {
      title: 'Date, New',
      name: 'dateDesc',
      by: [{ field: 'date', direction: 'desc' }],
    },
    {
      title: 'Date, Old',
      name: 'dateAsc',
      by: [{ field: 'date', direction: 'asc' }],
    },
    {
      title: 'Title, A-Z',
      name: 'titleAsc',
      by: [{ field: 'title', direction: 'asc' }],
    },
    {
      title: 'Category',
      name: 'categoryAsc',
      by: [{ field: 'category', direction: 'asc' }],
    },
  ],
})
