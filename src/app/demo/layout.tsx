"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import {
  Building2,
  CalendarDays,
  ChevronRight,
  Hospital,
  LayoutDashboard,
  ListOrdered,
  Menu,
  Monitor,
  Moon,
  PanelLeft,
  SquareActivity,
  Stethoscope,
  Sun,
  Ticket,
  UsersRound,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { DemoProvider } from "@/components/desk/session";
import "./shell.css";
import "./desk.css";
import "./workspaces.css";

const routes = [
  ["", "Overview", LayoutDashboard],
  ["queue", "Live queue", ListOrdered],
  ["patients", "Patients", UsersRound],
  ["staff", "Doctors", Stethoscope],
  ["doctor", "Consultation", SquareActivity],
  ["display", "Waiting room", Monitor],
  ["patient", "Patient view", Ticket],
  ["admin", "Super admin", Building2],
] as const;

const hospitalDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});
function Today() {
  const [date, setDate] = useState("");
  useEffect(() => {
    const refresh = () => setDate(hospitalDate.format(new Date()));
    refresh();
    const timer = setInterval(refresh, 60000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className="today">
      <CalendarDays />
      {date}
    </span>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const admin = path === "/demo/admin";
  const navigation = (
    <>
      <div className="brand-line">
        <Link
          href="/demo"
          className="wordmark"
          aria-label="Medique home"
          onClick={() => setOpen(false)}
        >
          <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden>
            <path d="M11 3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6H11zM11 23h10v6a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2zM1 13a2 2 0 0 1 2-2h17L10 21H3a2 2 0 0 1-2-2zM31 19a2 2 0 0 1-2 2H13l10-10h6a2 2 0 0 1 2 2z" />
          </svg>
          <span>Medique</span>
        </Link>
        <button
          className="plain-icon mobile-only"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        >
          <X />
        </button>
      </div>
      <nav aria-label="Workspace">
        {routes.map(([key, label, Icon]) => {
          const url = key ? "/demo/" + key : "/demo";
          return (
            <div key={key}>
              {key === "" && <div className="group-title">Front desk</div>}
              {key === "doctor" && (
                <div className="group-title">Demo views</div>
              )}
              <Link
                href={url}
                title={label}
                aria-label={label}
                aria-current={path === url ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <Icon />
                <span>{label}</span>
              </Link>
            </div>
          );
        })}
      </nav>
      <div className="rail-bottom">
        <div className="session-note">
          Demo session <span>Fictional data · Resets on refresh</span>
        </div>
        <div className="account" title="Sample workspace">
          <b>MQ</b>
          <div>
            <Link href="/login">Staff sign in</Link>
            <span>Sample workspace</span>
          </div>
        </div>
      </div>
    </>
  );
  return (
    <div className="frame" data-compact={compact}>
      <aside className="rail">{navigation}</aside>
      <Dialog open={open} onClose={setOpen} className="nav-dialog">
        <DialogPanel className="rail">
          <DialogTitle className="sr-only">Navigation</DialogTitle>
          {navigation}
        </DialogPanel>
      </Dialog>
      <div className="workarea">
        <header className="topbar">
          <button
            className="plain-icon desktop-only"
            onClick={() => setCompact(!compact)}
            aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
          >
            <PanelLeft />
          </button>
          <button
            className="plain-icon mobile-only"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>
          <i />
          <div className="location">
            <Hospital />
            {admin ? "Medique" : "Lakeside Hospital"}
            <ChevronRight />
            <span>{admin ? "Platform" : "Outpatient department"}</span>
          </div>
          <Today />
          <i />
          <button
            className="plain-icon"
            type="button"
            aria-label="Change theme"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Moon className="moon" />
            <Sun className="sun" />
          </button>
        </header>
        <main className="desk">
          <DemoProvider>{children}</DemoProvider>
        </main>
      </div>
    </div>
  );
}
