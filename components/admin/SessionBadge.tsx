"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function SessionBadge() {
  const status = useQuery(api.admin.status);

  if (status === undefined) return null;

  return (
    <p
      className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
        status.signedIn ? "bg-[#E3ECE4] text-leaf" : "bg-[#F4E1DC] text-[#8A3E30]"
      }`}
    >
      {status.signedIn
        ? "Backend: signed in as admin"
        : "Backend: NOT signed in"}
    </p>
  );
}