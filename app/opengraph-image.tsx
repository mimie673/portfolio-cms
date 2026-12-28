import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

export const alt = "Portfolio preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  // Read fresh data on every request instead of once at build time
  await connection();

  let name = "Portfolio";
  let headline = "";
  try {
    const hero = await fetchQuery(api.hero.getPublished);
    name = hero?.name ?? name;
    headline = (hero?.headline ?? "").slice(0, 110);
  } catch {
    // keep the plain fallback card
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#2A1A33",
          color: "#F6F2FB",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", fontSize: 36, color: "#C9B8EC" }}>
          {name}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: headline.length > 70 ? 56 : 72,
            lineHeight: 1.1,
            maxWidth: 980,
          }}
        >
          {headline}
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              width: 24,
              height: 24,
              borderRadius: 12,
              background: "#7B5EA7",
              marginRight: 16,
            }}
          />
          <div style={{ display: "flex", fontSize: 28, color: "#C9B8EC" }}>
            Portfolio
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}