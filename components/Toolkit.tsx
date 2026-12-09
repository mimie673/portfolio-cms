"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function Toolkit() {
  const skills = useQuery(api.skills.listPublished);

  if (skills === undefined) return <div className="h-64" aria-busy="true" />;
  if (skills.length === 0) return null;

  // Group skills by category, keeping the order they first appear in
  const groups = new Map<string, string[]>();
  for (const skill of skills) {
    const names = groups.get(skill.category) ?? [];
    names.push(skill.name);
    groups.set(skill.category, names);
  }

  return (
    <section id="toolkit" className="border-t border-line py-24">
      <div className="mx-auto max-w-280 px-6 sm:px-10">
        <div className="grid gap-8 md:grid-cols-[280px_1fr] md:gap-12">
          <h2 className="font-display text-4xl leading-[1.1] sm:text-[40px]">
            Toolkit
          </h2>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {[...groups.entries()].map(([category, names]) => (
              <div key={category}>
                <h3 className="mb-3 text-base font-semibold text-jac">
                  {category}
                </h3>
                <ul>
                  {names.map((name) => (
                    <li key={name} className="border-b border-line py-2">
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}