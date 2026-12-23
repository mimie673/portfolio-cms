// "use client";

// import { useAuthActions } from "@convex-dev/auth/react";
// import { useRouter } from "next/navigation";

// export default function AdminHome() {
//   const { signOut } = useAuthActions();
//   const router = useRouter();

//   return (
//     <main className="mx-auto max-w-2xl p-10">
//       <h1 className="font-display text-4xl">You&apos;re signed in</h1>
//       <p className="mt-3 text-soft">Mimi's dashboard.</p>
//       <button
//         onClick={async () => {
//           await signOut();
//           router.push("/login");
//         }}
//         className="mt-6 rounded-full border-[1.5px] border-ink px-5 py-2.5 font-semibold hover:bg-jac hover:text-paper"
//       >
//         Sign out
//       </button>
//     </main>
//   );
// }
import Link from "next/link";
import { CONTENT_SECTIONS } from "@/lib/adminNav";

export default function AdminOverview() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Overview</h1>
          <p className="mt-1 text-soft">Here&apos;s where your site stands.</p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="rounded-full border-[1.5px] border-ink px-4.5 py-2.5 text-sm font-semibold hover:border-jac hover:bg-jac hover:text-white"
        >
          View site
        </Link>
      </div>

      <section className="mt-8 rounded-[20px] border border-line bg-paper p-6">
        <h2 className="mb-3 font-display text-[22px]">Site sections</h2>
        <ul>
          {CONTENT_SECTIONS.map((s) => (
            <li
              key={s.slug}
              className="grid grid-cols-[1fr_auto] items-center gap-4 border-t border-line py-3"
            >
              <span className="font-semibold">{s.label}</span>
              <Link
                href={`/admin/${s.slug}`}
                className="text-sm font-semibold text-jac"
              >
                Edit
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}