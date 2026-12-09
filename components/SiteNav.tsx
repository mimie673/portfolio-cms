"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

const links = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export default function SiteNav() {
  const hero = useQuery(api.hero.getPublished);

  return (
    <nav className="mx-auto flex max-w-[1120px] items-center justify-between px-6 py-7 sm:px-10">
      <a href="#" className="font-display text-[22px]">
        {hero?.name ?? ""}
      </a>
      <ul className="flex gap-5 text-[15px] font-medium sm:gap-8">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} className="hover:text-jac">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}