import { BoltIcon } from '@sanity/icons'
import { format, parseISO } from 'date-fns'
import { defineField, defineType } from 'sanity'

import { AltTextGeneratorInput } from '../plugins/AltTextGeneratorInput'
import { CaptionGeneratorInput } from '../plugins/CaptionGeneratorInput'
import { GuideSummaryGeneratorInput } from '../plugins/GuideSummaryGeneratorInput'
import { PublishDateInput } from '../plugins/PublishDateInput'
import { archivedField, faqsField } from './sharedReviewFields'

/**
 * This is the schema definition for a travel guide.
 * Independent from the complex post document type.
 */

export default defineType({
  name: 'guide',
  title: 'Travel Guide',
  icon: BoltIcon,
  type: 'document',

  groups: [
    { name: 'overview', title: 'Overview', default: true },
    { name: 'content', title: 'Content' },
    { name: 'photos', title: 'Photos' },
    { name: 'seo', title: 'SEO & Publish' }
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
      title: 'Story/Guide Date',
      type: 'datetime',
      description:
        'When this story/guide was written or when the trip occurred',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'coverImage',
      group: 'photos',
      title: 'Main Image',
      type: 'image',
      description:
        'Main image, used on listing cards and the guide hero. Upload at 2400 × 1600 px (3:2 landscape). Keep the subject centred; the guide banner trims a little off the top and bottom. WebP 85% or JPEG 88% quality.',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alt Text (important for SEO)',
          description: 'Describe the image for accessibility and SEO.',
          components: { input: AltTextGeneratorInput },
        }),
      ],
    }),

    defineField({
      name: 'category',
      group: 'overview',
      title: 'Category',
      type: 'string',
      options: {
        list: [
          { title: 'City Guide', value: 'city' },
          { title: 'Travel Tips', value: 'tips' },
          { title: 'Transportation', value: 'transport' },
          { title: 'Culture & History', value: 'culture' },
          { title: 'Adventure', value: 'adventure' },
          { title: 'Family Travel', value: 'family' },
          { title: 'Budget Travel', value: 'budget' },
          { title: 'Luxury Travel', value: 'luxury' },
        ],
        layout: 'dropdown',
      },
      description: 'Optional category for better organization',
    }),

    defineField({
      name: 'location',
      group: 'overview',
      title: 'Location (City / Region)',
      type: 'string',
      description:
        'City or region this guide covers, e.g. "Dallas, TX" or "Miami, FL". Used for local SEO signals. It helps Google understand the geographic focus.',
      placeholder: 'e.g. Dallas, TX',
    }),

    defineField({
      name: 'summary',
      group: 'overview',
      title: 'Summary / Meta Description',
      type: 'text',
      rows: 3,
      description:
        'Short summary shown on listing cards and used as the SEO meta description (max 160 chars). Ideal: 120 to 155 chars.',
      validation: (rule) => rule.max(160),
      components: { input: GuideSummaryGeneratorInput },
    }),

    defineField({
      name: 'content',
      group: 'content',
      title: 'Content',
      type: 'array',
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'H2', value: 'h2' },
            { title: 'H3', value: 'h3' },
            { title: 'Quote', value: 'blockquote' },
          ],
          marks: {
            decorators: [
              { title: 'Strong', value: 'strong' },
              { title: 'Emphasis', value: 'em' },
              { title: 'Underline', value: 'underline' },
            ],
            annotations: [
              {
                title: 'URL',
                name: 'link',
                type: 'object',
                fields: [
                  {
                    title: 'URL',
                    name: 'href',
                    type: 'url',
                  },
                ],
              },
            ],
          },
        },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            {
              name: 'caption',
              type: 'string',
              title: 'Caption',
              components: { input: CaptionGeneratorInput },
            },
            {
              name: 'alt',
              type: 'string',
              title: 'Alt Text (important for SEO)',
              components: { input: AltTextGeneratorInput },
            },
          ],
        },
        {
          type: 'object',
          name: 'imageGroup',
          title: 'Image Grid (2 to 4 side-by-side)',
          fields: [
            {
              name: 'layout',
              type: 'string',
              title: 'Grid Layout',
              options: {
                list: [
                  { title: '2 Columns', value: '2-col' },
                  { title: '3 Columns', value: '3-col' },
                  { title: '4 Columns', value: '4-col' },
                ],
                layout: 'radio',
              },
              initialValue: '2-col',
              validation: (rule) => rule.required(),
            },
            {
              name: 'images',
              type: 'array',
              title: 'Images',
              of: [
                {
                  type: 'image',
                  options: { hotspot: true },
                  fields: [
                    {
                      name: 'alt',
                      type: 'string',
                      title: 'Alt Text (required for SEO)',
                      validation: (rule) => rule.required(),
                      components: { input: AltTextGeneratorInput },
                    },
                    {
                      name: 'caption',
                      type: 'string',
                      title: 'Caption',
                      components: { input: CaptionGeneratorInput },
                    },
                  ],
                },
              ],
              validation: (rule) => rule.min(2).max(4),
            },
          ],
        },
        {
          type: 'object',
          name: 'videoEmbed',
          title: 'Video Embed (YouTube)',
          fields: [
            {
              name: 'url',
              type: 'url',
              title: 'YouTube URL',
              validation: (rule) => rule.required(),
            },
            {
              name: 'title',
              type: 'string',
              title: 'Video Title (used for SEO structured data)',
            },
            {
              name: 'caption',
              type: 'string',
              title: 'Caption (shown below the video)',
            },
          ],
        },
        {
          type: 'object',
          name: 'mediaWithText',
          title: 'Image + Text Side by Side',
          fields: [
            {
              name: 'image',
              type: 'image',
              title: 'Image',
              options: { hotspot: true },
              fields: [
                {
                  name: 'alt',
                  type: 'string',
                  title: 'Alt Text (required for SEO)',
                  validation: (rule) => rule.required(),
                  components: { input: AltTextGeneratorInput },
                },
              ],
            },
            {
              name: 'text',
              type: 'array',
              title: 'Text Content',
              of: [{ type: 'block' }],
            },
            {
              name: 'imagePosition',
              type: 'string',
              title: 'Image Position',
              options: {
                list: [
                  { title: 'Image on Left', value: 'left' },
                  { title: 'Image on Right', value: 'right' },
                ],
                layout: 'radio',
              },
              initialValue: 'left',
            },
          ],
        },
        {
          type: 'object',
          name: 'callout',
          title: 'Callout Box (Tip / Warning / Info)',
          fields: [
            {
              name: 'type',
              type: 'string',
              title: 'Box Type',
              options: {
                list: [
                  { title: 'Tip', value: 'tip' },
                  { title: 'Warning', value: 'warning' },
                  { title: 'Info', value: 'info' },
                  { title: 'Highlight', value: 'highlight' },
                ],
                layout: 'radio',
              },
              initialValue: 'tip',
            },
            {
              name: 'text',
              type: 'array',
              title: 'Content',
              of: [{ type: 'block' }],
            },
          ],
        },
      ],
      validation: (rule) => rule.required(),
    }),

    defineField({
      ...faqsField('How many days do you need in Sapporo?'),
      group: 'content',
    }),

    defineField({
      name: 'gallery',
      group: 'photos',
      title: 'Photo Gallery',
      type: 'array',
      description:
        'Photo gallery: upload each photo at its natural crop, max 1600 px on the longest edge. WebP 85% or JPEG 88% quality. Any aspect ratio is fine.',
      of: [
        {
          type: 'image',
          options: {
            hotspot: true,
          },
          fields: [
            {
              name: 'alt',
              type: 'string',
              title: 'Alternative text',
              components: { input: AltTextGeneratorInput },
            },
          ],
        },
      ],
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
      description: 'Add relevant tags for better searchability',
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
    defineField({ ...archivedField, group: 'overview' }),
  ],

  preview: {
    select: {
      title: 'title',
      date: 'date',
      media: 'coverImage',
      category: 'category',
    },
    prepare({ title, media, date, category }) {
      const subtitles = [
        category && `Category: ${category}`,
        date && `📅 ${format(parseISO(date), 'LLL d, yyyy')}`,
      ].filter(Boolean)

      return { title, media, subtitle: subtitles.join(' • ') }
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
  ],
})
