import { CalendarDays } from "lucide-react";
import { assignmentList, dailySchedule } from "@/db/queries/roster";
import { clinicDay, clinicToday } from "@/lib/clinic-date";
import { Editor } from "./editor";
import { formatFee } from "./fee";
import { SlotFields } from "./slot-fields";

export async function Schedule({
  hospital,
  date,
  doctor,
}: {
  hospital: number;
  date?: string | string[];
  doctor?: number;
}) {
  const today = clinicToday();
  const day = clinicDay.safeParse(date).data ?? today;
  const [rows, all] = await Promise.all([
    dailySchedule(hospital, day, doctor),
    doctor ? [] : assignmentList(hospital),
  ]);
  const roster = all.filter((r) => r.active);
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
  const editable = !doctor && day >= today;
  return (
    <section className="op-panel">
      <header>
        <div>
          <h2>{doctor ? "My schedule" : "Consultation schedule"}</h2>
          <p>
            India time · {rows.length}{" "}
            {rows.length === 1 ? "session" : "sessions"}
          </p>
        </div>
        <div className="op-buttons">
          <form className="op-date" method="get" key={day}>
            <input type="hidden" name="hospital" value={hospital} />
            <input
              aria-label="Consultation date"
              type="date"
              name="day"
              defaultValue={day}
              required
            />
            <button className="control">View</button>
          </form>
          {editable && roster.length > 0 && (
            <Editor
              hospital={hospital}
              resource="sessions"
              primary
              action="Add session"
              title="Schedule consultation"
              submit="Create session"
            >
              <SlotFields day={day} roster={roster} />
            </Editor>
          )}
        </div>
      </header>
      {!rows.length && (
        <p className="op-empty">
          {editable && !roster.length
            ? "Assign an active doctor to a department under Doctors to schedule a consultation."
            : "No consultations scheduled for this date."}
        </p>
      )}
      {rows.map(({ session: s, name, unit, active, issued }) => (
        <article key={s.id} className="op-row">
          <div className="op-title">
            <span className="p-symbol">
              <CalendarDays />
            </span>
            <div>
              <strong>
                {s.start.slice(0, 5)} – {s.end.slice(0, 5)}
              </strong>
              <p>
                {name} · {unit}
              </p>
            </div>
          </div>
          <div>
            Room {s.room}
            <p>
              Prefix {s.prefix} · {formatFee(s.fee)}
            </p>
          </div>
          <div className="op-buttons">
            <SessionBadge
              active={active}
              status={s.status}
              start={s.start}
              end={s.end}
              clock={clock}
              day={day}
              today={today}
            />
            {editable && s.status !== "closed" && (
              <>
                {active && (
                  <Editor
                    hospital={hospital}
                    resource="availability"
                    method="PATCH"
                    title={name + " · " + unit}
                    action={s.status === "break" ? "Resume" : "Pause"}
                    submit={
                      s.status === "break" ? "Resume session" : "Pause session"
                    }
                    values={{
                      id: s.id,
                      status: s.status === "break" ? "open" : "break",
                    }}
                  >
                    <p className="p-wide">
                      {s.status === "break"
                        ? "Resume the scheduled consultation?"
                        : "Pause this consultation without changing its queue?"}
                    </p>
                  </Editor>
                )}
                <Editor
                  hospital={hospital}
                  resource="availability"
                  method="PATCH"
                  title={name + " · " + unit}
                  action="Close"
                  submit="Close session"
                  danger
                  values={{ id: s.id, status: "closed" }}
                >
                  <p className="p-wide">
                    Close the {s.start.slice(0, 5)} session in room {s.room}?
                    This releases the time slot. The token prefix stays reserved
                    and the session cannot be reopened.
                  </p>
                </Editor>
              </>
            )}
            {issued && !doctor && <p>Tickets issued · fee locked</p>}
            {editable && !issued && active && s.status !== "closed" && (
              <Editor
                hospital={hospital}
                resource="sessions"
                action="Edit session"
                title={name + " · " + unit}
                method="PATCH"
                values={{ id: s.id }}
              >
                <SlotFields day={day} roster={[]} session={s} />
              </Editor>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}

function SessionBadge({
  active,
  status,
  start,
  end,
  clock,
  day,
  today,
}: {
  active: boolean;
  status: string;
  start: string;
  end: string;
  clock: string;
  day: string;
  today: string;
}) {
  let label = "Available";
  if (status === "closed") label = "Closed";
  else if (day < today || (day === today && clock >= end.slice(0, 5)))
    label = "Ended";
  else if (!active) label = "Disabled";
  else if (status === "break") label = "Paused";
  else if (day > today || clock < start.slice(0, 5)) label = "Scheduled";
  return (
    <span
      className={
        "op-badge " +
        (label === "Available" ? "on" : label === "Paused" ? "paused" : "")
      }
    >
      {label}
    </span>
  );
}
