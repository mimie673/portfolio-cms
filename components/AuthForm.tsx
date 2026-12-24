"use client";

import { useState } from "react";
import { markAdminSession } from "@/lib/adminSession";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react";
import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/username-password";
import { api } from "@/convex/_generated/api";

function signInMessage(code: string) {
  switch (code) {
    case "USER_NOT_FOUND":
    case "INVALID_CREDENTIALS":
      return "That username and password don't match. Check them and try again.";
    case "RATE_LIMITED":
      return "Too many attempts. Wait a minute and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

function signUpMessage(code: string) {
  switch (code) {
    case "USERNAME_TAKEN":
      return "That username is already taken.";
    case "PASSWORD_TOO_SHORT":
      return `Use a longer password (at least ${DEFAULT_MIN_PASSWORD_LENGTH} characters).`;
    case "PASSWORD_TOO_COMMON":
      return "That password is too common. Choose a different one.";
    default:
      return "Couldn't create the account. Check your username and password.";
  }
}

const inputClass =
  "rounded-xl border-[1.5px] border-line bg-paper px-4 py-3 font-normal text-ink focus:border-jac focus:shadow-[0_0_0_4px_rgba(123,94,167,0.13)] focus:outline-none disabled:opacity-60";

export default function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  const { signIn, pending: signingIn } = useSignInWithUsernamePassword(api.auth);
  const { signUp, pending: signingUp } = useSignUpWithUsernamePassword(api.auth);
  const pending = signingIn || signingUp;

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isSignIn = mode === "signin";

  // Password rules (shown as a checklist when creating an account)
  const rules = [
    { label: "At least 10 characters", ok: password.length >= 10 },
    { label: "A letter", ok: /[A-Za-z]/.test(password) },
    { label: "A number", ok: /\d/.test(password) },
    { label: "A symbol (like ! ? # $ %)", ok: /[^A-Za-z0-9\s]/.test(password) },
  ];
  const passwordOk = rules.every((r) => r.ok);

 async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setError(null);

  try {
    if (isSignIn) {
      const result = await signIn({ username, password });
      if (result.status === "complete") {
        markAdminSession();
        router.push("/admin");
        return;
      }
      setError(signInMessage(result.userError.error));
    } else {
      if (!passwordOk) {
        setError("Your password doesn't meet all the requirements yet.");
        return;
      }
      const result = await signUp({ username, password });
      if (result.status === "complete") {
        markAdminSession();
        router.push("/admin");
        return;
      }
      setError(signUpMessage(result.userError.error));
    }
  } catch {
    setError(
      isSignIn
        ? "Something went wrong. Please try again."
        : "Sign-up is closed."
    );
  }
}

  return (
    <div className="w-full max-w-100">
      <h1 className="mb-2 font-display text-4xl">
        {isSignIn ? "Welcome back" : "Create your admin account"}
      </h1>
      <p className="mb-8 text-soft">
        {isSignIn
          ? "Sign in to manage your portfolio."
          : "Temporary page. You'll delete it right after this."}
      </p>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl bg-[#F7E4E1] px-3.5 py-3 text-sm text-[#7A2E24]"
        >
          {error}
        </div>
      )}

      <form onSubmit={onSubmit}>
        <label className="mb-4.5 grid gap-1.5 text-sm font-semibold">
          Username
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            required
            disabled={pending}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="mb-6 grid gap-1.5 text-sm font-semibold">
          Password
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignIn ? "current-password" : "new-password"}
            required
            disabled={pending}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        {!isSignIn && (
          <ul
            aria-label="Password requirements"
            className="-mt-3 mb-6 grid gap-1 text-[13px]"
          >
            {rules.map((r) => (
              <li key={r.label} className={r.ok ? "text-leaf" : "text-soft"}>
                <span aria-hidden="true">{r.ok ? "✓" : "○"}</span> {r.label}
              </li>
            ))}
          </ul>
        )}

        <button
          type="submit"
          disabled={pending || (!isSignIn && !passwordOk)}
          className="w-full rounded-full bg-ink py-3.5 text-base font-semibold text-petal hover:bg-jac disabled:opacity-60"
        >
          {pending
            ? isSignIn
              ? "Signing in…"
              : "Creating account…"
            : isSignIn
              ? "Sign in"
              : "Create account"}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-soft">
        <Link href="/" className="text-ink underline underline-offset-4">
          Go back to the site
        </Link>
      </p>
    </div>
  );
}