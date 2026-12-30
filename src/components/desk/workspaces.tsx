import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  DoorOpen,
  Hospital,
  Maximize,
  Minimize,
  UserRoundX,
} from "lucide-react";
import { useDesk, inRoom } from "./session";
import { Identity, StatusLabel } from "./overview";
import type { TicketHandler } from "./tickets";

export function Consultation({
  doctor,
  handle,
}: {
  doctor: number;
  handle: TicketHandler;
}) {
  const { records, doctors, update } = useDesk();
  const { current, waiting, completed } = inRoom(records, doctor);
  const next = waiting[0];
  const provider = doctors[doctor];
  function advance() {
    if (current) update(current.token, { status: "Completed" });
    if (next) update(next.token, { status: "Consulting" });
  }
  return (
    <section className="panel station">
      <div className="panel-heading">
        <h2>
          {provider.department} · Room {provider.room}
        </h2>
        <span>{completed.length} completed</span>
      </div>
      <div className="visit">
        <div>
          <p>Now serving</p>
          {current ? (
            <>
              <b className="token">{current.token}</b>
              <h2>{current.name}</h2>
            </>
          ) : (
            <h2>Room available</h2>
          )}
        </div>
        <div>
          <p>Up next · {waiting.length} waiting</p>
          {next ? (
            <>
              <b className="token">{next.token}</b>
              <h2>{next.name}</h2>
            </>
          ) : (
            <h2>Queue clear</h2>
          )}
        </div>
      </div>
      {(current || next) && (
        <div className="station-actions">
          {current && (
            <button className="control" onClick={() => handle("miss", current)}>
              <UserRoundX />
              Mark missed
            </button>
          )}
          {current && next && (
            <button
              className="control"
              onClick={() => update(current.token, { status: "Completed" })}
            >
              Complete only
            </button>
          )}
          <button className="control primary" onClick={advance}>
            {next
              ? current
                ? "Complete & call next"
                : "Call next"
              : "Complete"}
            {next ? <ArrowRight /> : <Check />}
          </button>
        </div>
      )}
    </section>
  );
}

export function PatientTicket() {
  const { tracked, doctors, records } = useDesk();
  const ticket = records.find((r) => r.token === tracked)!;
  const d = doctors[ticket.doc];
  const { current, waiting } = inRoom(records, ticket.doc);
  const position = waiting.indexOf(ticket);
  const guidance = {
    Waiting:
      position === 0
        ? "You’re next. Please wait near the room."
        : position <= 5
          ? "Please make your way to the waiting area."
          : "Please wait for your token to be called.",
    Consulting:
      "Your token has been called. Please go to the consultation room.",
    Missed: "Please speak to reception to rejoin the queue.",
    Completed: "Your consultation is complete.",
  };
  return (
    <section className="panel patient-pass">
      <div className="panel-heading">
        <h1>My token</h1>
        <StatusLabel status={ticket.status} />
      </div>
      <div className="pass-number">
        <b className="token">{ticket.token}</b>
        <p>{guidance[ticket.status]}</p>
      </div>
      <div className="pass-provider">
        <Identity doctor={d} />
        <strong>
          <DoorOpen />
          Room {d.room}
        </strong>
      </div>
      <div className="pass-summary">
        <div>
          <p>Now serving</p>
          <b className="token">{current?.token ?? "—"}</b>
        </div>
        <div>
          <p>Waiting ahead</p>
          <b>{position < 0 ? "—" : position}</b>
        </div>
      </div>
    </section>
  );
}

export function Display() {
  const { records, doctors } = useDesk();
  const panel = useRef<HTMLElement>(null);
  const [full, setFull] = useState(false);
  const [page, setPage] = useState(0);
  const pages = Math.ceil(doctors.length / 4);
  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === panel.current);
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("keydown", close);
    };
  }, []);
  useEffect(() => {
    if (pages === 1) return;
    const timer = setInterval(() => setPage((p) => (p + 1) % pages), 10000);
    return () => clearInterval(timer);
  }, [pages]);
  async function toggle() {
    if (full) {
      if (document.fullscreenElement) await document.exitFullscreen();
      setFull(false);
    } else {
      // Some mobile browsers only support fullscreen for video.
      setFull(true);
      try {
        await panel.current?.requestFullscreen?.();
      } catch {
        /* Keep the in-page display. */
      }
    }
  }
  return (
    <section className="display" ref={panel} data-full={full}>
      <div className="page-title">
        <h1>{full ? "Lakeside Hospital" : "Waiting room"}</h1>
        {pages > 1 && (
          <span>
            {page + 1} / {pages}
          </span>
        )}
        <button className="control" onClick={toggle}>
          {full ? (
            <>
              <Minimize />
              Exit full screen
            </>
          ) : (
            <>
              <Maximize />
              Full screen
            </>
          )}
        </button>
      </div>
      <div className="panel board">
        <div className="board-row labels">
          <span>Department</span>
          <span>Room</span>
          <span>Now serving</span>
          <span>Next</span>
        </div>
        {doctors.slice(page * 4, page * 4 + 4).map((d, i) => {
          const { current, waiting } = inRoom(records, page * 4 + i);
          return (
            <div key={d.prefix} className="board-row">
              <div>
                <strong>{d.department}</strong>
                <p>Dr. {d.name}</p>
              </div>
              <b>{d.room}</b>
              <b className="token">{current?.token ?? "—"}</b>
              <span className="token">{waiting[0]?.token ?? "—"}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Admin() {
  const { records, doctors } = useDesk();
  const departments = [...new Set(doctors.map((d) => d.department))];
  return (
    <section className="panel sites">
      <div className="panel-heading">
        <h2>Hospital directory</h2>1 hospital
      </div>
      <details open>
        <summary>
          <Hospital />
          <div>
            <strong>Lakeside Hospital</strong>
            <p>Alappuzha, Kerala</p>
          </div>
          <ChevronDown />
        </summary>
        <div className="network-totals">
          {[
            ["Departments", departments.length],
            ["Doctors", doctors.length],
            ["OP tickets", records.length],
            [
              "Consultations completed",
              records.filter((r) => r.status === "Completed").length,
            ],
          ].map(([name, count]) => (
            <div key={name}>
              <p>{name}</p>
              <b>{count}</b>
            </div>
          ))}
        </div>
        <div className="panel-heading">
          <h2>Department activity</h2>
        </div>
        <div className="unit labels">
          <span>Department</span>
          <span>Doctors</span>
          <span>Tickets</span>
          <span>Waiting</span>
        </div>
        {departments.map((name) => {
          const rows = records.filter(
            (r) => doctors[r.doc].department === name,
          );
          return (
            <div key={name} className="unit">
              <strong>{name}</strong>
              <span>{doctors.filter((d) => d.department === name).length}</span>
              <span>{rows.length}</span>
              <span>{rows.filter((r) => r.status === "Waiting").length}</span>
            </div>
          );
        })}
      </details>
    </section>
  );
}
