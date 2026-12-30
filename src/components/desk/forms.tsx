import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  methods,
  inRoom,
  money,
  makeToken,
  useDesk,
  type Entry,
  type Method,
} from "./session";
import { Identity, StatusLabel } from "./overview";
import type { TicketAction } from "./tickets";

export type Panel =
  | { type: "Register patient"; doctor: number }
  | { type: "Add doctor" }
  | { type: TicketAction; entry: Entry };
const titles = {
  details: "Ticket details",
  miss: "Mark as missed?",
  reinsert: "Reinsert into queue",
  "Add doctor": "Add doctor",
  "Register patient": "Register patient",
};
const submitLabels = {
  details: "Done",
  miss: "Mark missed",
  reinsert: "Reinsert",
  "Add doctor": "Add doctor",
  "Register patient": "Generate token",
};
const indianClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
});
export function Forms({
  panel,
  close,
  notice,
  consult,
}: {
  panel: Panel;
  close: () => void;
  notice: (text: string) => void;
  consult: boolean;
}) {
  const { doctors, setDoctors, records, register, update, restore } = useDesk();
  const [doctor, select] = useState(
    panel.type === "Register patient" ? panel.doctor : 0,
  );
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const entry = "entry" in panel ? panel.entry : undefined;
  const provider = doctors[doctor];
  const queue = inRoom(records, entry?.doc ?? doctor);
  const token = makeToken(provider.prefix, queue.visits.length);
  const isRegister = panel.type === "Register patient";
  const allowPayment =
    entry?.method === "Unpaid" && panel.type === "details" && !consult;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (key: string) => String(data.get(key) ?? "").trim();
    const method = field("method") as Method;
    if (panel.type === "Add doctor") {
      const prefix = field("prefix").toUpperCase();
      if (doctors.some((d) => d.prefix === prefix))
        return setError("This token prefix is already in use.");
      setDoctors([
        ...doctors,
        {
          name: field("name"),
          prefix,
          department: field("department"),
          room: field("room"),
          fee: +field("fee"),
        },
      ]);
      notice("Dr. " + field("name") + " added to the directory.");
    } else if (panel.type === "Register patient") {
      register({
        name: field("name"),
        doc: doctor,
        phone,
        language: field("language"),
        fee: +field("fee"),
        method,
        status: "Waiting",
        token,
        time: indianClock.format(new Date()),
      });
      notice(
        token +
          " · Dr. " +
          provider.name +
          " · Room " +
          provider.room +
          " · " +
          money(+field("fee")) +
          " · " +
          method +
          (phone ? " · " + field("language") + " SMS simulated" : " · No SMS"),
      );
    } else if (panel.type === "reinsert") {
      restore(panel.entry, field("before"));
      notice(panel.entry.token + " returned to the queue.");
    } else if (panel.type === "miss") {
      update(panel.entry.token, { status: "Missed" });
      notice(
        panel.entry.token +
          " marked missed. Reception can reinsert this ticket.",
      );
    } else if (allowPayment && method !== "Unpaid") {
      update(panel.entry.token, { method });
      notice("Payment recorded for " + panel.entry.token + " · " + method);
    }
    close();
  }
  return (
    <Dialog open onClose={close} className="shade">
      <DialogPanel className="sheet" as="form" onSubmit={submit}>
        <div className="sheet-head">
          <DialogTitle as="h2">{titles[panel.type]}</DialogTitle>
          <button
            aria-label="Close"
            type="button"
            onClick={close}
            className="plain-icon"
          >
            <X />
          </button>
        </div>
        <div className="sheet-fields">
          {entry ? (
            <>
              <div className="receipt">
                <div>
                  <b className="token">{entry.token}</b>
                  <StatusLabel status={entry.status} />
                </div>
                <h2>{entry.name}</h2>
                <Identity doctor={doctors[entry.doc]} />
              </div>
              {panel.type === "miss" ? (
                <p>
                  The patient will leave the active queue. Reception can put
                  them back when they return.
                </p>
              ) : panel.type === "reinsert" ? (
                <label>
                  Queue position
                  <select name="before">
                    {queue.waiting.map((r) => (
                      <option key={r.token} value={r.token}>
                        Before {r.token} · {r.name}
                      </option>
                    ))}
                    <option value="">End of queue</option>
                  </select>
                </label>
              ) : (
                <>
                  <dl>
                    {[
                      ["Room", doctors[entry.doc].room],
                      ["Registered", entry.time + " IST"],
                      ["Mobile", entry.phone || "No number"],
                      ["SMS language", entry.phone ? entry.language : "—"],
                      ["OP fee", money(entry.fee)],
                      ["Payment", entry.method],
                    ].map(([key, value]) => (
                      <div key={key}>
                        <dt>{key}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  {allowPayment && (
                    <label>
                      Record payment
                      <select name="method" defaultValue="Unpaid">
                        {methods.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                    </label>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <p>Demo session. Use fictional details only.</p>
              <label>
                {isRegister ? "Patient name" : "Doctor name"}
                <input
                  name="name"
                  data-autofocus
                  placeholder={isRegister ? "Full name" : "Name without title"}
                  required
                  maxLength={60}
                  pattern=".*\S.*"
                />
              </label>
              {isRegister ? (
                <>
                  <div className="pair">
                    <label>
                      Mobile (optional)
                      <input
                        name="phone"
                        placeholder="10 digits"
                        type="tel"
                        pattern="[0-9]{10}"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </label>
                    <label>
                      SMS language
                      <select name="language" disabled={!phone}>
                        {["Malayalam", "English", "Hindi", "Tamil"].map((l) => (
                          <option key={l}>{l}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label>
                    Doctor
                    <select
                      name="doc"
                      value={doctor}
                      onChange={(e) => select(+e.target.value)}
                    >
                      {doctors.map((d, i) => (
                        <option value={i} key={d.prefix}>
                          Dr. {d.name} · {d.department}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="pair">
                    <label>
                      OP fee (₹)
                      <input
                        key={doctor}
                        name="fee"
                        type="number"
                        min={0}
                        max={999999}
                        step=".01"
                        required
                        defaultValue={provider.fee}
                      />
                    </label>
                    <label>
                      Payment
                      <select name="method">
                        {methods.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="preview">
                    <div>
                      Next token<strong className="token">{token}</strong>
                    </div>
                    <div>
                      Room<strong>{provider.room}</strong>
                    </div>
                    <div>
                      Waiting<strong>{queue.waiting.length}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <label>
                    Department
                    <input
                      name="department"
                      required
                      pattern=".*\S.*"
                      maxLength={40}
                    />
                  </label>
                  <div className="pair">
                    <label>
                      Room
                      <input
                        name="room"
                        required
                        pattern=".*\S.*"
                        maxLength={10}
                      />
                    </label>
                    <label>
                      Token prefix
                      <input
                        name="prefix"
                        required
                        pattern="[a-zA-Z]{1,4}"
                        maxLength={4}
                        placeholder="1–4 letters"
                        onChange={() => setError("")}
                      />
                    </label>
                  </div>
                  {error && <p role="alert">{error}</p>}
                  <label>
                    OP fee (₹)
                    <input
                      name="fee"
                      type="number"
                      min={0}
                      max={999999}
                      step=".01"
                      required
                      defaultValue="300"
                    />
                  </label>
                </>
              )}
            </>
          )}
        </div>
        <div className="sheet-actions">
          <button className="control" type="button" onClick={close}>
            Cancel
          </button>
          <button
            className={
              "control primary" + (panel.type === "miss" ? " danger" : "")
            }
          >
            {allowPayment ? "Save" : submitLabels[panel.type]}
          </button>
        </div>
      </DialogPanel>
    </Dialog>
  );
}
