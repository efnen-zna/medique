"use client";
import Link from "next/link";
import { useState } from "react";
import { Plus, Monitor, X, CheckCircle2 } from "lucide-react";
import { useDesk, inRoom } from "./desk/session";
import { Forms, type Panel } from "./desk/forms";
import { Tickets, type Filters, type TicketHandler } from "./desk/tickets";
import {
  Collections,
  PhysicianRows,
  Scoreboard,
  StatusLabel,
} from "./desk/overview";

const pages: Record<string, string> = {
  "": "Overview",
  patients: "Patients & payments",
  queue: "Live queue",
  staff: "Doctors",
  doctor: "Consultation",
  admin: "Hospitals",
  display: "Now serving",
  patient: "My token",
};
export default function Desk({
  view = "",
  filters = {},
}: {
  view?: string;
  filters?: Filters;
}) {
  const { records, doctors, tracked } = useDesk();
  const [panel, show] = useState<Panel>();
  const [message, notify] = useState("");
  const [selectedPrefix, setPrefix] = useState(filters.doc ?? "");
  const [doctor, select] = useState(0);
  const handle: TicketHandler = (type, entry) => show({ type, entry });
  const ticket = records.find((r) => r.token === tracked)!;
  const isStaff = view === "staff";
  const isDoctor = view === "doctor";
  const desk = ["", "patients", "staff", "queue"].includes(view);
  return (
    <>
      <div className="page-title">
        <h1>{pages[view]}</h1>
        {!view && (
          <Link className="control display-link" href="/dashboard/display">
            <Monitor />
            Waiting room
          </Link>
        )}
        {desk && (
          <button
            className="control primary"
            onClick={() =>
              show(
                isStaff
                  ? { type: "Add doctor" }
                  : {
                      type: "Register patient",
                      doctor: Math.max(
                        0,
                        doctors.findIndex((d) => d.prefix === selectedPrefix),
                      ),
                    },
              )
            }
          >
            <Plus />
            {isStaff ? "Add doctor" : "Register patient"}
          </button>
        )}
        {isDoctor && (
          <select
            aria-label="Consulting doctor"
            value={doctor}
            onChange={(e) => select(+e.target.value)}
          >
            {doctors.map((d, i) => (
              <option value={i} key={d.prefix}>
                Dr. {d.name}
              </option>
            ))}
          </select>
        )}
      </div>
      {message && (
        <div className="notice" role="status">
          <CheckCircle2 />
          {message}
          <button
            className="plain-icon"
            aria-label="Dismiss"
            onClick={() => notify("")}
          >
            <X />
          </button>
        </div>
      )}
      {!view && (
        <>
          <Scoreboard />
          <div className="split">
            <PhysicianRows />
            <Collections />
          </div>
        </>
      )}
      {isStaff && <PhysicianRows directory />}
      {((desk && !isStaff) || isDoctor) && (
        <Tickets
          filters={filters}
          onFilterDoctor={setPrefix}
          view={view}
          handle={handle}
          key={doctor}
          doctor={isDoctor ? doctor : undefined}
        />
      )}
      {view === "admin" && (
        <section className="panel panel-heading">
          <h2>Lakeside Hospital · Alappuzha</h2>
          {doctors.length} doctors · {records.length} OP tickets
        </section>
      )}
      {view === "display" && (
        <div className="panel">
          {doctors.map((d, i) => (
            <div className="panel-heading" key={d.prefix}>
              <h2>
                Dr. {d.name} · Room {d.room}
              </h2>
              <b className="token">
                {inRoom(records, i).current?.token ?? "Available"}
              </b>
            </div>
          ))}
        </div>
      )}
      {view === "patient" && (
        <div className="panel panel-heading">
          <h2>
            {ticket.token} · Dr. {doctors[ticket.doc].name} · Room{" "}
            {doctors[ticket.doc].room}
          </h2>
          <StatusLabel status={ticket.status} />
          Now serving {inRoom(records, ticket.doc).current?.token ?? "—"}
        </div>
      )}
      {panel && (
        <Forms
          panel={panel}
          close={() => show(undefined)}
          notice={notify}
          consult={isDoctor}
        />
      )}
    </>
  );
}
