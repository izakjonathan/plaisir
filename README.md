# Plaisir

A Next.js hospitality concept website with an editorial Experience, the business Story, two investor views and a mobile content editor.

## Develop and verify

```sh
npm ci
npm run dev
npm run check
```

`check` runs TypeScript, automated tests and a production build. It does not run lint or browser E2E checks; neither is configured. Run the production build with `npm start`. Use a Node release supported by Next.js 16 and the existing npm lockfile.

## Project authority

Read [the project guide](docs/plaisir-project.md) and [development constitution](docs/development-constitution.md) before changes. GitHub `izakjonathan/plaisir` main is authoritative and deploys to the existing Vercel project at https://plaisir-nu.vercel.app. ZIPs and historical documents are supplemental.

## Routes

- `/`: The Experience.
- `/investors`: The Story.
- `/financials`: investor overview.
- `/financials-v2`: detailed investor forecast dashboard.
- `/admin`: content editor, protected by the same shared website password.

Both financial routes use `lib/investor-forecast.ts` and the issued documents in `public/forecasts`. Historical deck/calculation modules retain provenance and tests; they are not the live financial model. Preserve source assumptions and reconciliation tests. The venue remains a concept; investment terms are unconfirmed.

## Brand, motion and content

Agilera headings and Bricolage Grotesque supporting text are self-hosted. Published editor settings control the two brand colors, grain and global image overlay strength; individual photographs can override the overlay. Legacy defaults are #263D32 and #D8B15B. Bottle artwork is vector, with subtle reverse parallax. Headings reveal by measured line. System reduced motion remains respected.

The home splash waits for assets, animates its photograph and separate brand marks, then hands over to the hero. It normally runs once per tab; `?intro=replay` supports review. Draft preview skips the public intro. Floating header controls adapt to photographs and section surfaces; financial views have their dedicated treatment.

Neon stores draft, published and previous content with revision checks. Private Vercel Blob stores processed uploads; published content is not changed by code releases. See [editor setup and behavior](docs/content-editor.md). Legacy Numbers controls are removed from the editor; their registered IDs remain only for saved-document compatibility.

## Current review and limits

See [0.4.15 audit](docs/audit-0.4.15.md) for corrections, constitution applicability and unresolved editorial/verification work. Release notes in `docs/release-*.md` describe their own historical versions. Desktop checks do not establish physical iPhone/Safari behavior, native upload-picker behavior or a full responsive/accessibility certification.

## Private website access

Set `SITE_PASSWORD` to a cryptographically generated value of at least 20 characters in Vercel Production and Preview, then redeploy. Keep it out of Git and client code. `/login` accepts the shared password and issues a signed, HttpOnly, SameSite cookie lasting seven days. `/login` also provides logout. Rotating the environment variable and redeploying invalidates existing sessions. Missing configuration fails closed.

The full Experience, navigation, Story, financial pages and seed presentation are restored behind this gate. The same password permits content editing at `/admin`; share it only with trusted collaborators. All documents and media require the session. Private images use browser requests, because Next's image optimizer does not forward the visitor's cookie. Published Neon content and forecast documents are retained unchanged. Existing Vercel authentication continues to protect historical deployment URLs.
