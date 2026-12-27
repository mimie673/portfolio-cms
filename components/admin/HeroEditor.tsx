"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EditorFrame, { dashedButtonClass, inputClass } from "./EditorFrame";

type Stat = { label: string; value: string };
type Fields = { name: string; headline: string; intro: string; stats: Stat[] };

const EMPTY: Fields = { name: "", headline: "", intro: "", stats: [] };

export default function HeroEditor() {
  const data = useQuery(api.hero.getDraft);
  if (data === undefined) return <p className="text-soft">Loading…</p>;

  const d = data.draft;
  const initial: Fields = d
    ? { name: d.name, headline: d.headline, intro: d.intro, stats: d.stats }
    : EMPTY;

  return (
    <HeroForm
      initial={initial}
      published={data.published}
      hasChanges={data.hasChanges}
    />
  );
}

function HeroForm({
  initial,
  published,
  hasChanges,
}: {
  initial: Fields;
  published: boolean;
  hasChanges: boolean;
}) {
  const saveDraft = useMutation(api.hero.saveDraft);
  const publish = useMutation(api.hero.publish);

  const [fields, setFields] = useState<Fields>(initial);
  const [saved, setSaved] = useState<Fields>(initial);
  const dirty = JSON.stringify(fields) !== JSON.stringify(saved);

  function setStat(i: number, key: keyof Stat, value: string) {
    setFields((f) => ({
      ...f,
      stats: f.stats.map((s, j) => (j === i ? { ...s, [key]: value } : s)),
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
        Name
        <input
          className={inputClass}
          value={fields.name}
          onChange={(e) => setFields({ ...fields, name: e.target.value })}
        />
      </label>

      <label className="mb-5 grid gap-1.5 text-sm font-semibold">
        Headline
        <span className="text-[13px] font-normal text-soft">
          The big sentence at the top of your home page.
        </span>
        <textarea
          rows={2}
          className={inputClass}
          value={fields.headline}
          onChange={(e) => setFields({ ...fields, headline: e.target.value })}
        />
      </label>

      <label className="mb-5 grid gap-1.5 text-sm font-semibold">
        Intro
        <textarea
          rows={4}
          className={inputClass}
          value={fields.intro}
          onChange={(e) => setFields({ ...fields, intro: e.target.value })}
        />
      </label>

      <fieldset className="mb-6">
        <legend className="text-sm font-semibold">Stats</legend>
        <p className="mb-3 text-[13px] text-soft">
          These read as one sentence, like &quot;5 years building for the
          web&quot;. Put the number first and the words second.
        </p>

        {fields.stats.map((s, i) => (
          <div key={i} className="mb-2.5 grid grid-cols-[1fr_2fr_auto] gap-2.5">
            <input
              aria-label={`Stat ${i + 1} number`}
              placeholder="5 years"
              className={inputClass}
              value={s.value}
              onChange={(e) => setStat(i, "value", e.target.value)}
            />
            <input
              aria-label={`Stat ${i + 1} label`}
              placeholder="building for the web"
              className={inputClass}
              value={s.label}
              onChange={(e) => setStat(i, "label", e.target.value)}
            />
            <button
              type="button"
              aria-label={`Remove stat ${i + 1}`}
              onClick={() =>
                setFields((f) => ({
                  ...f,
                  stats: f.stats.filter((_, j) => j !== i),
                }))
              }
              className="px-2 text-xl text-soft hover:text-[#9A3B2D]"
            >
              ×
            </button>
          </div>
        ))}

        {fields.stats.length < 6 && (
          <button
            type="button"
            onClick={() =>
              setFields((f) => ({
                ...f,
                stats: [...f.stats, { label: "", value: "" }],
              }))
            }
            className={dashedButtonClass}
          >
            Add a stat
          </button>
        )}
      </fieldset>
    </EditorFrame>
  );
}