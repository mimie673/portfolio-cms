// import Image from "next/image";

// // Fixed positions (no Math.random), so the server and browser agree
// const SPARKS = [
//   { left: "34%", top: "70%", delay: 0, big: false },
//   { left: "42%", top: "74%", delay: 1.2, big: true },
//   { left: "50%", top: "72%", delay: 2.4, big: false },
//   { left: "58%", top: "75%", delay: 0.6, big: true },
//   { left: "66%", top: "71%", delay: 3.1, big: false },
//   { left: "38%", top: "62%", delay: 4.2, big: false },
//   { left: "62%", top: "64%", delay: 1.8, big: true },
//   { left: "46%", top: "66%", delay: 3.8, big: false },
//   { left: "54%", top: "68%", delay: 5, big: false },
// ];

// export default function HeroFlower({ className }: { className?: string }) {
//   return (
//     <div
//       aria-hidden="true"
//       className={`relative aspect-square overflow-hidden rounded-[28px] bg-ink shadow-xl shadow-jac/20 ${className ?? ""}`}
//     >
//       <Image
//         src="/flower.jpeg"
//         alt=""
//         fill
//         priority
//         sizes="(min-width: 1024px) 40vw, 90vw"
//         className="flower-drift object-cover"
//       />

//       {/* soft glow where the flower sits */}
//       <div className="flower-glow pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,#C9B8EC_0%,transparent_45%)] mix-blend-screen" />

//       {/* sparkles rising from the pot */}
//       {SPARKS.map((s, i) => (
//         <span
//           key={i}
//           className={`flower-spark absolute rounded-full bg-paper opacity-0 ${
//             s.big ? "size-1.5" : "size-1"
//           }`}
//           style={{ left: s.left, top: s.top, animationDelay: `${s.delay}s` }}
//         />
//       ))}
//     </div>
//   );
// }