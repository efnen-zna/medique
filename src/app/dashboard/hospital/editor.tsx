"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Sheet } from "../platform/forms";

type Props = {
  hospital: number;
  resource: string;
  action: string;
  title: string;
  submit?: string;
  method?: "POST" | "PATCH" | "DELETE";
  values?: Record<string, string | number | boolean>;
  primary?: boolean;
  danger?: boolean;
  children: ReactNode;
};
export function Editor({
  hospital,
  resource,
  action,
  title,
  submit = "Save",
  method = "POST",
  values,
  primary,
  danger,
  children,
}: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [credentials, setCredentials] = useState<{
    email: string;
    password: string;
  } | null>(null);
  const router = useRouter();
  function close() {
    setError("");
    setCredentials(null);
    setOpen(false);
  }
  function done() {
    close();
    router.refresh();
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const body: Record<string, unknown> = {
      ...Object.fromEntries(new FormData(event.currentTarget)),
      ...values,
      hospital,
    };
    for (const key of ["doctor", "department"])
      if (typeof body[key] === "string") body[key] = Number(body[key]);
    try {
      const response = await fetch("/api/hospital/" + resource, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) setError(result.error || "Unable to save.");
      else if (result.password) setCredentials(result);
      else done();
    } catch {
      setError("Connection interrupted. Refresh to check before retrying.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        className={primary ? "control primary" : "text-link"}
        onClick={() => setOpen(true)}
      >
        {primary && <Plus />}
        {action}
      </button>
      {open && (
        <Sheet
          title={title}
          subtitle="Hospital administration"
          locked={busy || !!credentials}
          close={() => {
            if (!busy && !credentials) close();
          }}
        >
          {credentials ? (
            <div className="p-fields">
              <h2 className="p-wide">Doctor account created</h2>
              <p className="p-wide">
                Save the password now and share it privately with the doctor. It
                is shown once. No email was sent.
              </p>
              <label className="p-wide">
                Sign-in email
                <input readOnly value={credentials.email} />
              </label>
              <label className="p-wide">
                Generated password
                <input
                  readOnly
                  autoComplete="off"
                  onFocus={(e) => e.currentTarget.select()}
                  value={credentials.password}
                />
              </label>
              <button className="control primary p-wide" onClick={done}>
                I’ve saved the password
              </button>
            </div>
          ) : (
            <form method="post" onSubmit={save}>
              <div className="p-fields">{children}</div>
              {error && (
                <p role="alert" className="p-error">
                  {error}
                </p>
              )}
              <footer className="p-actions">
                <button
                  type="button"
                  className="control"
                  disabled={busy}
                  onClick={close}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={"control primary" + (danger ? " danger" : "")}
                  disabled={busy}
                >
                  {busy ? "Saving…" : submit}
                </button>
              </footer>
            </form>
          )}
        </Sheet>
      )}
    </>
  );
}
