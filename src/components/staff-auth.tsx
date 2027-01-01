"use client";

import { ArrowRight, Eye, EyeOff, LogOut } from "lucide-react";
import { useState, type FormEvent } from "react";

export function SignIn() {
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const inputs = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(inputs)),
      });
      if (response.ok) {
        window.location.replace("/dashboard");
        return;
      }
      setError(
        response.status === 429
          ? "Too many attempts. Try again in a minute."
          : response.status === 401
            ? "Check your email and password."
            : "Sign in unavailable. Please contact your administrator.",
      );
    } catch {
      setError("Connection failed. Try again.");
    }
    setBusy(false);
  }
  return (
    <form method="post" onSubmit={login} className="mt-6 grid gap-5">
      <label className="grid gap-2 font-semibold">
        Work email
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          maxLength={255}
          className="h-11"
        />
      </label>
      <div>
        <label className="font-semibold" htmlFor="password">
          Password
        </label>
        <div className="relative mt-2">
          <input
            id="password"
            type={visible ? "text" : "password"}
            name="password"
            required
            maxLength={128}
            autoComplete="current-password"
            className="h-11 w-full pr-12!"
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-(--muted)"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-(--red)!">
          {error}
        </p>
      )}
      <button className="control primary h-11" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
        <ArrowRight />
      </button>
    </form>
  );
}

export function SignOut() {
  const [error, setError] = useState(false);
  async function logout() {
    const response = await fetch("/api/auth/sign-out", {
      method: "POST",
    }).catch(() => null);
    if (response?.ok) window.location.replace("/login");
    else setError(true);
  }
  return (
    <div>
      <button className="control" onClick={logout}>
        <LogOut />
        Sign out
      </button>
      {error && <p role="alert">Sign out failed. Try again.</p>}
    </div>
  );
}
