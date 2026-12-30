import { useRef, useEffect, useState } from "react";
import { Menu, MenuButton, MenuItems, MenuItem } from "@headlessui/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  ListRestart,
  Search,
  SearchX,
  TicketCheck,
  UserRoundX,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  inRoom,
  methods,
  money,
  statuses,
  useDesk,
  type Entry,
} from "./session";
import { StatusLabel } from "./overview";

export type TicketAction = "details" | "reinsert" | "miss";
export type TicketHandler = (action: TicketAction, entry: Entry) => void;
export type Filters = { doc?: string; status?: string; payment?: string };
type ListProps = {
  view: string;
  filters?: Filters;
  handle: TicketHandler;
  doctor?: number;
  onFilterDoctor: (prefix: string) => void;
};
export function Tickets({
  view,
  filters = {},
  handle,
  doctor,
  onFilterDoctor,
}: ListProps) {
  const { doctors, records, update } = useDesk();
  const overview = view === "";
  const ledger = view === "patients";
  const consult = view === "doctor";
  const searchRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [prefix, setPrefix] = useState(
    doctors.some((d) => d.prefix === filters.doc) ? filters.doc! : "",
  );
  const [payment, setPayment] = useState(
    methods.find((m) => m === filters.payment) || "",
  );
  const [status, setStatus] = useState(
    statuses.find((s) => s === filters.status) || "",
  );
  const [page, setPage] = useState(0);
  const size = overview ? 6 : 12;
  const find = search.toLowerCase().trim();
  const filtered = records.filter((r) => {
    const d = doctors[r.doc];
    return (
      (!prefix || d.prefix === prefix) &&
      (doctor === undefined || r.doc === doctor) &&
      (!payment || payment === r.method) &&
      (!overview || r.status !== "Completed") &&
      (!consult || r.status !== "Completed") &&
      (!find ||
        [r.name, r.token, r.phone, d.name].some((value) =>
          value.toLowerCase().includes(find),
        ))
    );
  });
  const visible = filtered.filter((r) => !status || status === r.status);
  // Keep waiting patients in reception order, including manual reinsertions.
  if (ledger) visible.sort((a, b) => b.time.localeCompare(a.time));
  else if (!overview)
    visible.sort(
      (a, b) => statuses.indexOf(a.status) - statuses.indexOf(b.status),
    );
  const pages = Math.max(1, Math.ceil(visible.length / size));
  const current = Math.min(page, pages - 1);
  const from = current * size;
  const range = visible.slice(from, from + size);
  const statusesShown = overview || consult ? statuses.slice(0, 3) : statuses;
  function clear() {
    setSearch("");
    setPrefix("");
    onFilterDoctor("");
    setPayment("");
    setStatus("");
    setPage(0);
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !document.querySelector('[role="dialog"],[role="menu"]') &&
        !(
          e.target instanceof HTMLElement &&
          e.target.matches("input,select,textarea")
        )
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <section className="panel tickets">
      <div className="panel-heading">
        <h2>
          {overview
            ? "Active queue"
            : ledger
              ? "Registration history"
              : consult
                ? "Session queue"
                : "Queue register"}
        </h2>
        {overview && (
          <Link className="text-link" href="/dashboard/queue">
            View full queue <ArrowRight />
          </Link>
        )}
        {!overview && (
          <span>
            {visible.length} {visible.length === 1 ? "ticket" : "tickets"}
          </span>
        )}
      </div>
      <div className="tools">
        <div className="filters" aria-label="Filter by status" role="group">
          {["", ...statusesShown].map((s) => (
            <button
              key={s}
              aria-pressed={s === status}
              onClick={() => {
                setStatus(s);
                setPage(0);
              }}
            >
              {s || "All"}
              <span>{filtered.filter((r) => !s || r.status === s).length}</span>
            </button>
          ))}
        </div>
        <div className="query">
          <div className="search-field">
            <Search />
            <input
              ref={searchRef}
              value={search}
              placeholder="Search name or token"
              aria-label="Search tickets"
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
            {search ? (
              <button
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  setPage(0);
                  searchRef.current?.focus();
                }}
              >
                <X />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          {!consult && (
            <select
              value={prefix}
              aria-label="Filter by doctor"
              onChange={(e) => {
                setPrefix(e.target.value);
                onFilterDoctor(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All doctors</option>
              {doctors.map((d) => (
                <option key={d.prefix} value={d.prefix}>
                  Dr. {d.name}
                </option>
              ))}
            </select>
          )}
          {ledger && (
            <select
              value={payment}
              aria-label="Payment method"
              onChange={(e) => {
                setPayment(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All payments</option>
              {methods.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          )}
        </div>
      </div>
      {range.length ? (
        <>
          <table className="listing">
            <thead>
              <tr>
                {[
                  "Token",
                  "Patient",
                  ...(consult ? [] : ["Doctor"]),
                  ...(ledger ? ["OP fee", "Payment"] : consult ? [] : ["Room"]),
                  "Registered",
                  "Status",
                  "",
                ].map((t) => (
                  <th key={t} scope="col">
                    {t || <span className="sr-only">Actions</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {range.map((entry) => {
                const d = doctors[entry.doc];
                const line = inRoom(records, entry.doc);
                return (
                  <tr key={entry.token}>
                    <td className="ticket-number">
                      <button
                        className="token"
                        aria-label={"Open " + entry.token}
                        onClick={() => handle("details", entry)}
                      >
                        {entry.token}
                      </button>
                    </td>
                    <td className="patient-name">
                      <strong>{entry.name}</strong>
                    </td>
                    {!consult && <td className="doctor-name">Dr. {d.name}</td>}
                    {ledger ? (
                      <>
                        <td className="amount">{money(entry.fee)}</td>
                        <td className="method">{entry.method}</td>
                      </>
                    ) : (
                      !consult && <td className="room">{d.room}</td>
                    )}
                    <td className="arrival">{entry.time}</td>
                    <td className="visit-status">
                      <StatusLabel status={entry.status} />
                    </td>
                    <td className="actions">
                      {consult && entry.status === "Consulting" && (
                        <button
                          className="text-link"
                          onClick={() =>
                            update(entry.token, { status: "Completed" })
                          }
                        >
                          Complete
                        </button>
                      )}
                      {consult &&
                        !line.current &&
                        line.waiting[0] === entry && (
                          <button
                            className="text-link"
                            onClick={() =>
                              update(entry.token, { status: "Consulting" })
                            }
                          >
                            Call next
                          </button>
                        )}
                      {!consult && entry.status === "Missed" && (
                        <button
                          className="text-link"
                          onClick={() => handle("reinsert", entry)}
                        >
                          Reinsert
                        </button>
                      )}
                      <Menu>
                        <MenuButton
                          className="plain-icon"
                          aria-label={"Actions for " + entry.token}
                        >
                          <Ellipsis />
                        </MenuButton>
                        <MenuItems className="actions-pop" anchor="bottom end">
                          <MenuItem>
                            <button onClick={() => handle("details", entry)}>
                              <TicketCheck />
                              Ticket details
                            </button>
                          </MenuItem>
                          {!consult && entry.status === "Missed" && (
                            <MenuItem>
                              <button onClick={() => handle("reinsert", entry)}>
                                <ListRestart />
                                Reinsert into queue
                              </button>
                            </MenuItem>
                          )}
                          {(entry.status === "Waiting" ||
                            entry.status === "Consulting") && (
                            <MenuItem>
                              <button onClick={() => handle("miss", entry)}>
                                <UserRoundX />
                                Mark missed
                              </button>
                            </MenuItem>
                          )}
                        </MenuItems>
                      </Menu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="pagination">
            <span>
              {from + 1}–{from + range.length} of {visible.length} tickets
            </span>
            <button
              className="control"
              disabled={!current}
              onClick={() => setPage(current - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft />
            </button>
            <button
              className="control"
              disabled={current + 1 === pages}
              onClick={() => setPage(current + 1)}
              aria-label="Next page"
            >
              <ChevronRight />
            </button>
          </div>
        </>
      ) : (
        <div className="empty">
          <SearchX />
          <strong>No matching tickets</strong>
          {(search || status || payment || prefix) && (
            <button className="text-link" onClick={clear}>
              Clear filters
            </button>
          )}
        </div>
      )}
    </section>
  );
}
