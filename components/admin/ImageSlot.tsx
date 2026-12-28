"use client";

import { useState } from "react";
import type { Id } from "@/convex/_generated/dataModel";
import FileUpload from "./FileUpload";

type Props = {
  imageUrl: string | null;
  shape: "wide" | "square";
  noun: string; // "screenshot", "logo"
  onUploaded: (storageId: Id<"_storage">) => Promise<string | void>;
  onRemove: () => Promise<unknown>;
};

export default function ImageSlot({
  imageUrl,
  shape,
  noun,
  onUploaded,
  onRemove,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);
  const frame = shape === "wide" ? "aspect-4/3" : "aspect-square";

  return (
    <div className="grid grid-cols-[96px_1fr] items-center gap-4 rounded-2xl border-[1.5px] border-dashed border-bloom bg-[#FAF7FD] p-3 font-normal">
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt=""
          className={`${frame} w-full rounded-lg object-cover`}
        />
      ) : (
        <div className={`${frame} w-full rounded-lg bg-blush`} />
      )}

      <div className="grid gap-2">
        <p className="text-[13px] text-soft">
          JPG, PNG or WebP, up to 5 MB. It&apos;s saved to your draft right
          away. Publish to put it on your site.
        </p>
        <div className="flex flex-wrap items-start gap-3">
          <FileUpload
            accept="image/jpeg,image/png,image/webp"
            maxMB={5}
            label={imageUrl ? `Replace ${noun}` : `Add a ${noun}`}
            onUploaded={async (storageId) => {
              setError(null);
              return onUploaded(storageId);
            }}
          />
          {imageUrl && (
            <button
              type="button"
              disabled={removing}
              className="py-2 text-sm font-semibold text-[#9A3B2D] hover:underline disabled:opacity-50"
              onClick={async () => {
                setError(null);
                setRemoving(true);
                try {
                  await onRemove();
                } catch {
                  setError(`Couldn't remove the ${noun}. Try again.`);
                } finally {
                  setRemoving(false);
                }
              }}
            >
              Remove
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="text-[13px] text-[#7A2E24]">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}