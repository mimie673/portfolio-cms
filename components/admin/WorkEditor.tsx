"use client";

import { useMutation, useQuery } from "convex/react";
import type { Id } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import ListEditor, { type ListItem } from "./ListEditor";
import ChipInput from "./ChipInput";
import ImageSlot from "./ImageSlot";
import { inputClass } from "./EditorFrame";

type Fields = {
  title: string;
  tag: string;
  blurb: string;
  techStack: string[];
  liveUrl: string;
  imageAlt: string;
};

export default function WorkEditor() {
  const data = useQuery(api.projects.listDraft);
  const saveList = useMutation(api.projects.saveList);
  const publish = useMutation(api.projects.publish);
  const setImage = useMutation(api.projects.setImage);

  if (data === undefined) return <p className="text-soft">Loading…</p>;

  // Screenshot addresses come from the live query, so a new upload shows up at once
  const images = new Map(data.items.map((p) => [p.id, p.imageUrl] as const));

  const initial: ListItem<Id<"projects">, Fields>[] = data.items.map((p) => ({
    key: p.id,
    id: p.id,
    fields: {
      title: p.title,
      tag: p.tag ?? "",
      blurb: p.blurb,
      techStack: p.techStack,
      liveUrl: p.liveUrl ?? "",
      imageAlt: p.imageAlt ?? "",
    },
  }));

  return (
    <ListEditor
      initial={initial}
      published={data.published}
      hasChanges={data.hasChanges}
      noun="project"
      max={12}
      blank={(): Fields => ({
        title: "",
        tag: "",
        blurb: "",
        techStack: [],
        liveUrl: "",
        imageAlt: "",
      })}
      save={(items) =>
        saveList({
          items: items.map((i) => ({
            ...(i.id ? { id: i.id } : {}),
            content: { ...i.fields },
          })),
        })
      }
      publish={() => publish()}
      renderFields={(f, set, _index, id) => (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-[13px] font-semibold">
            Project title
            <input
              className={inputClass}
              placeholder="Portfolio CMS"
              value={f.title}
              onChange={(e) => set({ title: e.target.value })}
            />
          </label>

          <label className="grid gap-1.5 text-[13px] font-semibold">
            Tag
            <input
              className={inputClass}
              placeholder="E-commerce (optional)"
              value={f.tag}
              onChange={(e) => set({ tag: e.target.value })}
            />
          </label>

          <label className="grid gap-1.5 text-[13px] font-semibold sm:col-span-2">
            Short description
            <span className="font-normal text-soft">
              Two sentences is plenty. This shows under the title.
            </span>
            <textarea
              rows={3}
              className={inputClass}
              value={f.blurb}
              onChange={(e) => set({ blurb: e.target.value })}
            />
          </label>

          <label className="grid gap-1.5 text-[13px] font-semibold sm:col-span-2">
            Live link
            <input
              className={inputClass}
              placeholder="https://… (optional)"
              value={f.liveUrl}
              onChange={(e) => set({ liveUrl: e.target.value })}
            />
          </label>

          <div className="grid gap-1.5 text-[13px] font-semibold sm:col-span-2">
            Built with
            <ChipInput
              label="Add a technology"
              placeholder="Type and press Enter"
              value={f.techStack}
              onChange={(techStack) => set({ techStack })}
            />
          </div>

          <div className="grid gap-1.5 text-[13px] font-semibold sm:col-span-2">
            Screenshot
            {id ? (
              <ImageSlot
                imageUrl={images.get(id) ?? null}
                shape="wide"
                noun="screenshot"
                onUploaded={async (storageId) => {
                  const result = await setImage({ id, storageId });
                  if (!result.ok) return result.error;
                }}
                onRemove={() => setImage({ id, storageId: null })}
              />
            ) : (
              <p className="font-normal text-soft">
                Save the project first, then add a screenshot.
              </p>
            )}
          </div>

          <label className="grid gap-1.5 text-[13px] font-semibold sm:col-span-2">
            Image description
            <span className="font-normal text-soft">
              Describe the screenshot for people using screen readers.
            </span>
            <input
              className={inputClass}
              value={f.imageAlt}
              onChange={(e) => set({ imageAlt: e.target.value })}
            />
          </label>
        </div>
      )}
    />
  );
}