// "use client";

// import { useQuery } from "convex/react";
// import { api } from "@/convex/_generated/api";
// import HeroFlower from "./HeroFlower";

// export default function Hero() {
//   const hero = useQuery(api.hero.getPublished);

//   if (hero === undefined) return <div className="h-96" aria-busy="true" />;
//   if (hero === null) return null;

//   return (
//     <header className="mx-auto grid max-w-280 items-center gap-10 px-6 pb-20 pt-12 sm:px-10 md:pb-24 md:pt-20 lg:grid-cols-[1.15fr_0.85fr]">
//       <div>
//         <h1 className="font-display text-5xl leading-[1.1] tracking-tight sm:text-6xl lg:text-[76px]">
//           {hero.headline}
//         </h1>
//         <p className="mt-7 max-w-[30em] text-lg text-soft sm:text-xl">
//           {hero.intro}
//         </p>

//         <p className="mt-7 max-w-[34em] text-[15px] text-soft">
//           {hero.stats.map((s, i) => (
//             <span key={s.label}>
//               {i > 0 && (i === hero.stats.length - 1 ? ", and " : ", ")}
//               <b className="font-semibold text-ink">{s.value}</b> {s.label}
//             </span>
//           ))}
//           .
//         </p>

//         <div className="mt-9 flex flex-wrap gap-3.5">
//           <a
//             href="#work"
//             className="rounded-full border-[1.5px] border-ink bg-ink px-6 py-3.5 text-[15px] font-semibold text-petal hover:border-jac hover:bg-jac hover:text-paper"
//           >
//             See my work
//           </a>
//           {hero.cvUrl ? (
//             <a
//               href={hero.cvUrl}
//               target="_blank"
//               rel="noopener noreferrer"
//               className="rounded-full border-[1.5px] border-ink px-6 py-3.5 text-[15px] font-semibold hover:border-jac hover:bg-jac hover:text-paper"
//             >
//               Download CV
//             </a>
//           ) : (
//             <a
//               href="#contact"
//               className="rounded-full border-[1.5px] border-ink px-6 py-3.5 text-[15px] font-semibold hover:border-jac hover:bg-jac hover:text-paper"
//             >
//               Get in touch
//             </a>
//           )}
//         </div>
//       </div>

//       <HeroFlower className="mx-auto w-full max-w-sm lg:max-w-none" />
//     </header>
//   );
// }
"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import JacarandaTree from "./JacarandaTree";

export default function Hero() {
  const hero = useQuery(api.hero.getPublished);

  if (hero === undefined) return <div className="h-96" aria-busy="true" />;
  if (hero === null) return null;

  return (
    <header className="mx-auto grid max-w-280 items-center gap-10 px-6 pb-20 pt-12 sm:px-10 md:pb-24 md:pt-20 lg:grid-cols-[1.15fr_0.85fr]">
      <div>
        <h1 className="font-display text-5xl leading-[1.1] tracking-tight sm:text-6xl lg:text-[76px]">
          {hero.headline}
        </h1>
        <p className="mt-7 max-w-[30em] text-lg text-soft sm:text-xl">
          {hero.intro}
        </p>

        <p className="mt-7 max-w-[34em] text-[15px] text-soft">
          {hero.stats.map((s, i) => (
            <span key={s.label}>
              {i > 0 && (i === hero.stats.length - 1 ? ", and " : ", ")}
              <b className="font-semibold text-ink">{s.value}</b> {s.label}
            </span>
          ))}
          .
        </p>

        <div className="mt-9 flex flex-wrap gap-3.5">
          <a
            href="#work"
            className="rounded-full border-[1.5px] border-ink bg-ink px-6 py-3.5 text-[15px] font-semibold text-petal hover:border-jac hover:bg-jac hover:text-paper"
          >
            See my work
          </a>
          {hero.cvUrl ? (
            <a
              href={hero.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border-[1.5px] border-ink px-6 py-3.5 text-[15px] font-semibold hover:border-jac hover:bg-jac hover:text-paper"
            >
              Download CV
            </a>
          ) : (
            <a
              href="#contact"
              className="rounded-full border-[1.5px] border-ink px-6 py-3.5 text-[15px] font-semibold hover:border-jac hover:bg-jac hover:text-paper"
            >
              Get in touch
            </a>
          )}
        </div>
      </div>

      <JacarandaTree className="h-80 w-full lg:h-115" />
    </header>
  );
}