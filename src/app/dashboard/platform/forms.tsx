"use client";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { Plus, X } from "lucide-react";
import { useState, type ReactNode, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function Sheet({
  title,
  subtitle,
  close,
  children,
}: {
  title: string;
  subtitle: string;
  close: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog open onClose={close} className="p-layer">
      <div className="p-shade" aria-hidden />
      <div className="p-stage">
        <DialogPanel className="p-panel">
          <div className="p-line p-panel-head">
            <div>
              <DialogTitle>{title}</DialogTitle>
              <p>{subtitle}</p>
            </div>
            <button
              className="control"
              type="button"
              onClick={close}
              aria-label="Close"
            >
              <X />
            </button>
          </div>
          {children}
        </DialogPanel>
      </div>
    </Dialog>
  );
}

export function useSave() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(path: string, method: string, body: object) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/platform/hospitals" + path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (response.ok) return result;
      setError(result.error || "Unable to save changes.");
    } catch {
      setError("Connection interrupted. Check the directory before retrying.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, submit };
}

const fields = [
  ["name", "Hospital name", 160],
  ["registration", "Registration number", 80],
  ["email", "Contact email", 254],
  ["phone", "Contact phone", 25],
  ["address", "Street address", 300],
  ["city", "City", 100],
  ["state", "State or region", 100],
] as const;

export function HospitalForm() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <button className="control primary" onClick={() => setOpen(true)}>
        <Plus />
        Add hospital
      </button>
      {open && (
        <HospitalEditor
          close={() => setOpen(false)}
          done={() => {
            setOpen(false);
            router.push("/dashboard/admin?hospital=platform");
            router.refresh();
          }}
        />
      )}
    </>
  );
}
function HospitalEditor({
  close,
  done,
}: {
  close: () => void;
  done: () => void;
}) {
  const { busy, error, submit } = useSave();
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (await submit("", "POST", body)) done();
  }
  return (
    <Sheet
      title="Add hospital"
      subtitle="Register a hospital before assigning a receptionist."
      close={() => {
        if (!busy) close();
      }}
    >
      <form onSubmit={save} method="post">
        <div className="p-fields">
          {fields.map(([key, label, max]) => (
            <label
              key={key}
              className={
                ["name", "registration", "address"].includes(key)
                  ? "p-wide"
                  : ""
              }
            >
              {label}
              <input
                name={key}
                required
                maxLength={max}
                type={
                  key === "email" ? "email" : key === "phone" ? "tel" : "text"
                }
              />
            </label>
          ))}
        </div>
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
          <button type="submit" className="control primary" disabled={busy}>
            {busy ? "Saving…" : "Register hospital"}
          </button>
        </footer>
      </form>
    </Sheet>
  );
}
