# 0.7.1 — Restore the private website

The prior production source deliberately replaced public routes with a coming-soon response and disabled Experience, financial pages and navigation. Restore those switches and require a shared password before every site route, editor endpoint, uploaded image and forecast download. Login uses a standalone response so published content and editor data are never embedded in the unauthenticated page.

The server stores SITE_PASSWORD as a sensitive Vercel environment variable. A seven-day signed HttpOnly cookie is verified on each protected request; password rotation revokes it. Login and logout require a same-origin POST. Responses are private and non-indexable. The password also authorizes editing. Image optimization is disabled so protected images are fetched with the browser's session cookie. No content or financial assumptions are changed. Next.js is upgraded from 16.4.2 to 16.5.1 to address the framework security advisories reported by the production build.

Validation: npm run check (TypeScript, automated tests and production build), plus HTTP login/logout and protected-route checks. Physical iOS Safari validation is unavailable.

Rollback: restore the prior commit to return to the coming-soon site. Leave the password environment variable in place. Do not remove the authentication gate while the full site is published.
