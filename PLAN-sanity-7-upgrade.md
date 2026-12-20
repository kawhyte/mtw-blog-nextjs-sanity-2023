# PLAN: Sanity 3 to 7 upgrade

Written Dec 17 2026. Trial builds ran in throwaway copies; nothing in the project has changed.

## Recommendation

**Wait on the upgrade. Do the small security fix instead (PR A).**

| | PR A: security overrides | Full upgrade to Sanity 7 |
|---|---|---|
| Open alerts | Clears 25 of 34, including the critical one | Still 24 `npm audit` findings (2 high), including `tar` |
| App code changed | None | About 25 files in the trial, before any preview rewrite |
| Studio and preview | Same versions as today | Every custom input and preview needs retesting |
| JavaScript every public page loads | 131 kB, unchanged | 206 kB in the trial |

The upgrade does not fix the security emails, makes the public site heavier, and puts the Studio workflow at risk. There is no feature in it we need today.

## PR A: security overrides (do this)

Add to `overrides` in `package.json`, then run `npm install`:

```json
"tar": "^8.1.9",
"decompress": "npm:@xhmikosr/decompress@^11.1.4",
"brace-expansion@<1.1.21": "^1.1.21"
```

`decompress` has no fixed release, so this swaps in a maintained fork. Both it and `tar` are listed by Sanity's command line tools, but no code in the installed `@sanity/cli` or `@sanity/export` was found loading them.

Tested:
- Type check, lint and production build pass.
- Only these packages (and what they bring in) changed version.
- 103 of 107 browser files are identical to a build without the change. The first difference in each of the other 4 is webpack's internal module numbering.
- `npx sanity` starts. `tar` 8 creates an archive and the fork extracts it.

Left open (9 alerts): `i18next`, `zod`, `css-what` (3), `glob` (2), `minimatch` (2). Do not override `i18next` or `zod`: the first runs the Studio interface, the second runs inside the media plugin, and both would be forced across major versions. The rest are moderate and come from tooling.

## What the full upgrade involves

| Step | Result on Next 15.5.31 |
|---|---|
| Sanity 4, React 18 | Builds after small fixes |
| Sanity 4 or 5, React 19 | Builds. Shared JavaScript goes from 131 to about 195 kB, almost all in the React chunk |
| Sanity 6 | **Build fails**: Sanity imports `captureOwnerStack`, which React's production build lacks. It builds with a webpack setting that turns the error into a warning, or with Turbopack |
| Sanity 7 | Builds with the same webpack setting and one private Sanity import |

**These are build results only.** No upgraded Studio was opened, signed in to or used to edit, and Next 16 was not tried.

### Next 16
`next-sanity` 13, the only line that accepts Sanity 6 or 7, requires Next 16. `next-sanity` 11.6 accepts Next 15 with Sanity 4 or 5. We could avoid this by dropping `next-sanity`, which is a thin wrapper here, but then we own the webpack workaround above.

### What would hit this code

- **Live preview (highest risk).** `next-sanity/preview` was removed in version 10. `lib/sanity.preview.tsx` feeds 6 `components/Preview*.tsx` files and 12 pages. `@sanity/preview-kit` is a direct swap but is no longer actively developed, and its types clash with Sanity 6's client. Sanity's recommended replacement is documented for the App Router; this site uses the Pages Router.
- **Dashes while typing.** Sanity 5 turns on smart typography, which changes double hyphens into dashes. Turn it off, since the site avoids em dashes.
- **Cruise inputs.** `useDocumentOperation` becomes a private API in 7. `plugins/CruiseSelectInputs.tsx:19` uses it to fill other fields, and `plugins/ItineraryFillerInput.tsx` depends on it. Rewrite with `useClient`.
- **Structure imports.** `sanity/desk` and `deskTool` are gone in 7: `sanity.config.ts`, `plugins/archive.ts`, `gearLists.ts`, `settings.ts`, `previewPane/index.tsx`. Update any `/studio/desk` bookmarks.
- **Studio search.** Sanity 6 changes ranking and results. `search.strategy: 'groqLegacy'` restores the old behavior.
- **Schedules.** Sanity 7 removes the built-in Schedules tool and Schedule action. Our own `plugins/scheduledBadge.ts` is separate and stays.
- **Undeclared packages.** `satori`, `@sanity/ui`, `@sanity/icons`, `@sanity/client` and `@sanity/asset-utils` are imported but not in `package.json`. During the trial `satori` moved and broke the build.
- **React 19 types.** `components/SearchBox.tsx`, `ProConList.tsx`, `RoomTech.tsx`.
- **Sanity UI 3.** `plugins/MbpsInternetInput.tsx:54`: Badge `size` becomes `fontSize`.
- **Sanity 6 types.** `tsconfig.json` needs `moduleResolution: "bundler"`. Keep `@sanity/icons` on 3; version 5 moves every icon import.
- **Unused.** `@headlessui/react` has no imports and blocks React 19. `schemas/recommendationListType.ts` is not registered and fails on 7. Remove both.

## If we do upgrade later

One PR at a time, each tested in Studio before the next:

1. **Prep, Sanity 3.** Declare the missing packages, move `sanity/desk` to `sanity/structure`, remove unused items.
2. **Preview.** Choose and build the replacement for `next-sanity/preview`. Stop here if it is not as good as today.
3. **Sanity 4**, with Sanity UI 3 and Unsplash plugin 5.0.1. Still React 18.
4. **React 19.** Needs a clean install; npm refused an in-place one. Measure page weight and decide whether to continue.
5. **Sanity 5**, smart typography off, media plugin 6.6.7, Unsplash plugin 7.0.33.
6. **Next 16**, as its own project with its own plan.
7. **Sanity 6**, then **7** in a separate PR, using `npx sanity@latest codemod studio-v7`.

Raise the limits in `.github/dependabot.yml` with each step.

### Test list for each PR

Type check, lint and build, then `npm start` and `localhost:3000/studio`, with Kenny signed in. Vercel preview links do not work for Studio. Use a throwaway draft and never publish test content.

- Lists: All, Published, Not Published Yet, Archived, gear lists
- Edit a draft: hotel, food, cruise, guide, arena
- Cruise line and ship dropdowns fill the title and tier; itinerary filler
- AI buttons: alt text, caption, SEO excerpt, verdict, FAQ, summary
- Fetch Game, ship facts, internet speed, publish date
- Photo upload, media library, Unsplash picker
- Preview tab and Open preview for each type, with live updates while typing
- Archive and unarchive; Settings share image preview
- Public pages, menu viewer, search

**Rollback:** revert that step's PR. The official guides describe schemas and content APIs as unchanged in 5, 6 and 7, so content needs no migration.

## When to look again

- Sanity announces an end date for Studio 3, or something in Studio stops working
- A serious alert affects the public site or the Studio in the browser
- We move to Next 16 for another reason
- A newer Studio feature is worth the work

## Sources

[v3 to v4](https://www.sanity.io/docs/help/v3-to-v4), [v4 to v5](https://www.sanity.io/docs/help/v4-to-v5), [v5 to v6](https://www.sanity.io/docs/help/v5-to-v6), [v6 to v7](https://www.sanity.io/docs/help/v6-to-v7), [v7 API changes](https://www.sanity.io/docs/help/v6-to-v7-api-changes), [next-sanity guides](https://github.com/sanity-io/next-sanity/tree/main/packages/next-sanity)
