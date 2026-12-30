"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ChevronRight,
  ArrowUpRight,
  Ticket,
  Clock3,
  Stethoscope,
  CheckCheck,
} from "lucide-react";

const doctors = [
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
const records = names.map((name, i) => ({
  name,
  doc: i % 4,
  token: doctors[i % 4][3] + "-00" + (1 + Math.floor(i / 4)),
  status:
    i < 2 ? "Completed" : i < 6 ? "Consulting" : i === 8 ? "Missed" : "Waiting",
}));
export default function Desk({ view = "" }: { view?: string }) {
  const [search, set] = useState("");
  const [doc, setDoc] = useState(-1);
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
        <h1>{records[10].token}</h1>Dr. Sarah Joseph · Room 101
        <p>Now serving {records[2].token}</p>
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
        {overview && (
          <Link className="primary" href="/dashboard/queue">
            Open live queue <ChevronRight />
          </Link>
        )}
      </div>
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
                  {["Token", "Patient", "Doctor", "Room", "Status"].map((t) => (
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
