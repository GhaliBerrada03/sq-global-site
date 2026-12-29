/**
 * Public origin used for canonical URLs, hreflang links, the sitemap and
 * social sharing images. Set NEXT_PUBLIC_SITE_URL (e.g. https://example.ma)
 * in production; on Vercel the production domain is picked up automatically.
 */
function resolveSiteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

export const SITE_URL = resolveSiteUrl();
