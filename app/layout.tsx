import type { Metadata } from "next";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { Young_Serif, Figtree, Source_Serif_4 } from "next/font/google";
import { fetchQuery } from "convex/nextjs";
import "./globals.css";
import { api } from "@/convex/_generated/api";
import { ConvexAuthNextjsServerProvider } from "@/lib/convexAuth";
import { SITE_URL } from "@/lib/site";

const youngSerif = Young_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-young-serif",
});
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
});

// The lookup is cached for a few minutes. Convex's client uses a random value
// internally, and with Cache Components Next.js only allows that inside a cache.
async function getHeroForMetadata() {
  "use cache";
  cacheLife("minutes");

  try {
    return await fetchQuery(api.hero.getPublished);
  } catch {
    // If Convex can't be reached, fall back to plain text instead of failing the page
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getHeroForMetadata();

  const name = hero?.name ?? "Portfolio";
  const title = `${name} | Portfolio`;
  // Search results show about 160 characters, so cut the intro to fit
  const description = (
    hero?.intro ?? "A portfolio built with Next.js and Convex."
  ).slice(0, 160);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    openGraph: { title, description, type: "website", siteName: name },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${youngSerif.variable} ${figtree.variable} ${sourceSerif.variable} font-sans text-[17px] leading-relaxed antialiased`}
      >
        {/* The provider reads the auth cookies, so it must sit inside Suspense */}
        <Suspense>
          <ConvexAuthNextjsServerProvider>
            {children}
          </ConvexAuthNextjsServerProvider>
        </Suspense>
      </body>
    </html>
  );
}