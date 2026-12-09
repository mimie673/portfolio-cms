"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function Credentials() {
  const credentials = useQuery(api.credential.listPublished);

  if (credentials === undefined) return <div className="h-64" aria-busy="true" />;
  if (credentials.length === 0) return null;

  const education = credentials.filter((c) => c.type === "education");
  const certifications = credentials.filter((c) => c.type === "certification");

  const columns = [
    { heading: "Education", items: education },
    { heading: "Certifications", items: certifications },
  ].filter((col) => col.items.length > 0);

  return (
    <section id="credentials" className="border-t border-line py-24">
      <div className="mx-auto max-w-280 px-6 sm:px-10">
        <div className="grid gap-8 md:grid-cols-[280px_1fr] md:gap-12">
          <h2 className="font-display text-4xl leading-[1.1] sm:text-[40px]">
            Credentials
          </h2>

          <div className="grid gap-10 sm:grid-cols-2 sm:gap-12">
            {columns.map((col) => (
              <div key={col.heading}>
                <h3 className="mb-2 text-base font-semibold text-jac">
                  {col.heading}
                </h3>
                <ul>
                  {col.items.map((c) => (
                    <li key={c._id} className="border-b border-line py-3.5">
                      {c.title}
                      <small className="block text-sm text-soft">
                        {c.institution}
                        {c.year ? `, ${c.year}` : ""}
                      </small>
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