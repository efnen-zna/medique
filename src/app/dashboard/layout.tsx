"use client";
import { DemoProvider } from "@/components/desk";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import {
  Activity,
  LayoutGrid,
  ListOrdered,
  Users,
  Stethoscope,
  Monitor,
  Building2,
  Menu,
  SunMoon,
  Hospital,
  HeartPulse,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";

const links = [
  ["", "Overview", LayoutGrid],
  ["queue", "Live queue", ListOrdered],
  ["patients", "Patients", Users],
  ["staff", "Doctors", Stethoscope],
  ["doctor", "Consultation", HeartPulse],
  ["patient", "My token", Activity],
  ["display", "Waiting room", Monitor],
  ["admin", "Super admin", Building2],
] as const;
export default function Layout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, set] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const admin = path.endsWith("/admin");
  const nav = (
    <>
      <strong className="brand">
        <Activity />
        Medique
      </strong>
      <nav>
        {links.map(([id, name, Icon], i) => {
          const href = id ? "/dashboard/" + id : "/dashboard";
          return (
            <div key={id}>
              {i === 0 && <small>Hospital admin</small>}
              {i === 4 && <small>Demo views</small>}
              <Link
                href={href}
                aria-current={path === href ? "page" : undefined}
                onClick={() => set(false)}
              >
                <Icon />
                {name}
              </Link>
            </div>
          );
        })}
      </nav>
      <footer>
        Demo workspace
        <br />
        Fictional records only
      </footer>
    </>
  );
  return (
    <div className="shell">
      <aside>{nav}</aside>
      <Dialog open={open} onClose={set} className="overlay">
        <DialogPanel className="drawer">
          <DialogTitle className="sr-only">Navigation</DialogTitle>
          <button aria-label="Close menu" onClick={() => set(false)}>
            <X />
          </button>
          {nav}
        </DialogPanel>
      </Dialog>
      <div className="workspace">
        <header>
          <button
            className="mobile"
            aria-label="Open menu"
            onClick={() => set(true)}
          >
            <Menu />
          </button>
          <Hospital />
          {admin ? "Medique Platform" : "Lakeside Hospital"}
          <span className="tag">Demo</span>
          <button
            style={{ marginLeft: "auto" }}
            aria-label="Change theme"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <SunMoon />
          </button>
          <b className="avatar">AF</b>
        </header>
        <main>
          <DemoProvider>{children}</DemoProvider>
        </main>
      </div>
    </div>
  );
}
