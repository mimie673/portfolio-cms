"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "@/convex/_generated/api";

const outlineBtn =
  "rounded-full border-[1.5px] border-ink px-4.5 py-2.5 text-sm font-semibold hover:border-jac hover:bg-jac hover:text-white disabled:opacity-50";
const fillBtn =
  "rounded-full border-[1.5px] border-ink bg-ink px-4.5 py-2.5 text-sm font-semibold text-petal hover:border-jac hover:bg-jac disabled:opacity-50";
const dangerBtn =
  "rounded-full border-[1.5px] border-[#9A3B2D] bg-[#9A3B2D] px-4.5 py-2.5 text-sm font-semibold text-white hover:bg-[#7A2E24] disabled:opacity-50";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function today() {
  const now = new Date();
  const weekday = now.toLocaleDateString("en-GB", { weekday: "long" });
  const rest = now.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  return `${weekday}, ${rest}`;
}

function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export default function OverviewDashboard() {
  const sections = useQuery(api.overview.sections);
  const hero = useQuery(api.hero.getPublished);
  const publishAll = useMutation(api.overview.publishAll);
  const discardAll = useMutation(api.overview.discardAll);

  const [busy, setBusy] = useState<"publish" | "discard" | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const firstName = hero?.name.split(" ")[0];
  const pending = sections?.filter((s) => s.state !== "live") ?? [];

  async function run(
    kind: "publish" | "discard",
    action: () => Promise<unknown>,
    success: string
  ) {
    setBusy(kind);
    setMessage(null);
    setError(null);
    try {
      await action();
      setMessage(success);
    } catch (e) {
      setError(
        e instanceof ConvexError
          ? String(e.data)
          : "Something went wrong. Please try again."
      );
    } finally {
      setBusy(null);
      setConfirming(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-[38px]">
            {greeting()}
            {firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-1 text-soft">
            {today()}. Here&apos;s where your site stands.
          </p>
        </div>
        <Link href="/" target="_blank" className={outlineBtn}>
          View site
        </Link>
      </div>

      {sections && pending.length > 0 && (
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-l-[5px] border-line border-l-jac bg-paper px-6 py-5">
          <div>
            <h2 className="text-[17px] font-semibold">
              You have unpublished changes in{" "}
              {joinNames(pending.map((s) => s.label))}
            </h2>
            <p className="text-soft">
              Readers still see the previous version. Review the changes, then
              publish, or discard them.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href={`/admin/${pending[0].slug}`} className={outlineBtn}>
              Review changes
            </Link>
            <button
              onClick={() => setConfirming(true)}
              disabled={busy !== null || confirming}
              className={outlineBtn}
            >
              Discard changes
            </button>
            <button
              onClick={() =>
                run(
                  "publish",
                  () => publishAll(),
                  "Published. Your live site is up to date."
                )
              }
              disabled={busy !== null}
              className={fillBtn}
            >
              {busy === "publish" ? "Publishing…" : "Publish site"}
            </button>
          </div>
        </div>
      )}

      {confirming && (
        <div
          role="alertdialog"
          aria-label="Confirm discarding changes"
          className="mt-4 rounded-2xl border border-[#E6C9C2] bg-[#FBEFEC] px-6 py-5"
        >
          <h2 className="text-[17px] font-semibold text-[#7A2E24]">
            Discard every unpublished change?
          </h2>
          <p className="mt-1 text-sm text-[#7A2E24]">
            Edits, new items and uploads you haven&apos;t published will be
            lost, and removed items that are still live will come back. Your
            live site isn&apos;t touched. This can&apos;t be undone.
          </p>
          <div className="mt-4 flex gap-2.5">
            <button
              onClick={() =>
                run(
                  "discard",
                  () => discardAll(),
                  "Changes discarded. Your drafts now match your live site."
                )
              }
              disabled={busy !== null}
              className={dangerBtn}
            >
              {busy === "discard" ? "Discarding…" : "Yes, discard"}
            </button>
            <button
              onClick={() => setConfirming(false)}
              disabled={busy !== null}
              className={outlineBtn}
            >
              Keep my changes
            </button>
          </div>
        </div>
      )}

      {sections && pending.length === 0 && (
        <div className="mt-7 rounded-2xl border border-l-[5px] border-line border-l-leaf bg-paper px-6 py-5">
          <h2 className="text-[17px] font-semibold">Everything is published</h2>
          <p className="text-soft">Readers see your latest work.</p>
        </div>
      )}

      {message && (
        <p role="status" className="mt-4 rounded-xl bg-[#E3ECE4] px-3.5 py-3 text-sm text-leaf">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-[#F7E4E1] px-3.5 py-3 text-sm text-[#7A2E24]">
          {error}
        </p>
      )}

      <div className="mt-7 grid gap-7 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-[20px] border border-line bg-paper p-6">
          <h2 className="mb-3 font-display text-[22px]">Site sections</h2>

          {sections === undefined ? (
            <p className="py-3 text-soft">Loading…</p>
          ) : (
            sections.map((s) => (
              <div
                key={s.slug}
                className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-t border-line py-3"
              >
                <div>
                  <b className="font-semibold">{s.label}</b>
                  <br />
                  <small className="text-soft">{s.detail}</small>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    s.state === "live"
                      ? "bg-[#E3ECE4] text-leaf"
                      : "bg-[#F4E1DC] text-[#8A3E30]"
                  }`}
                >
                  {s.state === "live"
                    ? "Published"
                    : s.state === "never"
                      ? "Not published yet"
                      : "Unpublished changes"}
                </span>
                <Link
                  href={`/admin/${s.slug}`}
                  className="text-sm font-semibold text-jac"
                >
                  Edit
                </Link>
              </div>
            ))
          )}
        </section>

        <div>
          <section className="rounded-[20px] border border-line bg-paper p-6">
            <h2 className="mb-3 font-display text-[22px]">Recent posts</h2>
            <p className="border-t border-line pt-3 text-soft">
              No posts yet. The blog comes later, and your posts will appear
              here.
            </p>
          </section>

          <div className="mt-5 rounded-2xl bg-blush px-5 py-4">
            <b className="font-semibold">Week 6 of the challenge</b>
            <p className="mt-1 text-sm">
              Images and files now upload from the admin. Remember your LinkedIn
              post and your weekly check-in.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}