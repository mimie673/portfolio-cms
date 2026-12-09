"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function Work() {
  const projects = useQuery(api.projects.listPublished);

  if (projects === undefined) return <div className="h-96" aria-busy="true" />;
  if (projects.length === 0) return null;

  return (
    <section id="work" className="border-t border-line py-24">
      <div className="mx-auto max-w-280 px-6 sm:px-10">
        <div className="grid gap-4 md:grid-cols-[280px_1fr] md:gap-12">
          <h2 className="font-display text-4xl leading-[1.1] sm:text-[40px]">
            Selected work
          </h2>
          <p className="max-w-[30em] text-lg text-soft sm:text-xl">
            A few projects I'm proud of, each one built with real users in mind.
          </p>
        </div>

        <div className="mt-8">
          {projects.map((p, i) => (
            <article
              key={p._id}
              className={`grid items-center gap-8 py-10 md:grid-cols-2 md:gap-12 ${
                i > 0 ? "border-t border-dashed border-line" : ""
              }`}
            >
              <div className={i % 2 === 1 ? "md:order-2" : ""}>
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.imageUrl}
                    alt={p.imageAlt ?? p.title}
                    className="aspect-4/3 w-full rounded-[18px] border border-line object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex aspect-4/3 w-full flex-col gap-2.5 rounded-[18px] border border-line bg-paper p-4"
                  >
                    <div className="h-3 w-2/5 rounded-md bg-line" />
                    <div className="flex-1 rounded-[10px] bg-bloom" />
                    <div className="h-3 w-3/5 rounded-md bg-line" />
                  </div>
                )}
              </div>

              <div>
                {p.tag && (
                  <span className="text-sm font-semibold text-leaf">
                    {p.tag}
                  </span>
                )}
                <h3 className="mb-3 mt-2 font-display text-[28px] leading-[1.1] sm:text-[32px]">
                  {p.title}
                </h3>
                <p className="max-w-[28em] text-soft">{p.blurb}</p>

                <ul className="my-5 flex flex-wrap gap-2">
                  {p.techStack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border border-line bg-paper px-3 py-1 text-[13px]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>

                {p.liveUrl && (
                  <a
                    href={p.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-jac underline underline-offset-4"
                  >
                    Visit the live site
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}