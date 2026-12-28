// Countries we've visited, shown as flags on the homepage (a sample of
// COUNTRIES_VISITED in HomeAboutGear.tsx). SVGs live in public/flags/<code>.svg
// (from the MIT-licensed country-flag-icons package). Each flag opens our
// reviews there: a site search for the country name, which matches review
// locations like "Tokyo, Japan". US and Canadian ones are stored by state or
// province ("Chicago, IL"); lib/countrySearch.ts finds those.
export const FLAGS: { code: string; name: string }[] = [
  { code: 'us', name: 'United States' },
  { code: 'jm', name: 'Jamaica' },
  { code: 'jp', name: 'Japan' },
  { code: 'sg', name: 'Singapore' },
  { code: 'id', name: 'Indonesia' },
  { code: 'ca', name: 'Canada' },
  { code: 'mx', name: 'Mexico' },
  { code: 'gb', name: 'United Kingdom' },
  { code: 'fr', name: 'France' },
  { code: 'nl', name: 'Netherlands' },
  { code: 'dk', name: 'Denmark' },
  { code: 'se', name: 'Sweden' },
  { code: 'fi', name: 'Finland' },
]

const FLAG_NAMES = new Set(FLAGS.map((flag) => flag.name.toLowerCase()))

/** Is the whole search just one of these countries ("Singapore")? */
export const isFlagCountry = (query: string) =>
  FLAG_NAMES.has(query.trim().toLowerCase())
