"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import type { Id } from "@/convex/_generated/dataModel";
import { api } from "@/convex/_generated/api";
import EditorFrame, { dashedButtonClass, inputClass } from "./EditorFrame";

// "key" gives React a stable identity for each row, even for rows with no id yet
type Item = { key: string; id?: Id<"skills">; name: string; category: string };

const snapshot = (items: Item[]) =>
  JSON.stringify(
    items.map(({ id, name, category }) => ({ id, name, category }))
  );

const iconButton =
  "grid size-9 place-items-center rounded-lg text-lg text-soft hover:bg-[#EFE8F8] hover:text-jac disabled:opacity-30 disabled:hover:bg-transparent";

export default function ToolkitEditor() {
  const data = useQuery(api.skills.listDraft);
  if (data === undefined) return <p className="text-soft">Loading…</p>;

  const initial: Item[] = data.items.map((s) => ({
    key: s.id,
    id: s.id,
    name: s.name,
    category: s.category,
  }));

  return (
    <ToolkitForm
      initial={initial}
      published={data.published}
      hasChanges={data.hasChanges}
    />
  );
}

function ToolkitForm({
  initial,
  published,
  hasChanges,
}: {
  initial: Item[];
  published: boolean;
  hasChanges: boolean;
}) {
  const saveList = useMutation(api.skills.saveList);
  const publish = useMutation(api.skills.publish);

  const [items, setItems] = useState<Item[]>(initial);
  const [saved, setSaved] = useState(() => snapshot(initial));
  const dirty = snapshot(items) !== saved;

  // Groups already in use, offered as suggestions in the group box
  const categories = [
    ...new Set(items.map((i) => i.category.trim()).filter(Boolean)),
  ];

  function update(key: string, field: "name" | "category", value: string) {
    setItems((list) =>
      list.map((i) => (i.key === key ? { ...i, [field]: value } : i))
    );
  }

  // Swap a row with its neighbour (-1 = up, +1 = down)
  function move(index: number, dir: -1 | 1) {
    setItems((list) => {
      const j = index + dir;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  }

  return (
    <EditorFrame
      dirty={dirty}
      published={published}
      hasChanges={hasChanges}
      onSave={async () => {
        const ids = await saveList({
          items: items.map((i) => ({
            ...(i.id ? { id: i.id } : {}),
            content: { name: i.name, category: i.category },
          })),
        });
        // Remember the ids the server gave to new rows
        const next = items.map((i, n) => ({ ...i, id: ids[n] }));
        setItems(next);
        setSaved(snapshot(next));
      }}
      onPublish={() => publish()}
    >
      <p className="mb-5 text-[13px] text-soft">
        Skills with the same group appear together on your site. Groups show in
        the order they first appear in this list, and skills keep this order
        inside their group.
      </p>

      <datalist id="skill-categories">
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      {items.length === 0 && (
        <p className="mb-4 text-soft">No skills yet. Add your first one.</p>
      )}

      {items.map((item, index) => (
        <div
          key={item.key}
          className="mb-2.5 grid grid-cols-[1fr_1fr] items-center gap-2.5 sm:grid-cols-[2fr_2fr_auto]"
        >
          <input
            aria-label={`Skill ${index + 1} name`}
            placeholder="TypeScript"
            className={inputClass}
            value={item.name}
            onChange={(e) => update(item.key, "name", e.target.value)}
          />
          <input
            aria-label={`Skill ${index + 1} group`}
            placeholder="Languages"
            list="skill-categories"
            className={inputClass}
            value={item.category}
            onChange={(e) => update(item.key, "category", e.target.value)}
          />
          <div className="col-span-2 flex justify-end sm:col-span-1">
            <button
              type="button"
              aria-label={`Move skill ${index + 1} up`}
              className={iconButton}
              disabled={index === 0}
              onClick={() => move(index, -1)}
            >
              ↑
            </button>
            <button
              type="button"
              aria-label={`Move skill ${index + 1} down`}
              className={iconButton}
              disabled={index === items.length - 1}
              onClick={() => move(index, 1)}
            >
              ↓
            </button>
            <button
              type="button"
              aria-label={`Remove skill ${index + 1}`}
              className={`${iconButton} hover:text-[#9A3B2D]`}
              onClick={() =>
                setItems((list) => list.filter((i) => i.key !== item.key))
              }
            >
              ×
            </button>
          </div>
        </div>
      ))}

      {items.length < 40 && (
        <button
          type="button"
          className={`${dashedButtonClass} mt-2`}
          onClick={() =>
            setItems((list) => [
              ...list,
              {
                key: crypto.randomUUID(),
                name: "",
                category: list[list.length - 1]?.category ?? "",
              },
            ])
          }
        >
          Add a skill
        </button>
      )}
    </EditorFrame>
  );
}