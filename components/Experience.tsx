"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

// "2024-01" -> "2024"
const year = (date: string) => date.slice(0, 4);

function dateRange(start: string, end?: string) {
  if (!end) return `${year(start)} to now`;
  return year(start) === year(end)
    ? year(start)
    : `${year(start)} to ${year(end)}`;
}

export default function Experience() {
  const jobs = useQuery(api.experience.listPublished);

  if (jobs === undefined) return <div className="h-64" aria-busy="true" />;
  if (jobs.length === 0) return null;

  return (
    <section id="experience" className="border-t border-line py-24">
      <div className="mx-auto max-w-280 px-6 sm:px-10">
        <div className="grid gap-8 md:grid-cols-[280px_1fr] md:gap-12">
          <h2 className="font-display text-4xl leading-[1.1] sm:text-[40px]">
            Experience
          </h2>

          <ul>
            {jobs.map((job) => (
              <li
                key={job._id}
                className="grid gap-3 border-b border-line py-6 first:pt-0 sm:grid-cols-[120px_48px_1fr] sm:gap-4"
              >
                <span className="text-[15px] text-soft">
                  {dateRange(job.startDate, job.endDate)}
                </span>

                {job.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={job.logoUrl}
                    alt={`${job.company} logo`}
                    className="size-12 rounded-full border border-line bg-paper object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="grid size-12 place-items-center rounded-full border border-line bg-paper font-display text-jac"
                  >
                    {job.company.charAt(0)}
                  </span>
                )}

                <div>
                  <h3 className="mb-1.5 font-display text-[22px] leading-[1.15]">
                    {job.role}, {job.company}
                  </h3>
                  <p className="max-w-[34em] text-soft">{job.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}