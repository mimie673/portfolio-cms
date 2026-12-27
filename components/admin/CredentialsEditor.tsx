"use client";

import { useMutation, useQuery } from "convex/react";
import type { Id } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import ListEditor, { type ListItem } from "./ListEditor";
import { inputClass } from "./EditorFrame";

type Fields = {
  type: "education" | "certification";
  title: string;
  institution: string;
  year: string;
};

export default function CredentialsEditor() {
  const data = useQuery(api.credential.listDraft);
  const saveList = useMutation(api.credential.saveList);
  const publish = useMutation(api.credential.publish);

  if (data === undefined) return <p className="text-soft">Loading…</p>;

  const initial: ListItem<Id<"credentials">, Fields>[] = data.items.map(
    (c) => ({
      key: c.id,
      id: c.id,
      fields: {
        type: c.type,
        title: c.title,
        institution: c.institution,
        year: c.year ?? "",
      },
    })
  );

  return (
    <ListEditor
      initial={initial}
      published={data.published}
      hasChanges={data.hasChanges}
      noun="credential"
      max={30}
      blank={(): Fields => ({
        type: "certification",
        title: "",
        institution: "",
        year: "",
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
      renderFields={(f, set) => (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-[13px] font-semibold">
            Type
            <select
              className={inputClass}
              value={f.type}
              onChange={(e) => set({ type: e.target.value as Fields["type"] })}
            >
              <option value="education">Education</option>
              <option value="certification">Certification</option>
            </select>
          </label>

          <label className="grid gap-1.5 text-[13px] font-semibold">
            Year
            <input
              className={inputClass}
              placeholder="2025 (optional)"
              value={f.year}
              onChange={(e) => set({ year: e.target.value })}
            />
          </label>

          <label className="grid gap-1.5 text-[13px] font-semibold sm:col-span-2">
            Title
            <input
              className={inputClass}
              placeholder="BSc Information Technology"
              value={f.title}
              onChange={(e) => set({ title: e.target.value })}
            />
          </label>

          <label className="grid gap-1.5 text-[13px] font-semibold sm:col-span-2">
            Institution
            <input
              className={inputClass}
              placeholder="Example University"
              value={f.institution}
              onChange={(e) => set({ institution: e.target.value })}
            />
          </label>
        </div>
      )}
    />
  );
}