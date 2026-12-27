"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EditorFrame, { dashedButtonClass, inputClass } from "./EditorFrame";

type Fields = { paragraphs: string[] };

const smallButton =
  "text-[13px] font-semibold text-jac disabled:opacity-40 disabled:no-underline hover:underline";

export default function AboutEditor() {
  const data = useQuery(api.about.getDraft);
  if (data === undefined) return <p className="text-soft">Loading…</p>;

  const initial: Fields = { paragraphs: data.draft?.paragraphs ?? [""] };
  return (
    <AboutForm
      initial={initial}
      published={data.published}
      hasChanges={data.hasChanges}
    />
  );
}

function AboutForm({
  initial,
  published,
  hasChanges,
}: {
  initial: Fields;
  published: boolean;
  hasChanges: boolean;
}) {
  const saveDraft = useMutation(api.about.saveDraft);
  const publish = useMutation(api.about.publish);

  const [fields, setFields] = useState<Fields>(initial);
  const [saved, setSaved] = useState<Fields>(initial);
  const dirty = JSON.stringify(fields) !== JSON.stringify(saved);

  function setParagraph(i: number, text: string) {
    setFields((f) => ({
      paragraphs: f.paragraphs.map((p, j) => (j === i ? text : p)),
    }));
  }

  // Swap a paragraph with its neighbour (-1 = up, +1 = down)
  function move(i: number, dir: -1 | 1) {
    setFields((f) => {
      const j = i + dir;
      if (j < 0 || j >= f.paragraphs.length) return f;
      const next = [...f.paragraphs];
      [next[i], next[j]] = [next[j], next[i]];
      return { paragraphs: next };
    });
  }

  return (
    <EditorFrame
      dirty={dirty}
      published={published}
      hasChanges={hasChanges}
      onSave={async () => {
        // Tidy up the same way the server does, then show what was saved
        const cleaned: Fields = {
          paragraphs: fields.paragraphs.map((p) => p.trim()).filter(Boolean),
        };
        await saveDraft({ content: cleaned });
        setFields(cleaned);
        setSaved(cleaned);
      }}
      onPublish={() => publish()}
    >
      <p className="mb-5 text-[13px] text-soft">
        Your photo stays as it is. Photo uploads arrive in Week 6.
      </p>

      {fields.paragraphs.map((text, i) => (
        <div key={i} className="mb-5">
          <label className="grid gap-1.5 text-sm font-semibold">
            Paragraph {i + 1}
            <textarea
              rows={4}
              className={inputClass}
              value={text}
              onChange={(e) => setParagraph(i, e.target.value)}
            />
          </label>
          <div className="mt-1.5 flex gap-4">
            <button
              type="button"
              className={smallButton}
              disabled={i === 0}
              onClick={() => move(i, -1)}
            >
              Move up
            </button>
            <button
              type="button"
              className={smallButton}
              disabled={i === fields.paragraphs.length - 1}
              onClick={() => move(i, 1)}
            >
              Move down
            </button>
            <button
              type="button"
              className="text-[13px] font-semibold text-[#9A3B2D] hover:underline"
              onClick={() =>
                setFields((f) => ({
                  paragraphs: f.paragraphs.filter((_, j) => j !== i),
                }))
              }
            >
              Remove
            </button>
          </div>
        </div>
      ))}

      {fields.paragraphs.length < 8 && (
        <button
          type="button"
          className={dashedButtonClass}
          onClick={() =>
            setFields((f) => ({ paragraphs: [...f.paragraphs, ""] }))
          }
        >
          Add a paragraph
        </button>
      )}
    </EditorFrame>
  );
}