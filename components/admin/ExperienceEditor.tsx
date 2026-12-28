"use client";

import { useMutation, useQuery } from "convex/react";
import type { Id } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import ListEditor, { type ListItem } from "./ListEditor";
import { inputClass } from "./EditorFrame";
import ImageSlot from "./ImageSlot";

type Fields = {
  role: string;
  company: string;
  startDate: string; // "2024-01"
  endDate: string; // "" = still working there
  description: string;
};

export default function ExperienceEditor() {
  const data = useQuery(api.experience.listDraft);
  const saveList = useMutation(api.experience.saveList);
  const publish = useMutation(api.experience.publish);
  const setLogo = useMutation(api.experience.setLogo);

  if (data === undefined) return <p className="text-soft">Loading…</p>;
  const logos = new Map(data.items.map((j) => [j.id, j.logoUrl] as const));

  const initial: ListItem<Id<"experience">, Fields>[] = data.items.map(
    (j) => ({
      key: j.id,
      id: j.id,
      fields: {
        role: j.role,
        company: j.company,
        startDate: j.startDate,
        endDate: j.endDate ?? "",
        description: j.description,
      },
    })
  );

  return (
    <ListEditor
      initial={initial}
      published={data.published}
      hasChanges={data.hasChanges}
      noun="role"
      max={20}
      blank={(): Fields => ({
        role: "",
        company: "",
        startDate: "",
        endDate: "",
        description: "",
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
            Job title
            <input
              className={inputClass}
              placeholder="Full-stack developer"
              value={f.role}
              onChange={(e) => set({ role: e.target.value })}
            />
          </label>

          <label className="grid gap-1.5 text-[13px] font-semibold">
            Company
            <input
              className={inputClass}
              placeholder="Example Co"
              value={f.company}
              onChange={(e) => set({ company: e.target.value })}
            />
          </label>

          <label className="grid gap-1.5 text-[13px] font-semibold">
            Start
            <input
              type="month"
              className={inputClass}
              value={f.startDate}
              onChange={(e) => set({ startDate: e.target.value })}
            />
          </label>

          <div className="grid gap-1.5 text-[13px] font-semibold">
            <label htmlFor={`end-${f.role}-${f.startDate}`}>End</label>
            <input
              id={`end-${f.role}-${f.startDate}`}
              type="month"
              className={`${inputClass} disabled:opacity-50`}
              disabled={f.endDate === ""}
              value={f.endDate}
              onChange={(e) => set({ endDate: e.target.value })}
            />
            <label className="flex items-center gap-2 font-normal text-soft">
              <input
                type="checkbox"
                className="size-4 accent-jac"
                checked={f.endDate === ""}
                onChange={(e) =>
                  set({
                    endDate: e.target.checked
                      ? ""
                      : new Date().toISOString().slice(0, 7),
                  })
                }
              />
              I still work here
            </label>
          </div>

          <label className="grid gap-1.5 text-[13px] font-semibold sm:col-span-2">
            Description
                      <div className="grid gap-1.5 text-[13px] font-semibold sm:col-span-2">
            Company logo
            {id ? (
              <ImageSlot
                imageUrl={logos.get(id) ?? null}
                shape="square"
                noun="logo"
                onUploaded={async (storageId) => {
                  const result = await setLogo({ id, storageId });
                  if (!result.ok) return result.error;
                }}
                onRemove={() => setLogo({ id, storageId: null })}
              />
            ) : (
              <p className="font-normal text-soft">
                Save the role first, then add a logo.
              </p>
            )}
          </div>
            <textarea
              rows={3}
              className={inputClass}
              placeholder="What you did and what came of it."
              value={f.description}
              onChange={(e) => set({ description: e.target.value })}
            />
          </label>

        </div>
      )}
    />
  );
}