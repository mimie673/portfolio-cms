"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EditorFrame, { dashedButtonClass, inputClass } from "./EditorFrame";
import FileUpload from "./FileUpload";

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
      photoUrl={data.photoUrl}
      published={data.published}
      hasChanges={data.hasChanges}
    />
  );
}

function AboutForm({
  initial,
  photoUrl,
  published,
  hasChanges,
}: {
  initial: Fields;
  photoUrl: string | null;
  published: boolean;
  hasChanges: boolean;
}) {
  const saveDraft = useMutation(api.about.saveDraft);
  const publish = useMutation(api.about.publish);
  const setPhoto = useMutation(api.about.setPhoto);

  const [fields, setFields] = useState<Fields>(initial);
  const [saved, setSaved] = useState<Fields>(initial);
  const [photoError, setPhotoError] = useState<string | null>(null);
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
      <div className="mb-6 grid gap-1.5 text-sm font-semibold">
        Photo
        <div className="grid grid-cols-[120px_1fr] items-center gap-4 rounded-2xl border-[1.5px] border-dashed border-bloom bg-[#FAF7FD] p-3">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt="Your current photo"
              className="aspect-square w-full rounded-lg object-cover"
            />
          ) : (
            <div className="aspect-square w-full rounded-lg bg-blush" />
          )}

          <div className="grid gap-2 font-normal">
            <p className="text-[13px] text-soft">
              JPG, PNG or WebP, up to 5 MB. A photo is saved to your draft right
              away. Publish to put it on your site.
            </p>
            <div className="flex flex-wrap items-start gap-3">
              <FileUpload
                accept="image/jpeg,image/png,image/webp"
                maxMB={5}
                label={photoUrl ? "Replace photo" : "Choose a photo"}
                onUploaded={async (storageId) => {
                  setPhotoError(null);
                  const result = await setPhoto({ storageId });
                  if (!result.ok) return result.error;
                }}
              />
              {photoUrl && (
                <button
                  type="button"
                  className="py-2 text-sm font-semibold text-[#9A3B2D] hover:underline"
                  onClick={async () => {
                    setPhotoError(null);
                    try {
                      await setPhoto({ storageId: null });
                    } catch {
                      setPhotoError("Couldn't remove the photo. Try again.");
                    }
                  }}
                >
                  Remove photo
                </button>
              )}
            </div>
            {photoError && (
              <p role="alert" className="text-[13px] text-[#7A2E24]">
                {photoError}
              </p>
            )}
          </div>
        </div>
      </div>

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