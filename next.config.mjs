import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js'

/** @type {import('next').NextConfig} */
const config = {
  // Pin the project root: a stray package-lock.json in the home folder made
  // Turbopack pick the home folder as the root, and then the dev server missed
  // file changes until .next was deleted
  turbopack: {
    root: path.dirname(fileURLToPath(import.meta.url)),
  },

  //  staticPageGenerationTimeout: 140000,

  // Transpile ESM-only packages so webpack can handle their CJS/ESM interop correctly.
  // sanity-plugin-media: its ESM build does a named import from CJS react-dropzone,
  // which Node rejects when the package is externalized, bundling it through
  // webpack resolves the interop.
  transpilePackages: [
    '@heroicons/react',
    '@vercel/speed-insights',
    'sanity-plugin-media',
  ],

  // Enable the SWC compiler for styled-components (Fixes the Sanity Media Plugin error)
  compiler: {
    styledComponents: true,
  },

  images: {
    // Bypass Vercel's image optimization pipeline (Hobby plan: 1,000/month limit).
    // The custom loader builds each srcset width as a Sanity CDN URL, so resizing,
    // format negotiation (WebP/AVIF) and quality are all handled by Sanity, and
    // every `sizes` prop now actually picks the right width per device.
    // Non-Sanity images (local icons, YouTube thumbnails) use `unoptimized` per image.
    loader: 'custom',
    loaderFile: './lib/sanityImageLoader.ts',
    remotePatterns: [
      { hostname: 'cdn.sanity.io' },
      { hostname: 'source.unsplash.com' },
      { hostname: 'fakeimg.pl' },
      { hostname: 'i.ytimg.com' },
    ],
  },

  typescript: {
    // Set this to false if you want production builds to abort if there's type errors
    ignoreBuildErrors: process.env.VERCEL_ENV === 'production',
  },
  eslint: {
    // Set this to false if you want production builds to abort if there's lint errors
    ignoreDuringBuilds: process.env.VERCEL_ENV === 'production',
  },

  async redirects() {
    return [
      // The Our Top Picks pages now live on /hotels and /food as the ranked
      // favourites tab
      {
        source: '/top-hotel-picks',
        destination: '/hotels?type=favourites',
        permanent: true,
      },
      {
        source: '/top-restaurant-picks',
        destination: '/food?type=favourites',
        permanent: true,
      },
      // The Presidential Suite stay is now the Dec 2021 revisit on the main
      // Lake Tahoe review
      {
        source:
          '/hotel/hyatt-regency-lake-tahoe-resort-presidential-suite-review',
        destination:
          '/hotel/hyatt-regency-lake-tahoe-resort-spa-and-casino-review#revisit-2021-12-15',
        permanent: true,
      },
      // The Aug 2024 Georgetown Suite stay is now the revisit on the main
      // Park Hyatt Washington D.C. review
      {
        source: '/hotel/park-hyatt-washington-dc-review',
        destination:
          '/hotel/park-hyatt-washington-d-c-review#revisit-2024-08-17',
        permanent: true,
      },
      // The Oct 2023 City View stay is now the revisit on the main Park Hyatt
      // New York review
      {
        source: '/hotel/park-hyatt-nyc-hotel-review',
        destination: '/hotel/park-hyatt-new-york-review#revisit-2023-10-26',
        permanent: true,
      },
      // The May 2024 One Bedroom stay is now the revisit on the main
      // Crockfords Las Vegas review
      {
        source:
          '/hotel/crockford-west-las-vegas-lxr-hotels-and-resorts-one-bedroom-review',
        destination:
          '/hotel/crockfords-las-vegas-lxr-hotels-and-resorts-review#revisit-2024-05-13',
        permanent: true,
      },
    ]
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self'",
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
      {
        source: '/sitemap.xml',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=3600',
          },
        ],
      },
      {
        source: '/robots.txt',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400',
          },
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
}

// In `next dev` drop the year-long cache on /_next/static: dev chunk names stay
// the same between edits, so the browser kept running old code (hydration
// errors). NODE_ENV is not reliable here, the dev-server phase is.
export default function nextConfig(phase) {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return config
  return {
    ...config,
    async headers() {
      const all = await config.headers()
      return all.filter((rule) => rule.source !== '/_next/static/(.*)')
    },
  }
}
