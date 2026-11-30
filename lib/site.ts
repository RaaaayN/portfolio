// Public address of the site, used for canonical URLs, the sitemap, social previews and structured data.
// NEXT_PUBLIC_SITE_URL overrides it (for example on a staging deployment).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://rayan-barreddine.fr").replace(/\/$/, "");
