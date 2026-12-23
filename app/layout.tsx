// import type { Metadata } from "next";
// import { Young_Serif, Figtree, Source_Serif_4 } from "next/font/google";
// import "./globals.css";
// import { ConvexClientProvider } from "./ConvexClientProvider";

// const youngSerif = Young_Serif({
//   weight: "400",
//   subsets: ["latin"],
//   variable: "--font-young-serif",
// });
// const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
// const sourceSerif = Source_Serif_4({
//   subsets: ["latin"],
//   variable: "--font-source-serif",
// });

// export const metadata: Metadata = {
//   title: "Mimie | Portfolio",
//   description: "My portfolio, powered by my own CMS",
// };

// export default function RootLayout({
//   children,
// }: Readonly<{ children: React.ReactNode }>) {
//   return (
//     <html lang="en">
//       <body
//         className={`${youngSerif.variable} ${figtree.variable} ${sourceSerif.variable} font-sans text-[17px] leading-relaxed antialiased`}
//       >
//         <ConvexClientProvider>{children}</ConvexClientProvider>
//       </body>
//     </html>
//   );
// }
import type { Metadata } from "next";
import { Suspense } from "react";
import { Young_Serif, Figtree, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { ConvexAuthNextjsServerProvider } from "@/lib/convexAuth";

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

export const metadata: Metadata = {
  title: "Mimie | Portfolio",
  description: "My portfolio, powered by my own CMS",
};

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