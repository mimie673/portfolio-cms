"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function Hero() {
  const hero = useQuery(api.hero.getPublished);

  if (hero === undefined) {
    return (
      <section className="mx-auto max-w-5xl px-6 py-24">
        <p className="text-gray-500">Loading...</p>
      </section>
    );
  }

  if (hero === null) return null;

  return (
    <section className="mx-auto max-w-5xl px-6 py-24">
      <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
        {hero.name}
      </h1>
      <p className="mt-4 text-xl font-medium text-indigo-600 sm:text-2xl">
        {hero.headline}
      </p>
      <p className="mt-6 max-w-2xl text-lg text-gray-600">{hero.intro}</p>

      <ul className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3">
        {hero.stats.map((stat) => (
          <li
            key={stat.label}
            className="rounded-xl border border-gray-200 p-5"
          >
            <p className="text-3xl font-bold">{stat.value}</p>
            <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}