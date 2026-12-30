"use client";
import Link from "next/link";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { createContext, useContext, useState } from "react";
import {
  Plus,
  ArrowUpRight,
  Ticket,
  Clock3,
  Stethoscope,
  CheckCheck,
} from "lucide-react";

const initialDoctors = [
  ["Anjali Nair", "Dermatology", "204", "D"],
  ["Rahul Thomas", "Cardiology", "102", "C"],
  ["Sarah Joseph", "General medicine", "101", "G"],
  ["Arjun Kumar", "Orthopaedics", "305", "O"],
];
const names = [
  "Meera Das",
  "Rohan Mathew",
  "Aisha Ali",
  "Nikhil Raj",
  "Anu Roy",
  "Vivek Menon",
  "Hana John",
  "Thomas Paul",
  "Sara Joseph",
  "Arun Dev",
  "Neha Rao",
  "Amal Shah",
];
const initialRecords = names.map((name, i) => ({
  name,
  doc: i % 4,
  token: initialDoctors[i % 4][3] + "-00" + (1 + Math.floor(i / 4)),
  status:
    i < 2 ? "Completed" : i < 6 ? "Consulting" : i === 8 ? "Missed" : "Waiting",
}));

type Entry = (typeof initialRecords)[number] & {
  language?: string;
  method?: string;
  fee?: number;
  phone?: string;
};
function useDemo() {
  const [records, setRecords] = useState<Entry[]>(initialRecords);
  const [doctors, setDoctors] = useState(initialDoctors);
  return { records, setRecords, doctors, setDoctors };
}
const Demo = createContext<ReturnType<typeof useDemo> | null>(null);
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const state = useDemo();
  return <Demo.Provider value={state}>{children}</Demo.Provider>;
}
export default function Desk({ view = "" }: { view?: string }) {
  const { records, setRecords, doctors, setDoctors } = useContext(Demo)!;
  const [modal, show] = useState("");
  const [notice, notify] = useState("");
  const [returning, choose] = useState<Entry>();
  const [search, set] = useState("");
  const [doc, setDoc] = useState(-1);
  function update(r: Entry, status: string) {
    setRecords(
      records.map((x) => (x.token === r.token ? { ...x, status } : x)),
    );
  }
  const selected =
    records.find(
      (r) => r.phone !== undefined && r.token === records.at(-1)?.token,
    ) ?? records.find((r) => r.token === "G-003")!;
  const list = records.filter(
    (r) =>
      (doc < 0 || doc === r.doc) &&
      [r.name, r.token].join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const overview = !view;
  const metrics = [
    ["OP tickets", records.length, Ticket],
    ["Waiting", records.filter((r) => r.status === "Waiting").length, Clock3],
    [
      "Consulting",
      records.filter((r) => r.status === "Consulting").length,
      Stethoscope,
    ],
    [
      "Completed",
      records.filter((r) => r.status === "Completed").length,
      CheckCheck,
    ],
  ] as const;
  const selector = (
    <select
      aria-label="Doctor"
      value={doc}
      onChange={(e) => setDoc(+e.target.value)}
    >
      <option value="-1">All doctors</option>
      {doctors.map(([name], i) => (
        <option key={name} value={i}>
          Dr. {name}
        </option>
      ))}
    </select>
  );
  if (view === "admin")
    return (
      <>
        <h1>Hospitals</h1>
        <section>
          <h2>Lakeside Hospital · Alappuzha</h2>
          <p>
            {doctors.length} doctors · {records.length} OP tickets today
          </p>
        </section>
      </>
    );
  if (view === "patient")
    return (
      <section className="ticket">
        <small>Your token</small>
        <h1>{selected.token}</h1>Dr. {doctors[selected.doc][0]} · Room{" "}
        {doctors[selected.doc][2]}
        <p>{selected.status}</p>
        <p>
          Now serving{" "}
          {records.find(
            (r) => r.doc === selected.doc && r.status === "Consulting",
          )?.token ?? "—"}
        </p>
      </section>
    );
  const board = (
    <section>
      <div className="row">
        <h2>{view === "display" ? "Now serving" : "Doctor availability"}</h2>
        {overview && (
          <Link href="/dashboard/staff">
            All doctors <ArrowUpRight />
          </Link>
        )}
      </div>
      {doctors.map(([name, dept, room, prefix], i) => {
        const q = records.filter((r) => r.doc === i);
        return (
          <div className="provider" key={prefix}>
            <b className="avatar">{name.split(" ").map((s) => s[0])}</b>
            <div>
              <strong>Dr. {name}</strong>
              <p>{dept}</p>
            </div>
            <span>Room {room}</span>
            <b className="tag">
              {q.find((r) => r.status === "Consulting")?.token || "Available"}
            </b>
            {view !== "display" && (
              <span>
                {q.filter((r) => r.status === "Waiting").length} waiting
              </span>
            )}
          </div>
        );
      })}
    </section>
  );
  if (view === "display") return <div className="tv">{board}</div>;
  return (
    <>
      <div className="row title">
        <div>
          <p>Outpatient department</p>
          <h1>
            {overview
              ? "Today’s overview"
              : view === "queue"
                ? "Live queue"
                : view === "patients"
                  ? "Patients"
                  : view === "staff"
                    ? "Doctors"
                    : "Consultation"}
          </h1>
        </div>
        {view !== "doctor" && (
          <button
            className="primary"
            onClick={() =>
              show(view === "staff" ? "Add doctor" : "Register patient")
            }
          >
            <Plus />
            {view === "staff" ? "Add doctor" : "Register patient"}
          </button>
        )}
      </div>
      {notice && (
        <section role="status" className="row">
          {notice}
          <button onClick={() => notify("")}>Dismiss</button>
        </section>
      )}
      <Dialog open={!!modal} onClose={() => show("")} className="overlay">
        <DialogPanel
          className="modal"
          as="form"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const field = (key: string) => String(data.get(key) ?? "").trim();
            if (modal === "Reinsert" && returning) {
              const q = records.filter((r) => r !== returning);
              const before = q.findIndex((r) => r.token === field("before"));
              q.splice(before < 0 ? q.length : before, 0, {
                ...returning,
                status: "Waiting",
              });
              setRecords(q);
              notify(returning.token + " returned to the queue");
            } else if (modal === "Add doctor") {
              const prefix = field("prefix").toUpperCase();
              if (doctors.some((d) => d[3] === prefix)) {
                e.currentTarget
                  .querySelector<HTMLInputElement>("[name=prefix]")
                  ?.setCustomValidity("Prefix already in use");
                e.currentTarget.reportValidity();
                return;
              }
              setDoctors([
                ...doctors,
                [field("name"), field("department"), field("room"), prefix],
              ]);
            } else {
              const id = +field("doc");
              const token =
                doctors[id][3] +
                "-" +
                String(records.filter((r) => r.doc === id).length + 1).padStart(
                  3,
                  "0",
                );
              setRecords([
                ...records,
                {
                  name: field("name"),
                  doc: id,
                  token,
                  status: "Waiting",
                  fee: +field("fee"),
                  method: field("method"),
                  language: field("language"),
                  phone: field("phone"),
                },
              ]);
              setDoc(-1);
              set("");
              notify(
                token +
                  " · Room " +
                  doctors[id][2] +
                  " · ₹" +
                  field("fee") +
                  " · " +
                  field("method") +
                  (field("phone")
                    ? " · " + field("language") + " SMS simulated"
                    : " · No SMS"),
              );
            }
            show("");
          }}
        >
          <DialogTitle as="h2">{modal}</DialogTitle>
          <p>Demo only. Use fictional details. Refreshing clears changes.</p>
          {modal === "Reinsert" ? (
            <label>
              Place {returning?.token} before
              <select name="before">
                {records
                  .filter(
                    (r) => r.doc === returning?.doc && r.status === "Waiting",
                  )
                  .map((r) => (
                    <option key={r.token}>{r.token}</option>
                  ))}
                <option>End of queue</option>
              </select>
            </label>
          ) : (
            <>
              <label>
                Name
                <input name="name" required pattern=".*\S.*" />
              </label>
              {modal === "Add doctor" ? (
                <>
                  <label>
                    Department
                    <input name="department" required />
                  </label>
                  <label>
                    Room
                    <input name="room" required />
                  </label>
                  <label>
                    Token prefix
                    <input
                      name="prefix"
                      required
                      pattern="[a-zA-Z]{1,4}"
                      onInput={(e) => e.currentTarget.setCustomValidity("")}
                    />
                  </label>
                </>
              ) : (
                <>
                  <label>
                    Mobile number (optional)
                    <input
                      name="phone"
                      type="tel"
                      pattern="[0-9]{10}"
                      placeholder="10 digits"
                    />
                  </label>
                  <label>
                    SMS language
                    <select name="language">
                      {["Malayalam", "English", "Hindi", "Tamil"].map((l) => (
                        <option key={l}>{l}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Doctor
                    <select name="doc" defaultValue={Math.max(0, doc)}>
                      {doctors.map(([name], i) => (
                        <option value={i} key={i}>
                          Dr. {name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    OP fee (₹)
                    <input
                      name="fee"
                      type="number"
                      required
                      min="0"
                      step=".01"
                      defaultValue="300"
                    />
                  </label>
                  <label>
                    Payment
                    <select name="method">
                      <option>Cash</option>
                      <option>UPI</option>
                      <option>Card</option>
                      <option>Unpaid</option>
                    </select>
                  </label>
                </>
              )}
            </>
          )}
          <button className="primary">
            {modal === "Register patient" ? "Generate token" : "Save"}
          </button>
          <button type="button" onClick={() => show("")}>
            Cancel
          </button>
        </DialogPanel>
      </Dialog>
      {overview && (
        <div className="metrics">
          {metrics.map(([label, count, Icon]) => (
            <div key={label}>
              <p>
                <Icon />
                {label}
              </p>
              <strong>{count}</strong>
            </div>
          ))}
        </div>
      )}
      {(overview || view === "staff") && board}
      {view !== "staff" && (
        <section>
          <div className="row">
            <h2>{overview ? "Active queue" : "OP tickets"}</h2>
            {!overview && (
              <input
                placeholder="Find name or token"
                aria-label="Search"
                value={search}
                onChange={(e) => set(e.target.value)}
              />
            )}
            {selector}
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Token",
                    "Patient",
                    "Doctor",
                    "Room",
                    "Status",
                    "Actions",
                  ].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list
                  .filter((r) => !overview || r.status !== "Completed")
                  .map((r) => (
                    <tr key={r.token}>
                      <td>
                        <strong>{r.token}</strong>
                      </td>
                      <td>{r.name}</td>
                      <td>Dr. {doctors[r.doc][0]}</td>
                      <td>{doctors[r.doc][2]}</td>
                      <td>
                        <span className={"tag " + r.status}>{r.status}</span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          {r.status === "Missed" && view !== "doctor" && (
                            <button
                              onClick={() => {
                                choose(r);
                                show("Reinsert");
                              }}
                            >
                              Reinsert
                            </button>
                          )}
                          {view === "doctor" && r.status === "Consulting" && (
                            <button onClick={() => update(r, "Completed")}>
                              Complete
                            </button>
                          )}
                          {r.status === "Waiting" &&
                            view === "doctor" &&
                            records.find(
                              (x) => x.doc === r.doc && x.status === "Waiting",
                            ) === r &&
                            !records.some(
                              (x) =>
                                x.doc === r.doc && x.status === "Consulting",
                            ) && (
                              <button onClick={() => update(r, "Consulting")}>
                                Call next
                              </button>
                            )}
                          {(r.status === "Waiting" ||
                            r.status === "Consulting") && (
                            <button onClick={() => update(r, "Missed")}>
                              Mark missed
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {!list.length && <p className="row">No matching tickets</p>}
        </section>
      )}
    </>
  );
}
