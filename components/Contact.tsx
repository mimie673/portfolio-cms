"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";

export default function Contact() {
  const contact = useQuery(api.contact.getPublished);
  const hero = useQuery(api.hero.getPublished);

  if (contact === undefined) return <div className="h-96" aria-busy="true" />;
  if (contact === null) return null;

  return (
    <>
      <section
        id="contact"
        className="rounded-t-[40px] bg-ink py-24 text-petal md:py-32"
      >
        <div className="mx-auto max-w-280 px-6 sm:px-10">
          <h2 className="max-w-[12em] font-display text-4xl leading-[1.1] sm:text-5xl md:text-[64px]">
            {contact.heading ?? "Have something worth building? Let's talk."}
          </h2>

          {contact.blurb && (
            <p className="mt-5 max-w-[30em] text-bloom">{contact.blurb}</p>
          )}

          <a
            href={`mailto:${contact.email}`}
            className="mt-9 inline-block break-words font-display text-2xl text-bloom underline underline-offset-8 hover:text-paper sm:text-4xl"
          >
            {contact.email}
          </a>

          {contact.socialLinks.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-x-7 gap-y-3 font-medium">
              {contact.socialLinks.map((s) => (
                <li key={s.platform}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-bloom"
                  >
                    {s.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

     <footer className="bg-ink pb-10 text-sm text-bloom">
  <div className="mx-auto flex max-w-280 flex-wrap items-center justify-between gap-3 px-6 sm:px-10">
    <p>
      © {new Date().getFullYear()} {hero?.name ?? ""}. Content managed with my
      own CMS.
    </p>
    <Link
      href="/login"
      className="rounded-full border border-bloom/40 px-4 py-1.5 font-medium hover:border-bloom hover:text-paper"
    >
      Admin
    </Link>
  </div>
</footer>
    </>
  );
}