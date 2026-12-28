"use client";

import { useState } from "react";
import EditorFrame, { dashedButtonClass } from "./EditorFrame";

// One row in the editor. "key" is React's identity for the row;
// "id" is the database id (missing until the row has been saved once).
export type ListItem<Id extends string, F> = {
  key: string;
  id?: Id;
  fields: F;
};

type Props<Id extends string, F> = {
  initial: ListItem<Id, F>[];
  published: boolean;
  hasChanges: boolean;
  noun: string; // "credential", "project"...
  max: number;
  blank: (previous?: F) => F; // the fields of a new, empty row
  renderFields: (
    fields: F,
    set: (patch: Partial<F>) => void,
    index: number,
    id: Id | undefined // the database id, or undefined for an unsaved row
  ) => React.ReactNode;
  save: (items: ListItem<Id, F>[]) => Promise<Id[]>;
  publish: () => Promise<unknown>;
};

const iconButton =
  "grid size-9 place-items-center rounded-lg text-lg text-soft hover:bg-[#EFE8F8] hover:text-jac disabled:opacity-30 disabled:hover:bg-transparent";

function snapshot<Id extends string, F>(items: ListItem<Id, F>[]) {
  return JSON.stringify(items.map((i) => ({ id: i.id, fields: i.fields })));
}

export default function ListEditor<Id extends string, F>({
  initial,
  published,
  hasChanges,
  noun,
  max,
  blank,
  renderFields,
  save,
  publish,
}: Props<Id, F>) {
  const [items, setItems] = useState(initial);
  const [saved, setSaved] = useState(() => snapshot(initial));
  const dirty = snapshot(items) !== saved;

  function update(key: string, patch: Partial<F>) {
    setItems((list) =>
      list.map((i) =>
        i.key === key ? { ...i, fields: { ...i.fields, ...patch } } : i
      )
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
        const ids = await save(items);
        // Remember the ids the server gave to new rows
        const next = items.map((item, n) => ({ ...item, id: ids[n] }));
        setItems(next);
        setSaved(snapshot(next));
      }}
      onPublish={() => publish()}
    >
      {items.length === 0 && (
        <p className="mb-4 text-soft">No {noun}s yet. Add your first one.</p>
      )}

      {items.map((item, index) => (
        <div
          key={item.key}
          className="mb-3 rounded-2xl border border-line bg-paper p-4"
        >
          {renderFields(
            item.fields,
            (patch) => update(item.key, patch),
            index,
            item.id
          )}

          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="text-[13px] capitalize text-soft">
              {noun} {index + 1}
            </span>
            <div className="flex">
              <button
                type="button"
                aria-label={`Move ${noun} ${index + 1} up`}
                className={iconButton}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Move ${noun} ${index + 1} down`}
                className={iconButton}
                disabled={index === items.length - 1}
                onClick={() => move(index, 1)}
              >
                ↓
              </button>
              <button
                type="button"
                aria-label={`Remove ${noun} ${index + 1}`}
                className={`${iconButton} hover:text-[#9A3B2D]`}
                onClick={() =>
                  setItems((list) => list.filter((i) => i.key !== item.key))
                }
              >
                ×
              </button>
            </div>
          </div>
        </div>
      ))}

      {items.length < max && (
        <button
          type="button"
          className={`${dashedButtonClass} mt-1`}
          onClick={() =>
            setItems((list) => [
              ...list,
              {
                key: crypto.randomUUID(),
                fields: blank(list[list.length - 1]?.fields),
              },
            ])
          }
        >
          Add a {noun}
        </button>
      )}
    </EditorFrame>
  );
}