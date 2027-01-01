import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { HospitalForm } from "./forms";
import {
  Building2,
  CircleCheck,
  CirclePause,
  Hospital,
  UsersRound,
} from "lucide-react";
import { SignOut } from "@/components/staff-auth";
import { roles, workspaceKey, type Workspace } from "@/types/role.types";
import {
  adminContacts,
  platformSummary,
  hospitalRows,
} from "@/db/queries/platform";
import "./platform.css";

export async function Platform({
  name,
  choices,
  query,
}: {
  name: string;
  choices: Workspace[];
  query: Record<string, string | string[] | undefined>;
}) {
  const search =
    typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const statuses = ["all", "active", "suspended", "unassigned"];
  const status =
    typeof query.status === "string" && statuses.includes(query.status)
      ? query.status
      : "all";
  const requested =
    typeof query.page === "string" && /^[1-9]\d{0,8}$/.test(query.page)
      ? Number(query.page)
      : 1;
  const [stats, { rows, page, pages, total }] = await Promise.all([
    platformSummary(),
    hospitalRows(search, status, requested),
  ]);
  const contacts = await adminContacts(rows.map((r) => r.hospital.id));
  const href = (n: number) =>
    "?" +
    new URLSearchParams({
      hospital: "platform",
      status,
      q: search,
      page: String(n),
    });
  const filtered = !!search || status !== "all";
  const metrics = [
    ["Hospitals", stats.total, Building2, "blue"],
    ["Active", stats.active, CircleCheck, "green"],
    ["Suspended", stats.total - stats.active, CirclePause, "gray"],
    ["Need an admin", stats.unstaffed, UsersRound, "amber"],
  ] as const;
  return (
    <div className="platform">
      <header className="p-bar">
        <div className="p-wrap p-line">
          <span className="p-logo">
            <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden>
              <path d="M11 3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6H11zM11 23h10v6a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2zM1 13a2 2 0 0 1 2-2h17L10 21H3a2 2 0 0 1-2-2zM31 19a2 2 0 0 1-2 2H13l10-10h6a2 2 0 0 1 2 2z" />
            </svg>
            Medique
          </span>
          <span className="p-product">Platform administration</span>
          <div className="p-account">
            <strong>{name}</strong>
            <span>Super admin</span>
          </div>
          <SignOut />
        </div>
      </header>
      <main className="p-wrap">
        {choices.length > 1 && (
          <nav
            aria-label="Switch workspace"
            className="flex gap-3 flex-wrap pt-4"
          >
            {choices
              .filter((w) => w.hospital)
              .map((w) => (
                <a
                  key={w.hospital}
                  className="control"
                  href={"/dashboard?hospital=" + workspaceKey(w)}
                >
                  {w.name} · {roles[w.role].label}
                </a>
              ))}
          </nav>
        )}
        <div className="p-line p-heading">
          <div>
            <h1>Hospital network</h1>
            <p>Manage hospital registrations and staff access.</p>
          </div>
          <HospitalForm />
        </div>

        <dl className="p-stats">
          {metrics.map(([label, value, Icon, tone]) => (
            <div key={label}>
              <dt>
                <span className={"p-symbol " + tone}>
                  <Icon />
                </span>
                {label}
              </dt>
              <dd>{value.toLocaleString("en-IN")}</dd>
            </div>
          ))}
        </dl>
        <section className="p-directory" aria-label="Hospital directory">
          <div className="p-line p-tools">
            <h2>
              Hospital directory <span className="p-count">{total}</span>
            </h2>
            <form
              className="p-filters"
              key={search + ":" + status}
              role="search"
              method="get"
            >
              <input type="hidden" name="hospital" value="platform" />
              <label>
                <Search />
                <input
                  type="search"
                  name="q"
                  maxLength={100}
                  placeholder="Search hospitals or locations"
                  aria-label="Search hospitals"
                  defaultValue={search}
                />
              </label>
              <select
                name="status"
                aria-label="Filter hospitals"
                defaultValue={status}
              >
                <option value="all">All hospitals</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="unassigned">Need an admin</option>
              </select>
              <button className="control">Apply</button>
              {filtered && (
                <a className="text-link" href="?hospital=platform">
                  Clear
                </a>
              )}
            </form>
          </div>
          {!rows.length ? (
            <div className="p-empty">
              <Hospital />
              {filtered ? (
                <>
                  <h2>No matches</h2>
                  <p>Try a different name or clear the filters.</p>
                </>
              ) : (
                <>
                  <h2>No hospitals registered yet</h2>
                  <p>Add your first hospital to set up reception access.</p>
                </>
              )}
            </div>
          ) : (
            <div className="p-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Hospital</th>
                    <th>Location</th>
                    <th>Contact</th>
                    <th>Admins</th>
                    <th>Status</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ hospital: h, admins }) => (
                    <tr key={h.id}>
                      <td>
                        <div className="p-identity">
                          <span className="p-symbol">
                            <Hospital />
                          </span>
                          <div>
                            <strong>{h.name}</strong>
                            <p>
                              #{h.id}
                              {h.registration && " · " + h.registration}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        {[h.city, h.state].filter(Boolean).join(", ") ||
                          h.address ||
                          "—"}
                      </td>
                      <td>
                        {h.phone || "—"}
                        <p>{h.email}</p>
                      </td>
                      <td>
                        {admins || <span className="p-needed">Unassigned</span>}
                      </td>
                      <td>
                        <span
                          className={
                            "p-status " + (h.active ? "green" : "gray")
                          }
                        >
                          {h.active ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="p-row-action">
                        <HospitalForm
                          record={h}
                          admins={contacts.filter((a) => a.hospital === h.id)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pages > 1 && (
            <nav className="p-line p-pages" aria-label="Directory pages">
              <p>
                Page {page} of {pages}
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <a className="control" href={href(page - 1)}>
                    <ChevronLeft />
                    Previous
                  </a>
                )}
                {page < pages && (
                  <a className="control" href={href(page + 1)}>
                    Next
                    <ChevronRight />
                  </a>
                )}
              </div>
            </nav>
          )}
        </section>
      </main>
    </div>
  );
}
