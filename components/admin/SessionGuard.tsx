"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { clearAdminSession, hasAdminSession } from "@/lib/adminSession";

// There is nothing to subscribe to; the cookie is just read on render.
const subscribe = () => () => {};

export default function SessionGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { signOut } = useAuthActions();

  // false on the server, the real cookie value in the browser
  const ok = useSyncExternalStore(subscribe, hasAdminSession, () => false);

  useEffect(() => {
    if (hasAdminSession()) return;
    // The browser was closed since you signed in: end the session
    void signOut().then(() => {
      clearAdminSession();
      router.replace("/login");
    });
  }, [router, signOut]);

  if (!ok) return null;
  return <>{children}</>;
}