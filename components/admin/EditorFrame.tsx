"use client";

import { useState } from "react";
import { ConvexError } from "convex/values";

export const inputClass =
  "rounded-xl border-[1.5px] border-line bg-paper px-3.5 py-2.5 font-normal text-ink focus:border-jac focus:shadow-[0_0_0_4px_rgba(123,94,167,0.13)] focus:outline-none";

export const dashedButtonClass =
  "w-full rounded-[14px] border-[1.5px] border-dashed border-bloom py-3 text-sm font-semibold text-jac";

const btnClass =
  "rounded-full border-[1.5px] px-4.5 py-2.5 text-sm font-semibold disabled:opacity-50";

function errorText(e: unknown) {
  if (e instanceof ConvexError) return String(e.data);
  return "Something went wrong. Please try again.";
}

type Props = {
  dirty: boolean; // are there edits that aren't saved yet?
  published: boolean; // has this ever been published?
  hasChanges: boolean; // is the draft different from the live copy?
  onSave: () => Promise<unknown>;
  onPublish: () => Promise<unknown>;
  children: React.ReactNode;
};

export default function EditorFrame({
  dirty,
  published,
  hasChanges,
  onSave,
  onPublish,
  children,
}: Props) {
  const [busy, setBusy] = useState<"save" | "publish" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const status = dirty
    ? "You have unsaved edits"
    : !published
      ? "Never published"
      : hasChanges
        ? "Unpublished changes"
        : "Everything is published";

  async function run(
    kind: "save" | "publish",
    action: () => Promise<unknown>,
    success: string
  ) {
    setBusy(kind);
    setError(null);
    setMessage(null);
    try {
      await action();
      setMessage(success);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <form
      className="max-w-2xl"
      onSubmit={(e) => {
        e.preventDefault();
        void run("save", onSave, "Draft saved. Your live site hasn't changed yet.");
      }}
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
        <p className="text-sm font-semibold text-soft">{status}</p>
        <div className="flex gap-2.5">
          <button
            type="submit"
            disabled={busy !== null || !dirty}
            className={`${btnClass} border-ink text-ink hover:border-jac hover:bg-jac hover:text-white`}
          >
            {busy === "save" ? "Saving…" : "Save draft"}
          </button>
          <button
            type="button"
            onClick={() =>
              void run("publish", onPublish, "Published. Your live site is updated.")
            }
            disabled={busy !== null || dirty || (published && !hasChanges)}
            className={`${btnClass} border-ink bg-ink text-petal hover:border-jac hover:bg-jac`}
          >
            {busy === "publish" ? "Publishing…" : "Publish"}
          </button>
        </div>
      </div>

      {message && (
        <p role="status" className="mb-5 rounded-xl bg-[#E3ECE4] px-3.5 py-3 text-sm text-leaf">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-5 rounded-xl bg-[#F7E4E1] px-3.5 py-3 text-sm text-[#7A2E24]">
          {error}
        </p>
      )}

      {children}
    </form>
  );
}