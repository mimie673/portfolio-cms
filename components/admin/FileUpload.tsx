"use client";

import { useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

type Props = {
  accept: string; // "image/jpeg,image/png,image/webp"
  maxMB: number;
  label: string;
  // Called with the stored file's id. Return an error message to show it.
  onUploaded: (storageId: Id<"_storage">) => Promise<string | void>;
  disabled?: boolean;
};

export default function FileUpload({
  accept,
  maxMB,
  label,
  onUploaded,
  disabled,
}: Props) {
  const generateUploadUrl = useMutation(api.file.generateUploadUrl);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // so picking the same file again still works
    if (!file) return;

    setError(null);

    // Friendly checks only. The server checks again, because anyone can
    // send a file to the upload address without using this page.
    if (!accept.split(",").includes(file.type)) {
      setError("That file type isn't allowed.");
      return;
    }
    if (file.size > maxMB * 1024 * 1024) {
      setError(`That file is too big. Use one under ${maxMB} MB.`);
      return;
    }

    setBusy(true);
    try {
      const url = await generateUploadUrl(); // step 1: permission
      const res = await fetch(url, {
        // step 2: send the file
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!res.ok) throw new Error("Upload failed");
      const { storageId } = (await res.json()) as {
        storageId: Id<"_storage">;
      };

      const problem = await onUploaded(storageId); // step 3: attach it
      if (problem) setError(problem);
    } catch {
      setError("The upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-1.5">
      <input
        ref={input}
        type="file"
        accept={accept}
        className="hidden"
        onChange={onPick}
      />
      <button
        type="button"
        disabled={busy || disabled}
        onClick={() => input.current?.click()}
        className="rounded-full border-[1.5px] border-ink px-4 py-2 text-sm font-semibold hover:border-jac hover:bg-jac hover:text-white disabled:opacity-50"
      >
        {busy ? "Uploading…" : label}
      </button>
      {error && (
        <p role="alert" className="text-[13px] text-[#7A2E24]">
          {error}
        </p>
      )}
    </div>
  );
}