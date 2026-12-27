"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EditorFrame, { dashedButtonClass, inputClass } from "./EditorFrame";

type Link = { platform: string; url: string };
type Fields = {
  email: string;
  heading: string;
  blurb: string;
  socialLinks: Link[];
};

const EMPTY: Fields = { email: "", heading: "", blurb: "", socialLinks: [] };

export default function ContactEditor() {
  const data = useQuery(api.contact.getDraft);
  if (data === undefined) return <p className="text-soft">Loading…</p>;

  const d = data.draft;
  const initial: Fields = d
    ? {
        email: d.email,
        heading: d.heading ?? "",
        blurb: d.blurb ?? "",
        socialLinks: d.socialLinks,
      }
    : EMPTY;

  return (
    <ContactForm
      initial={initial}
      published={data.published}
      hasChanges={data.hasChanges}
    />
  );
}

function ContactForm({
  initial,
  published,
  hasChanges,
}: {
  initial: Fields;
  published: boolean;
  hasChanges: boolean;
}) {
  const saveDraft = useMutation(api.contact.saveDraft);
  const publish = useMutation(api.contact.publish);

  const [fields, setFields] = useState<Fields>(initial);
  const [saved, setSaved] = useState<Fields>(initial);
  const dirty = JSON.stringify(fields) !== JSON.stringify(saved);

  function setLink(i: number, key: keyof Link, value: string) {
    setFields((f) => ({
      ...f,
      socialLinks: f.socialLinks.map((l, j) =>
        j === i ? { ...l, [key]: value } : l
      ),
    }));
  }

  return (
    <EditorFrame
      dirty={dirty}
      published={published}
      hasChanges={hasChanges}
      onSave={async () => {
        await saveDraft({ content: fields });
        setSaved(fields);
      }}
      onPublish={() => publish()}
    >
      <label className="mb-5 grid gap-1.5 text-sm font-semibold">
        Heading
        <span className="text-[13px] font-normal text-soft">
          Leave empty to use &quot;Have something worth building? Let&apos;s
          talk.&quot;
        </span>
        <input
          className={inputClass}
          value={fields.heading}
          onChange={(e) => setFields({ ...fields, heading: e.target.value })}
        />
      </label>

      <label className="mb-5 grid gap-1.5 text-sm font-semibold">
        Short message
        <textarea
          rows={3}
          className={inputClass}
          value={fields.blurb}
          onChange={(e) => setFields({ ...fields, blurb: e.target.value })}
        />
      </label>

      <label className="mb-5 grid gap-1.5 text-sm font-semibold">
        Email
        <input
          type="email"
          className={inputClass}
          value={fields.email}
          onChange={(e) => setFields({ ...fields, email: e.target.value })}
        />
      </label>

      <fieldset className="mb-6">
        <legend className="text-sm font-semibold">Social links</legend>
        <p className="mb-3 text-[13px] text-soft">
          Addresses must start with https://
        </p>

        {fields.socialLinks.map((l, i) => (
          <div key={i} className="mb-2.5 grid grid-cols-[1fr_2fr_auto] gap-2.5">
            <input
              aria-label={`Link ${i + 1} name`}
              placeholder="LinkedIn"
              className={inputClass}
              value={l.platform}
              onChange={(e) => setLink(i, "platform", e.target.value)}
            />
            <input
              aria-label={`Link ${i + 1} address`}
              placeholder="https://linkedin.com/in/..."
              className={inputClass}
              value={l.url}
              onChange={(e) => setLink(i, "url", e.target.value)}
            />
            <button
              type="button"
              aria-label={`Remove link ${i + 1}`}
              onClick={() =>
                setFields((f) => ({
                  ...f,
                  socialLinks: f.socialLinks.filter((_, j) => j !== i),
                }))
              }
              className="px-2 text-xl text-soft hover:text-[#9A3B2D]"
            >
              ×
            </button>
          </div>
        ))}

        {fields.socialLinks.length < 8 && (
          <button
            type="button"
            className={dashedButtonClass}
            onClick={() =>
              setFields((f) => ({
                ...f,
                socialLinks: [...f.socialLinks, { platform: "", url: "" }],
              }))
            }
          >
            Add a link
          </button>
        )}
      </fieldset>
    </EditorFrame>
  );
}