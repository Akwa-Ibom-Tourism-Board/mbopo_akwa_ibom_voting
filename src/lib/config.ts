// The backend mounts every route under /api/v1 (see its src/app.ts) — this
// must include that prefix, e.g. http://localhost:3090/api/v1 in dev. This
// site only ever calls the backend's unauthenticated /public/* routes.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

// Google reCAPTCHA v2 site key (public). The voting site's domain must be
// allowed for this key in Google's console.
export const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY ?? "";
