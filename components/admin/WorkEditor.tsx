"use client";

import { useMutation, useQuery } from "convex/react";
import type { Id } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import ListEditor, { type ListItem } from "./ListEditor";
import ChipInput from "./ChipInput";
import { inputClass } from "./EditorFrame";

type Fields = {
  title: string;
  tag: string;
  blurb: string;
  techStack: string[];
  liveUrl: string;
  imageAlt: string;
  imageUrl: string | null; // read-only: the screenshot already attached
};

export default function WorkEditor() {
  const data = useQuery(api.projects.listDraft);
  const saveList = useMutation(api.projects.saveList);
  const publish = useMutation(api.projects.publish);

  if (data === undefined) return <p className="text-soft">Loading…</p>;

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
      imageUrl: p.imageUrl,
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
        imageUrl: null,
      })}
      save={(items) =>
        saveList({
          items: items.map((i) => ({
            ...(i.id ? { id: i.id } : {}),
            // imageUrl is display-only, so it isn't sent
            content: {
              title: i.fields.title,
              blurb: i.fields.blurb,
              tag: i.fields.tag,
              techStack: i.fields.techStack,
              imageAlt: i.fields.imageAlt,
              liveUrl: i.fields.liveUrl,
            },
          })),
        })
      }
      publish={() => publish()}
      renderFields={(f, set) => (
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
            <div className="grid grid-cols-[120px_1fr] items-center gap-4 rounded-2xl border-[1.5px] border-dashed border-bloom bg-[#FAF7FD] p-3">
              {f.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={f.imageUrl}
                  alt=""
                  className="aspect-4/3 w-full rounded-lg object-cover"
                />
              ) : (
                <div className="aspect-4/3 w-full rounded-lg bg-blush" />
              )}
              <p className="text-[13px] font-normal text-soft">
                {f.imageUrl
                  ? "This screenshot stays when you save. Replacing it comes in Week 6."
                  : "No screenshot yet. Uploading one comes in Week 6."}
              </p>
            </div>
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