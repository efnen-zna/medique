"use client";
import Link from "next/link";
import { useState } from "react";
import { Plus, Monitor, X, CheckCircle2 } from "lucide-react";
import { Admin, Consultation, PatientTicket, Display } from "./desk/workspaces";
import { useDesk } from "./desk/session";
import { Forms, type Panel } from "./desk/forms";
import { Tickets, type Filters, type TicketHandler } from "./desk/tickets";
import { Collections, PhysicianRows, Scoreboard } from "./desk/overview";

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
  const { doctors } = useDesk();
  const [panel, show] = useState<Panel>();
  const [message, notify] = useState("");
  const [selectedPrefix, setPrefix] = useState(filters.doc ?? "");
  const [doctor, select] = useState(0);
  const handle: TicketHandler = (type, entry) => show({ type, entry });
  if (view === "patient") return <PatientTicket />;
  if (view === "display") return <Display />;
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
            onChange={(e) => {
              select(+e.target.value);
              notify("");
            }}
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
      {isDoctor && <Consultation doctor={doctor} handle={handle} />}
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
      {view === "admin" && <Admin />}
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
