"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useConvexAuth } from "convex/react";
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
  const { isAuthenticated, isLoading } = useConvexAuth();

  // false on the server, the real cookie value in the browser
  const flagged = useSyncExternalStore(subscribe, hasAdminSession, () => false);

  // The browser was closed since you signed in: end the session
  useEffect(() => {
    if (hasAdminSession()) return;
    void signOut().then(() => {
      clearAdminSession();
      router.replace("/login");
    });
  }, [router, signOut]);

  // Convex finished checking and you're not signed in (token expired)
  useEffect(() => {
    if (!isLoading && !isAuthenticated && hasAdminSession()) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  // Render nothing until BOTH checks pass, so no query runs too early
  if (!flagged || isLoading || !isAuthenticated) return null;
  return <>{children}</>;
}