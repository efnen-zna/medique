"use client";
import { useState } from "react";
import type { Assignment, Slot } from "@/db/queries/roster";
import { FeeField } from "./fee";

export function SlotFields({
  roster,
  day,
  session,
}: {
  roster: Assignment[];
  day: string;
  session?: Slot;
}) {
  const [index, setIndex] = useState(0);
  const selected = roster[index];
  const doctor = session?.doctor ?? selected.doctor;
  const department = session?.department ?? selected.department;
  const amount = session?.fee ?? selected.fee;
  return (
    <>
      {!session && (
        <label className="p-wide">
          Doctor and department
          <select
            value={index}
            onChange={(event) => setIndex(Number(event.target.value))}
          >
            {roster.map((r, i) => (
              <option key={i} value={i}>
                {r.name} · {r.unit}
              </option>
            ))}
          </select>
        </label>
      )}
      <input type="hidden" name="doctor" value={doctor} />
      <input type="hidden" name="department" value={department} />
      <input type="hidden" name="day" value={day} />
      <p className="p-wide">{day} · India time</p>
      <label>
        Start time
        <input
          type="time"
          name="start"
          required
          defaultValue={session?.start.slice(0, 5)}
        />
      </label>
      <label>
        End time
        <input
          type="time"
          name="end"
          required
          defaultValue={session?.end.slice(0, 5)}
        />
      </label>
      <label>
        Room
        <input
          key={index}
          name="room"
          required
          maxLength={50}
          defaultValue={session?.room ?? selected.room}
        />
      </label>
      <label>
        Token prefix
        <input
          name="prefix"
          required
          maxLength={8}
          placeholder="e.g. OP"
          defaultValue={session?.prefix}
        />
      </label>
      <FeeField key={"fee" + index} fee={amount} />
      <p className="p-wide">
        Changing this fee applies to this session only. Issuing the first ticket
        locks the fee.
      </p>
      <p className="p-wide">
        Use a different prefix for each session on this date. Times cannot
        overlap for a doctor or room.
      </p>
    </>
  );
}
