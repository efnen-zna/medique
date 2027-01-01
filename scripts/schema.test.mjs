import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";

const url = process.env.MEDIQUE_TEST_URL;
// Use a dedicated empty test database. Never default to the application's URL.
test(
  "upgrade legacy data and enforce hospital, staff and queue boundaries",
  { skip: !url },
  async () => {
    const client = new pg.Client({
      connectionString: url,
      connectionTimeoutMillis: 8000,
    });
    const run = (query) => client.query(query);
    async function reject(query, code, constraint) {
      await run("SAVEPOINT invalid_input");
      await assert.rejects(
        run(query),
        (err) =>
          err.code === code && (!constraint || err.constraint === constraint),
      );
      await run("ROLLBACK TO SAVEPOINT invalid_input");
    }
    async function apply(name) {
      const statements = readFileSync(
        new URL("../drizzle/" + name + ".sql", import.meta.url),
        "utf8",
      );
      for (const statement of statements.split("--> statement-breakpoint"))
        if (statement.trim()) await run(statement);
    }
    await client.connect();
    try {
      await run("BEGIN");
      assert.equal(
        (
          await run(
            "SELECT count(*)::int n FROM pg_tables WHERE schemaname='public'",
          )
        ).rows[0].n,
        0,
        "Use an empty test database",
      );
      await apply("0000_nostalgic_fixer");
      await run("INSERT INTO patients(name,phone) VALUES('Legacy','000')");
      await apply("0001_pretty_mockingbird");
      await run(`INSERT INTO hospitals(name,slug) VALUES('West','west'),('East','east');
 INSERT INTO patients(name,hospital_id) VALUES('No phone',1),('Other',2);
 INSERT INTO users(name,email,password) VALUES('Reception','desk@example.invalid','fixture'),('Doctor','doc@example.invalid','fixture'),('Other','other@example.invalid','fixture');
 INSERT INTO doctors(user_id,specialization,license_number) VALUES(2,'OP','test2'),(1,'OP','test1');
 INSERT INTO hospital_members VALUES(1,1,'hospital_admin'),(1,2,'doctor'),(2,3,'hospital_admin');
 INSERT INTO departments(hospital_id,name) VALUES(1,'OP'),(2,'OP');
 INSERT INTO op_sessions(hospital_id,doctor_id,department_id,room,day,starts_at,ends_at,fee_paise,prefix)
 VALUES(1,2,1,'204',CURRENT_DATE,'08:00','12:00',30000,'D'),(1,2,1,'102',CURRENT_DATE,'14:00','16:00',35000,'E');
 INSERT INTO op_tickets(hospital_id,patient_id,session_id,registered_by,token,position,fee_paise)
 VALUES(1,2,1,1,1,1,30000);
 INSERT INTO sms_notifications(ticket_id,kind,language) VALUES(1,'confirmation','ml');
 INSERT INTO queue_events(ticket_id,action) VALUES(1,'registered')`);
      await apply("0002_scope_outpatient_workflows");
      await apply("0003_staff_auth");
      await apply("0004_hospital_onboarding");
      assert.equal(
        (
          await run(
            "SELECT 1 FROM hospitals WHERE active AND version=1 AND registration_number IS NULL",
          )
        ).rowCount,
        2,
      );
      assert.deepEqual(
        (
          await run(
            "SELECT default_room,default_fee_paise FROM doctor_assignments",
          )
        ).rows,
        [{ default_room: "102", default_fee_paise: 35000 }],
      );
      assert.equal(
        (
          await run(
            "SELECT COUNT(*)::int n FROM patients WHERE hospital_id IS NULL",
          )
        ).rows[0].n,
        1,
      );
      for (const table of ["sms_notifications", "queue_events"])
        assert.equal(
          (await run("SELECT hospital_id FROM " + table)).rows[0].hospital_id,
          1,
        );
      const ticket =
        "INSERT INTO op_tickets(hospital_id,patient_id,session_id,registered_by,token,position,fee_paise) VALUES";
      await reject(ticket + "(1,3,1,1,2,2,0)", "23503");
      await reject(
        ticket + "(1,2,1,2,2,2,0)",
        "23503",
        "ticket_reception_membership",
      );
      await reject(ticket + "(1,2,1,1,2,1,0)", "23505", "waiting_position");
      await reject(ticket + "(1,2,1,1,1,2,0)", "23505");
      await reject(
        "INSERT INTO doctor_assignments(hospital_id,doctor_user_id,department_id,default_fee_paise,default_room) VALUES(1,1,1,0,'100')",
        "23503",
        "assignment_doctor_membership",
      );
      await reject(
        "INSERT INTO sms_notifications(hospital_id,ticket_id,kind,language) VALUES(2,1,'reminder','en')",
        "23503",
        "sms_hospital_ticket",
      );
      await reject(
        "INSERT INTO queue_events(hospital_id,ticket_id,actor_user_id,action) VALUES(1,1,3,'missed')",
        "23503",
        "event_staff_actor",
      );
      await reject(
        "UPDATE op_tickets SET payment_method='cash' WHERE id=1",
        "23514",
      );
      await run("UPDATE op_tickets SET status='missed' WHERE id=1");
      await run(ticket + "(1,2,1,1,2,1,0)");
      await run("UPDATE op_tickets SET position=2,status='waiting' WHERE id=1");
      await run(
        "INSERT INTO sms_notifications(hospital_id,ticket_id,kind,language) VALUES(1,1,'reminder','ml')",
      );
      await reject(
        "INSERT INTO sms_notifications(hospital_id,ticket_id,kind,language) VALUES(1,1,'reminder','ml')",
        "23505",
      );
    } finally {
      await run("ROLLBACK");
      await client.end();
    }
  },
);
