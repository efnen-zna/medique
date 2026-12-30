"use client";
import { createContext, useContext, useState } from "react";

export const methods = ["Cash", "UPI", "Card", "Unpaid"] as const;
export const statuses = [
  "Consulting",
  "Waiting",
  "Missed",
  "Completed",
] as const;
export type Status = (typeof statuses)[number];
export type Method = (typeof methods)[number];
export type Doctor = {
  name: string;
  department: string;
  room: string;
  prefix: string;
  fee: number;
};
export type Entry = {
  name: string;
  doc: number;
  token: string;
  status: Status;
  language: string;
  method: Method;
  fee: number;
  phone: string;
  time: string;
};

const initialDoctors: Doctor[] = [
  {
    name: "Anjali Nair",
    department: "Dermatology",
    room: "204",
    prefix: "D",
    fee: 350,
  },
  {
    name: "Rahul Thomas",
    department: "Cardiology",
    room: "102",
    prefix: "C",
    fee: 500,
  },
  {
    name: "Sarah Joseph",
    department: "General medicine",
    room: "101",
    prefix: "G",
    fee: 300,
  },
  {
    name: "Arjun Kumar",
    department: "Orthopaedics",
    room: "305",
    prefix: "O",
    fee: 400,
  },
];
const names = [
  "Arun Dev",
  "Meera Das",
  "Anu Roy",
  "Rohan Mathew",
  "Pranav Nair",
  "Riya Paul",
  "Kevin John",
  "Maya Menon",
  "Hana Ali",
  "Karthik Nair",
  "Liya Joseph",
  "Joseph Thomas",
  "Asha K",
  "Sona John",
  "Jerin Paul",
  "Arjun Shah",
  "Anoop Kumar",
  "Ann Roy",
  "Akash N",
  "Ajay Varma",
  "Geetha V",
  "Nirmal R",
  "Neha Rao",
  "Tara Menon",
  "Nandita Nair",
  "Adil Khan",
  "Vijay Mathew",
  "Reena Das",
  "Farhan S",
  "Kiran Roy",
  "Devi Raj",
  "Ravi Kumar",
  "Malavika R",
  "Alen Joseph",
  "Nikhil Raj",
  "Aswathy K",
  "Amal Shah",
  "Deepa Das",
  "Sana Ali",
  "Anil R",
  "Hari Kumar",
  "Radhika M",
  "Anjali S",
  "Aisha Ali",
  "Vivek Menon",
  "Fathima K",
  "Ajith P",
  "Ananya Das",
  "Kavya Nair",
  "Manu K",
  "Shifa A",
  "Jithin Roy",
  "Rajesh V",
  "Grace John",
  "Hiba S",
  "Mithun Das",
  "Sam Thomas",
  "Lakshmi V",
  "Faisal K",
  "Vishnu Raj",
  "Suraj Paul",
  "Ashwin K",
  "Lekha P",
  "Antony M",
];
export function makeToken(prefix: string, count: number) {
  return prefix + "-" + String(count + 1).padStart(3, "0");
}
// Static fixtures for one fictional OP session. Keep all counts derived from the same tickets.
function sampleTickets(): Entry[] {
  const counts = initialDoctors.map(() => 0);
  const active = [12, 9, 15, 10];
  const tickets: Entry[] = [];
  for (let round = 1; round <= 21; round++) {
    initialDoctors.forEach((doctor, doc) => {
      if (round > [17, 12, 21, 14][doc]) return;
      const index = tickets.length;
      const status: Status =
        round === active[doc]
          ? "Consulting"
          : round < active[doc]
            ? "Completed"
            : (doc === 1 && round === 11) || (doc === 0 && round === 14)
              ? "Missed"
              : "Waiting";
      const time = 8 * 60 + index * 3;
      tickets.push({
        doc,
        token: makeToken(doctor.prefix, counts[doc]++),
        name: names[index],
        status,
        fee: doctor.fee,
        method:
          index === 39 || index === 55 || index === 58
            ? "Unpaid"
            : (["Cash", "UPI", "UPI", "Card", "Cash", "UPI", "Cash"] as const)[
                index % 7
              ],
        phone: "",
        language: "Malayalam",
        time:
          String(Math.floor(time / 60)).padStart(2, "0") +
          ":" +
          String(time % 60).padStart(2, "0"),
      });
    });
  }
  return tickets;
}
const format = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
export const money = (n: number) => format.format(n);
export function inRoom(records: Entry[], doc: number) {
  const visits = records.filter((r) => r.doc === doc);
  return {
    current: visits.find((r) => r.status === "Consulting"),
    waiting: visits.filter((r) => r.status === "Waiting"),
    completed: visits.filter((r) => r.status === "Completed"),
    visits,
  };
}
function useDemo() {
  const [records, setRecords] = useState(sampleTickets);
  const [doctors, setDoctors] = useState(initialDoctors);
  const [tracked, track] = useState("G-018");
  function update(
    token: string,
    change: Partial<Pick<Entry, "method" | "status">>,
  ) {
    setRecords((prev) =>
      prev.map((r) => (r.token === token ? { ...r, ...change } : r)),
    );
  }
  function restore(ticket: Entry, before: string) {
    const q = records.filter((r) => r.token !== ticket.token);
    const idx = q.findIndex(
      (r) =>
        r.token === before && r.doc === ticket.doc && r.status === "Waiting",
    );
    q.splice(idx < 0 ? q.length : idx, 0, { ...ticket, status: "Waiting" });
    setRecords(q);
  }
  function register(entry: Entry) {
    setRecords([...records, entry]);
    track(entry.token);
  }
  return { records, doctors, setDoctors, update, register, restore, tracked };
}
const Demo = createContext<ReturnType<typeof useDemo> | null>(null);
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const session = useDemo();
  return <Demo.Provider value={session}>{children}</Demo.Provider>;
}
export function useDesk() {
  const value = useContext(Demo);
  if (!value) throw new Error("Missing demo session");
  return value;
}
