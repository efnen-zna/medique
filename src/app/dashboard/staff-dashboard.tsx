import { Schedule } from "./hospital/schedule";
import { DoctorPanel } from "./hospital/doctors";
import { DepartmentPanel } from "./hospital";
import { Platform } from "./platform";
import { staffTable } from "@/db/queries/staff";
import { notFound, redirect } from "next/navigation";
import { Hospital, ShieldCheck } from "lucide-react";
import { SignOut } from "@/components/staff-auth";
import { requireSession } from "@/lib/staff-session";
import { getWorkspaces } from "@/lib/staff-access";
import {
  roles,
  canView,
  workspaceKey,
  selectWorkspace,
} from "@/types/role.types";

type Query = Record<string, string | string[] | undefined>;
export type Search = Promise<Query>;
const labels: Record<string, string> = {
  overview: "Overview",
  queue: "Live queue",
  patients: "Patients",
  staff: "Doctors",
  departments: "Departments",
  schedule: "Schedule",
  doctor: "My consultations",
  admin: "Hospitals",
  display: "Waiting room",
};

export async function StaffDashboard({
  view,
  query,
}: {
  view?: string;
  query: Query;
}) {
  const { user } = await requireSession();
  const choices = await getWorkspaces(user.id);
  if (!choices.length)
    return (
      <main className="mx-auto grid max-w-lg gap-4 px-5 py-24">
        <h1>No workspace assigned</h1>
        <p>Ask your administrator to grant access to your staff account.</p>
        <SignOut />
      </main>
    );
  const active = selectWorkspace(choices, query.hospital);
  if (!active) notFound();
  const role = roles[active.role];
  const key = workspaceKey(active);
  const href = (slug: string) => "/dashboard/" + slug + "?hospital=" + key;
  if (!view) redirect(href(role.views[0]));
  if (!canView(active, view)) notFound();
  if (active.role === "super_admin")
    return <Platform query={query} name={user.name} choices={choices} />;
  const table = ["departments", "staff", "schedule"].includes(view)
    ? null
    : await staffTable(active, view);
  return (
    <>
      <header className="border-b border-(--border) bg-(--paper)">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-4">
          <span className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <Hospital className="size-6 text-(--accent)" />
            Medique
          </span>
          <div className="ml-auto hidden text-right sm:block">
            <strong>{user.name}</strong>
            <p>{role.label}</p>
          </div>
          <div className="ml-auto sm:ml-0">
            <SignOut />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-2 flex items-center gap-2 font-semibold text-(--accent)">
          <ShieldCheck />
          {role.label}
        </div>
        <h1>{active.name}</h1>
        {choices.length > 1 && (
          <nav
            aria-label="Switch workspace"
            className="mt-4 flex flex-wrap gap-2"
          >
            {choices.map((option) => (
              <a
                className="control"
                key={workspaceKey(option)}
                aria-current={option === active ? "true" : undefined}
                href={"/dashboard?hospital=" + workspaceKey(option)}
              >
                {option.name} · {roles[option.role].label}
              </a>
            ))}
          </nav>
        )}
        <nav
          aria-label="Workspace"
          className="mt-6 mb-6 flex flex-wrap gap-x-5 gap-y-0 border-b border-(--border)"
        >
          {role.views.map((item) => (
            <a
              key={item}
              href={href(item)}
              aria-current={item === view ? "page" : undefined}
              className="whitespace-nowrap border-b-2 border-transparent py-3 font-semibold text-(--muted) aria-[current=page]:border-(--accent) aria-[current=page]:text-(--accent)"
            >
              {labels[item]}
            </a>
          ))}
        </nav>
        {!table ? (
          view === "schedule" ? (
            <Schedule
              hospital={active.hospital}
              date={query.day}
              doctor={active.role === "doctor" ? active.user : undefined}
            />
          ) : view === "staff" ? (
            <DoctorPanel hospital={active.hospital} />
          ) : (
            <DepartmentPanel hospital={active.hospital} />
          )
        ) : (
          <section className="rounded-xl border border-(--border) bg-(--paper) shadow-xs">
            <h2 className="border-b border-(--line) px-5 py-4">
              {labels[view]}
            </h2>
            {table.rows.length ? (
              <div className="overflow-x-auto">
                <table className="w-full whitespace-nowrap text-left">
                  <thead className="bg-(--tint) text-xs text-(--muted)">
                    <tr>
                      {table.columns.map((col) => (
                        <th key={col} className="px-5 py-3">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, index) => (
                      <tr key={index} className="border-t border-(--line)">
                        {row.map((cell, i) => (
                          <td
                            key={i}
                            className="px-5 py-4 first:font-semibold last:capitalize"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="p-5">{table.empty}</p>
            )}
            {table.note && (
              <p className="border-t border-(--line) px-5 py-3">{table.note}</p>
            )}
          </section>
        )}
      </main>
    </>
  );
}
