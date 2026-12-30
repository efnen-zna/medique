import {
  ArrowRight,
  ChevronRight,
  Clock3,
  ListChecks,
  Ticket,
  UserRoundCheck,
  UserRoundX,
} from "lucide-react";
import Link from "next/link";
import {
  inRoom,
  methods,
  money,
  useDesk,
  type Doctor,
  type Entry,
  type Status,
} from "./session";

export function Identity({ doctor }: { doctor: Doctor }) {
  return (
    <div className="identity">
      <span className="initials" aria-hidden>
        {doctor.name
          .split(/\s+/)
          .slice(0, 2)
          .map((n) => n[0])
          .join("")
          .toUpperCase()}
      </span>
      <div>
        <strong>Dr. {doctor.name}</strong>
        <span>{doctor.department}</span>
      </div>
    </div>
  );
}

export function Scoreboard() {
  const { records } = useDesk();
  const stats = [
    ["Registrations", "", Ticket],
    ["Waiting", "Waiting", Clock3],
    ["In consultation", "Consulting", UserRoundCheck],
    ["Completed", "Completed", ListChecks],
    ["Missed", "Missed", UserRoundX],
  ] as const;
  return (
    <div className="stats panel">
      {stats.map(([name, status, Icon]) => (
        <Link
          key={name}
          href={
            status ? "/dashboard/queue?status=" + status : "/dashboard/patients"
          }
        >
          <span>
            <Icon className={status} />
            {name}
          </span>
          <b>
            {status
              ? records.filter((r) => r.status === status).length
              : records.length}
          </b>
        </Link>
      ))}
    </div>
  );
}

export function PhysicianRows({ directory = false }: { directory?: boolean }) {
  const { records, doctors } = useDesk();

  const listing = directory ? doctors : doctors.slice(0, 4);
  return (
    <section className={"panel roster" + (directory ? " directory" : "")}>
      <div className="panel-heading">
        <h2>{directory ? "Doctor directory" : "Doctor queues"}</h2>
        {directory ? (
          <span>{doctors.length} doctors</span>
        ) : (
          <Link className="text-link" href="/dashboard/staff">
            All doctors <ArrowRight />
          </Link>
        )}
      </div>
      <div className="provider labels">
        <span>Doctor</span>
        <span className="room">Room</span>
        {directory && <span className="fee">OP fee</span>}
        <span>Now serving</span>
        <span>Waiting</span>
        <span />
      </div>
      {listing.map((doctor, doc) => {
        const { current, waiting } = inRoom(records, doc);
        return (
          <Link
            className="provider"
            key={doctor.prefix}
            href={"/dashboard/queue?doc=" + doctor.prefix}
          >
            <Identity doctor={doctor} />
            <span className="room">{doctor.room}</span>
            {directory && <span className="fee">{money(doctor.fee)}</span>}
            {current ? (
              <span className="token active-token">{current.token}</span>
            ) : (
              <span className="secondary">Available</span>
            )}
            <span className="load">
              <strong>{waiting.length}</strong>
              <span aria-hidden>
                {Array.from({ length: 8 }, (_, i) => (
                  <i key={i} data-filled={i < waiting.length} />
                ))}
              </span>
            </span>
            <ChevronRight />
          </Link>
        );
      })}
    </section>
  );
}
const total = (rows: Entry[]) =>
  rows.reduce((sum, r) => sum + Math.round(r.fee * 100), 0) / 100;
export function Collections() {
  const { records } = useDesk();
  const paid = records.filter((r) => r.method !== "Unpaid");
  const unpaid = records.filter((r) => r.method === "Unpaid");
  const collected = total(paid);
  const amounts = methods
    .slice(0, 3)
    .map((method) => ({
      method,
      value: total(paid.filter((r) => r.method === method)),
    }))
    .sort((a, b) => b.value - a.value);
  return (
    <section className="panel collections">
      <div className="panel-heading">
        <h2>OP collections</h2>
        <Link className="text-link" href="/dashboard/patients">
          Payments <ArrowRight />
        </Link>
      </div>
      <div className="breakdown">
        <strong>{money(collected)}</strong>
        <div className="payment-bar" aria-hidden>
          {amounts.map(
            ({ method, value }) =>
              value > 0 && (
                <i key={method} className={method} style={{ flex: value }} />
              ),
          )}
        </div>
        {amounts.map(({ method, value }) => (
          <Link key={method} href={"/dashboard/patients?payment=" + method}>
            <i className={method} />
            {method}
            <b>{money(value)}</b>
          </Link>
        ))}
      </div>
      <Link href="/dashboard/patients?payment=Unpaid" className="pending">
        <span>
          Unpaid · {unpaid.length} {unpaid.length === 1 ? "ticket" : "tickets"}
        </span>
        <b>{money(total(unpaid))}</b>
        <ChevronRight />
      </Link>
    </section>
  );
}
export function StatusLabel({ status }: { status: Status }) {
  return <span className={"status " + status}>{status}</span>;
}
