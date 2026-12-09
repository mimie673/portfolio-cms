"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function About() {
  const about = useQuery(api.about.getPublished);

  if (about === undefined) {
    return (
      <section id="about" className="mx-auto max-w-5xl px-6 py-16">
        <p className="text-gray-500">Loading...</p>
      </section>
    );
  }

  if (about === null) return null;

  return (
    <section id="about" className="mx-auto max-w-5xl px-6 py-16">
      <h2 className="text-3xl font-bold tracking-tight">About</h2>

      <div className="mt-8 grid gap-10 md:grid-cols-3">
        <div className="md:col-span-1">
          {about.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={about.photoUrl}
              alt="Profile photo"
              className="aspect-square w-full rounded-2xl object-cover"
            />
          ) : (
            <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-gray-100 text-sm text-gray-400">
              Photo coming soon
            </div>
          )}
        </div>

        <div className="space-y-4 text-lg text-gray-600 md:col-span-2">
          {about.paragraphs.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
      </div>
    </section>
  );
}