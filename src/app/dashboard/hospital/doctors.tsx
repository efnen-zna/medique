import { Stethoscope } from "lucide-react";
import { FeeField, formatFee } from "./fee";
import {
  departmentList,
  assignmentList,
  doctorList,
} from "@/db/queries/roster";
import { Editor } from "./editor";

function Profile() {
  return (
    <>
      <label className="p-wide">
        Specialization
        <input name="specialization" maxLength={120} required />
      </label>
      <label className="p-wide">
        Medical licence number
        <input name="licenseNumber" maxLength={100} required />
      </label>
    </>
  );
}

export async function DoctorPanel({ hospital }: { hospital: number }) {
  const [people, units, roster] = await Promise.all([
    doctorList(hospital),
    departmentList(hospital),
    assignmentList(hospital),
  ]);
  const grouped = new Map<number, typeof roster>();
  for (const row of roster) {
    const group = grouped.get(row.doctor) ?? [];
    group.push(row);
    grouped.set(row.doctor, group);
  }
  return (
    <section className="op-panel">
      <header>
        <div>
          <h2>Doctors</h2>
          <p>{people.length} registered at this hospital</p>
        </div>
        <Editor
          primary
          hospital={hospital}
          resource="doctors"
          action="Add doctor"
          title="Register doctor"
          submit="Create doctor account"
        >
          <label className="p-wide">
            Full name
            <input name="name" required maxLength={160} />
          </label>
          <label className="p-wide">
            Work email
            <input name="email" type="email" required maxLength={254} />
          </label>
          <Profile />
          <p className="p-wide">
            Create a new staff login. You’ll receive the password after saving.
          </p>
        </Editor>
      </header>
      {!people.length && (
        <p className="op-empty">
          Register your first doctor to start building the roster.
        </p>
      )}
      {people.map((person) => {
        const assigned = grouped.get(person.id) ?? [];
        const available = units.filter(
          (unit) => !assigned.some((item) => item.department === unit.id),
        );
        return (
          <div key={person.id} className="op-person">
            <article className="op-row">
              <div className="op-title">
                <span className="p-symbol">
                  <Stethoscope />
                </span>
                <div>
                  <strong>{person.name}</strong>
                  <p>{person.email}</p>
                </div>
              </div>
              {person.license ? (
                <div>
                  {person.specialization}
                  <p>Licence · {person.license}</p>
                </div>
              ) : (
                <Editor
                  hospital={hospital}
                  resource="doctors"
                  action="Complete profile"
                  title={person.name}
                  method="PATCH"
                  values={{ doctor: person.id }}
                >
                  <Profile />
                </Editor>
              )}
              {person.license && available.length > 0 && (
                <Editor
                  hospital={hospital}
                  resource="assignments"
                  title={person.name}
                  action="Assign department"
                  submit="Assign"
                >
                  <label className="p-wide">
                    Department
                    <select required name="department" defaultValue="">
                      <option disabled value="">
                        Select department
                      </option>
                      {available.map((unit) => (
                        <option key={unit.id} value={unit.id}>
                          {unit.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <input type="hidden" name="doctor" value={person.id} />
                  <label>
                    Default room
                    <input required name="room" maxLength={50} />
                  </label>
                  <FeeField />
                </Editor>
              )}
            </article>
            {person.license && !assigned.length && (
              <p className="op-unassigned">
                {units.length
                  ? "No department assigned."
                  : "Create a department to assign this doctor."}
              </p>
            )}
            {assigned.map((item) => (
              <div className="op-assignment" key={item.department}>
                <div>
                  <strong>{item.unit}</strong>{" "}
                  <span className={"op-badge " + (item.active ? "on" : "")}>
                    {item.active ? "Enabled" : "Disabled"}
                  </span>
                  <p>
                    Room {item.room} · {formatFee(item.fee)} per visit
                  </p>
                </div>
                <div className="op-buttons">
                  <Editor
                    hospital={hospital}
                    resource="availability"
                    method="PATCH"
                    title={person.name + " · " + item.unit}
                    action={item.active ? "Disable" : "Enable"}
                    submit={
                      item.active ? "Disable assignment" : "Enable assignment"
                    }
                    danger={item.active}
                    values={{
                      doctor: item.doctor,
                      department: item.department,
                      active: !item.active,
                    }}
                  >
                    <p className="p-wide">
                      {item.active
                        ? "Disable this assignment for the current hospital and department only? Existing slots stay reserved. Close them first to release their times."
                        : "Restore scheduling and access to open sessions for this department?"}
                    </p>
                  </Editor>
                  <Editor
                    hospital={hospital}
                    resource="assignments"
                    title={item.unit}
                    action="Edit defaults"
                    method="PATCH"
                    values={{
                      doctor: item.doctor,
                      department: item.department,
                    }}
                  >
                    <label>
                      Default room
                      <input
                        name="room"
                        required
                        maxLength={50}
                        defaultValue={item.room}
                      />
                    </label>
                    <FeeField fee={item.fee} />
                    <p className="p-wide">
                      New consultations will use these defaults. Existing
                      sessions keep their room and fee.
                    </p>
                  </Editor>
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </section>
  );
}
