// The public address of the site. Set NEXT_PUBLIC_SITE_URL in Vercel once you
// have a custom domain; until then it falls back to the Vercel address.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://portfolio-cms-theta-three.vercel.app"
).replace(/\/$/, "");