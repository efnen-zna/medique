import { Stethoscope } from "lucide-react";
import { doctorList } from "@/db/queries/roster";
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
  const people = await doctorList(hospital);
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
      {people.map((person) => (
        <article className="op-row" key={person.id}>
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
        </article>
      ))}
    </section>
  );
}
