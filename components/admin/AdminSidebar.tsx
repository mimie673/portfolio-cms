// "use client";

// import Link from "next/link";
// import { clearAdminSession } from "@/lib/adminSession";
// import { usePathname, useRouter } from "next/navigation";
// import { useQuery } from "convex/react";
// import { useAuthActions } from "@convex-dev/auth/react";
// import { api } from "@/convex/_generated/api";
// import { CONTENT_SECTIONS } from "@/lib/adminNav";

// function NavLink({
//   href,
//   label,
//   active,
// }: {
//   href: string;
//   label: string;
//   active: boolean;
// }) {
//   return (
//     <Link
//       href={href}
//       aria-current={active ? "page" : undefined}
//       className={`flex items-center justify-between rounded-[10px] px-3 py-2 ${
//         active ? "bg-petal font-semibold text-ink" : "hover:bg-[#3A2845]"
//       }`}
//     >
//       {label}
//     </Link>
//   );
// }

// export default function AdminSidebar() {
//   const pathname = usePathname();
//   const router = useRouter();
//   const { signOut } = useAuthActions();
//   const hero = useQuery(api.hero.getPublished);
//   const name = hero?.name ?? "Admin";

//   return (
//     <aside className="flex flex-col gap-1 bg-ink px-4.5 py-7 text-[#E7DFF2]">
//       <span className="px-3 pb-6 font-display text-xl text-petal">Studio</span>

//       <NavLink href="/admin" label="Overview" active={pathname === "/admin"} />

//       <span className="px-3 pb-1.5 pt-4.5 text-[13px] text-[#A897BC]">
//         Site content
//       </span>
//       {CONTENT_SECTIONS.map((s) => {
//         const href = `/admin/${s.slug}`;
//         return (
//           <NavLink
//             key={s.slug}
//             href={href}
//             label={s.label}
//             active={pathname === href}
//           />
//         );
//       })}

//       <div className="mt-6 flex items-center gap-2.5 border-t border-[#3A2845] p-3 pt-5 lg:mt-auto">
//         <span
//           aria-hidden="true"
//           className="grid size-8.5 place-items-center rounded-full bg-bloom font-semibold text-ink"
//         >
//           {name.charAt(0).toUpperCase()}
//         </span>
//         <div>
//           <div className="font-semibold text-white">{name}</div>
//           <button
//             onClick={async () => {
//               await signOut();
//               clearAdminSession();
//               router.push("/login");
//             }}
//             className="text-[13px] text-[#A897BC] hover:text-white"
//           >
//             Sign out
//           </button>
//         </div>
//       </div>
//     </aside>
//   );
// }
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";
import { CONTENT_SECTIONS } from "@/lib/adminNav";
import { clearAdminSession } from "@/lib/adminSession";

function NavLink({
  href,
  label,
  active,
  dot,
}: {
  href: string;
  label: string;
  active: boolean;
  dot?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center justify-between rounded-[10px] px-3 py-2 ${
        active ? "bg-petal font-semibold text-ink" : "hover:bg-[#3A2845]"
      }`}
    >
      {label}
      {dot && (
        <span
          title="Unpublished changes"
          className="size-2 self-center rounded-full bg-blush"
        />
      )}
    </Link>
  );
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuthActions();
  const hero = useQuery(api.hero.getPublished);
  const overview = useQuery(api.overview.sections);
  const name = hero?.name ?? "Admin";

  // Slugs of sections that have unpublished changes
  const pending = new Set(
    overview?.filter((o) => o.state !== "live").map((o) => o.slug)
  );

  return (
    <aside className="flex flex-col gap-1 bg-ink px-4.5 py-7 text-[#E7DFF2]">
      <span className="px-3 pb-6 font-display text-xl text-petal">Studio</span>

      <NavLink href="/admin" label="Overview" active={pathname === "/admin"} />

      <span className="px-3 pb-1.5 pt-4.5 text-[13px] text-[#A897BC]">
        Site content
      </span>
      {CONTENT_SECTIONS.map((s) => {
        const href = `/admin/${s.slug}`;
        return (
          <NavLink
            key={s.slug}
            href={href}
            label={s.label}
            active={pathname === href}
            dot={pending.has(s.slug)}
          />
        );
      })}

      <div className="mt-6 flex items-center gap-2.5 border-t border-[#3A2845] p-3 pt-5 lg:mt-auto">
        <span
          aria-hidden="true"
          className="grid size-8.5 place-items-center rounded-full bg-bloom font-semibold text-ink"
        >
          {name.charAt(0).toUpperCase()}
        </span>
        <div>
          <div className="font-semibold text-white">{name}</div>
          <button
            onClick={async () => {
              await signOut();
              clearAdminSession();
              router.push("/login");
            }}
            className="text-[13px] text-[#A897BC] hover:text-white"
          >
            Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}