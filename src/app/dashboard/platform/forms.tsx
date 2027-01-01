"use client";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import type { hospitals } from "@/db/schema";
import { Plus, X, ChevronRight } from "lucide-react";
import { useState, type ReactNode, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function Sheet({
  title,
  subtitle,
  close,
  children,
  locked,
}: {
  title: string;
  subtitle: string;
  close: () => void;
  children: ReactNode;
  locked?: boolean;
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
              disabled={locked}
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
  return { busy, error, submit, clear: () => setError("") };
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

type Hospital = typeof hospitals.$inferSelect;

type Admin = { name: string; email: string };
export function HospitalForm({
  record,
  admins = [],
}: {
  record?: Hospital;
  admins?: Admin[];
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      {record ? (
        <button
          className="text-link p-manage"
          aria-label={"Manage " + record.name}
          onClick={() => setOpen(true)}
        >
          Manage
          <ChevronRight />
        </button>
      ) : (
        <button className="control primary" onClick={() => setOpen(true)}>
          <Plus />
          Add hospital
        </button>
      )}
      {open && (
        <HospitalEditor
          admins={admins}
          record={record}
          close={() => setOpen(false)}
          done={() => {
            setOpen(false);
            if (!record) router.push("/dashboard/admin?hospital=platform");
            router.refresh();
          }}
        />
      )}
    </>
  );
}
function HospitalEditor({
  admins,
  record,
  close,
  done,
}: {
  close: () => void;
  done: () => void;
  admins: Admin[];
  record?: Hospital;
}) {
  const { busy, error, submit, clear } = useSave();
  const [tab, setTab] = useState("Details");
  const [credentials, setCredentials] = useState<{
    email: string;
    password: string;
  } | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  async function changeAccess() {
    if (!record || !confirmed) return;
    if (
      await submit("/status", "PATCH", {
        id: record.id,
        version: record.version,
        active: !record.active,
      })
    )
      done();
  }
  async function grant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await submit("/admins", "POST", {
      ...Object.fromEntries(new FormData(event.currentTarget)),
      hospital: record?.id,
    });
    if (result) setCredentials(result);
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    const result = record
      ? await submit("", "PATCH", {
          ...body,
          id: record.id,
          version: record.version,
        })
      : await submit("", "POST", body);
    if (result) done();
  }
  return (
    <Sheet
      locked={busy || !!credentials}
      title={record ? record.name : "Add hospital"}
      subtitle={
        record
          ? "Hospital #" +
            record.id +
            " · " +
            (record.active ? "Active" : "Suspended")
          : "Register a hospital before assigning a receptionist."
      }
      close={() => {
        if (!busy && !credentials) close();
      }}
    >
      {record && !credentials && (
        <nav className="p-tabs" aria-label="Manage hospital">
          {["Details", "Admins", "Access"].map((label) => (
            <button
              key={label}
              disabled={busy}
              aria-pressed={tab === label}
              onClick={() => {
                clear();
                setConfirmed(false);
                setTab(label);
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      )}
      {credentials ? (
        <div className="p-fields">
          <h2 className="p-wide">Admin account created</h2>
          <p className="p-wide">
            Save these credentials now and share them privately with the
            receptionist. The password is shown once. No email was sent.
          </p>
          <label className="p-wide">
            Sign-in email
            <input readOnly value={credentials.email} />
          </label>
          <label className="p-wide">
            Generated password
            <input
              autoComplete="off"
              readOnly
              onFocus={(e) => e.currentTarget.select()}
              value={credentials.password}
            />
          </label>
          <button className="control primary p-wide" onClick={done}>
            I’ve saved the password
          </button>
        </div>
      ) : record && tab === "Access" ? (
        <div className="p-access">
          <h2>{record.active ? "Suspend hospital" : "Reactivate hospital"}</h2>
          <p>
            {record.active
              ? "Receptionists and doctors will lose access to this hospital on their next request. Staff at other hospitals keep their access. Hospital records and memberships are preserved."
              : "Existing staff will regain access to this hospital. Sign-in credentials and queue records stay the same."}
          </p>
          <label>
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            <span>
              I confirm I want to {record.active ? "suspend" : "reactivate"}{" "}
              <strong>{record.name}</strong>.
            </span>
          </label>
          {error && (
            <p role="alert" className="p-error">
              {error}
            </p>
          )}
          <button
            className={"control primary" + (record.active ? " danger" : "")}
            disabled={busy || !confirmed}
            onClick={changeAccess}
          >
            {busy
              ? "Saving…"
              : record.active
                ? "Suspend hospital"
                : "Reactivate hospital"}
          </button>
        </div>
      ) : record && tab === "Admins" ? (
        <>
          <div className="p-fields">
            <h2 className="p-wide">Hospital admins ({admins.length})</h2>
            {admins.map((admin) => (
              <div className="p-wide p-person" key={admin.email}>
                <strong>{admin.name}</strong>
                <p>{admin.email}</p>
              </div>
            ))}
            {!admins.length && (
              <p className="p-wide">No receptionist accounts assigned.</p>
            )}
          </div>
          {record.active ? (
            <form method="post" onSubmit={grant}>
              <div className="p-fields">
                <h2 className="p-wide">Create hospital admin</h2>
                <label className="p-wide">
                  Full name
                  <input required maxLength={255} name="name" />
                </label>
                <label className="p-wide">
                  Work email
                  <input required maxLength={254} type="email" name="email" />
                </label>
                <p className="p-wide">
                  This account grants reception access to {record.name} only.
                </p>
              </div>
              {error && (
                <p role="alert" className="p-error">
                  {error}
                </p>
              )}
              <footer className="p-actions">
                <button className="control primary" disabled={busy}>
                  {busy ? "Creating…" : "Create admin account"}
                </button>
              </footer>
            </form>
          ) : (
            <p className="p-fields">
              Activate this hospital to issue accounts.
            </p>
          )}
        </>
      ) : (
        <form key="hospital" onSubmit={save} method="post">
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
                  defaultValue={record?.[key] ?? ""}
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
              {busy ? "Saving…" : record ? "Save changes" : "Register hospital"}
            </button>
          </footer>
        </form>
      )}
    </Sheet>
  );
}
