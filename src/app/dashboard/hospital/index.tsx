import { Building2 } from "lucide-react";
import { departmentList } from "@/db/queries/roster";
import { Editor } from "./editor";
import "./hospital.css";

export async function DepartmentPanel({ hospital }: { hospital: number }) {
  const units = await departmentList(hospital);
  const common = { hospital, resource: "departments" };
  return (
    <section className="op-panel">
      <header>
        <div>
          <h2>Departments</h2>
          <p>Group doctors and consultations by specialty.</p>
        </div>
        <Editor
          {...common}
          primary
          action="Add department"
          title="Add department"
          submit="Create department"
        >
          <label className="p-wide">
            Department name
            <input
              name="name"
              maxLength={100}
              required
              placeholder="General Medicine"
            />
          </label>
        </Editor>
      </header>
      {!units.length && (
        <p className="op-empty">
          Create a department to begin assigning doctors.
        </p>
      )}
      {units.map((unit) => (
        <div className="op-row" key={unit.id}>
          <div className="op-title">
            <span className="p-symbol">
              <Building2 />
            </span>
            <div>
              <strong>{unit.name}</strong>
              <p>
                {unit.assigned} assigned{" "}
                {unit.assigned === 1 ? "doctor" : "doctors"}
              </p>
            </div>
          </div>
          <div className="op-buttons">
            <Editor
              {...common}
              action="Rename"
              title="Rename department"
              method="PATCH"
              values={{ id: unit.id }}
            >
              <label className="p-wide">
                Department name
                <input
                  name="name"
                  required
                  defaultValue={unit.name}
                  maxLength={100}
                />
              </label>
            </Editor>
            {!unit.assigned && (
              <Editor
                {...common}
                danger
                action="Remove"
                title="Remove department"
                method="DELETE"
                values={{ id: unit.id }}
                submit="Remove"
              >
                <p className="p-wide">
                  Remove {unit.name} from this hospital? This cannot be undone.
                </p>
              </Editor>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
