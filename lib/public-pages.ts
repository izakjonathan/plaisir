export const SEED_PRESENTATION_PATH = "/seed";

// Temporary public visibility switch. Keep forecasts and editor data intact.
export const FINANCIALS_VISIBLE = true;
export const EXPERIENCE_VISIBLE = true;
export const MENU_VISIBLE = true;
export function isPublicLinkVisible(href: string): boolean {
  const path = href.split(/[?#]/)[0].replace(/\/$/, '');
  if (!EXPERIENCE_VISIBLE && href.startsWith('/') && path === '') return false;
  return FINANCIALS_VISIBLE || (path !== '/financials' && path !== '/financials-v2');
}
