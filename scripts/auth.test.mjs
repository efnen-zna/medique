import { hospitalCases } from "./hospital-cases.mjs";
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomBytes } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const url = process.env.MEDIQUE_AUTH_TEST_URL;
const origin = "http://127.0.0.1:3200";

test(
  "staff sessions, platform boundaries and hospital isolation",
  { skip: !url, timeout: 120000 },
  async (t) => {
    const target = new URL(url);
    assert.ok(["localhost", "127.0.0.1"].includes(target.hostname));
    assert.match(target.pathname, /^\/medique_auth_test(_\d+)?$/);
    const env = {
      ...process.env,
      DATABASE_URL: url,
      DATABASE_URL_UNPOOLED: url,
      BETTER_AUTH_URL: origin,
      BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
    };
    const client = new pg.Client({ connectionString: url });
    await client.connect();
    t.after(() => client.end());
    const query = (sql) => client.query(sql);
    assert.equal(
      (
        await query(
          "select 1 from pg_tables where schemaname in ('drizzle','public')",
        )
      ).rowCount,
      0,
      "Use an empty disposable test database",
    );
    await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
    await query(
      "insert into hospitals(name,slug) values ('East','east'),('West','west')",
    );
    function create(role, name, hospital) {
      const email = name + "@example.invalid";
      const result = execFileSync(
        process.execPath,
        [
          "--import",
          "tsx",
          "scripts/create-staff.ts",
          role,
          name,
          email,
          ...(hospital ? [hospital] : []),
        ],
        { env, encoding: "utf8" },
      );
      const password = result.trim().split("\n").at(-1);
      assert.ok(password.length >= 24);
      return { email, password };
    }
    const admin = create("super_admin", "owner");
    const desk = create("hospital_admin", "reception", "1");
    const doctor = create("doctor", "one", "1");
    await query(`
    insert into users(name,email,password) values ('two','two@example.invalid','!'),('three','three@example.invalid','!'),('westdesk','west@example.invalid','!');
    insert into hospital_members values (1,4,'doctor'),(2,5,'doctor'),(2,6,'hospital_admin');
    insert into doctors(user_id,specialization,license_number) values (3,'OP','one'),(4,'OP','two'),(5,'OP','three');
    insert into departments(hospital_id,name) values (1,'OP'),(2,'OP');
    insert into doctor_assignments(hospital_id,doctor_user_id,department_id,default_room,default_fee_paise)
    values (1,3,1,'101',100),(1,4,1,'102',100),(2,5,2,'103',100);
    insert into patients(name,hospital_id) values ('EastOnlyPatient',1),('WestOnlyPatient',2);
    insert into op_sessions(hospital_id,doctor_id,department_id,room,day,starts_at,ends_at,fee_paise,prefix)
    select hospital_id,doctor_user_id,department_id,default_room,(now() at time zone 'Asia/Kolkata')::date,'08:00','12:00',100,'T'||doctor_user_id from doctor_assignments;
    insert into op_tickets(hospital_id,patient_id,session_id,registered_by,token,position,fee_paise)
    select hospital_id,hospital_id,id,case hospital_id when 1 then 2 else 6 end,1,1,100 from op_sessions;
  `);
    const server = spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "-H",
        "127.0.0.1",
        "-p",
        "3200",
      ],
      { env, stdio: ["ignore", "ignore", "inherit"] },
    );
    t.after(() => server.kill());
    const get = (path, cookie = "") =>
      fetch(origin + path, { headers: { cookie }, redirect: "manual" });
    const post = (path, body = {}, cookie = "", source = origin) =>
      fetch(origin + path, {
        method: "POST",
        headers: { "content-type": "application/json", origin: source, cookie },
        body: JSON.stringify(body),
        redirect: "manual",
      });
    for (let i = 0; i < 100; i++) {
      if (server.exitCode !== null) throw Error("Next.js exited before tests");
      if (await get("/login").catch(() => null)) break;
      await delay(150);
    }
    assert.equal((await get("/dashboard")).status, 307);
    assert.equal((await get("/api/queue")).status, 401);
    assert.equal((await get("/api/doctor")).status, 401);
    assert.equal((await post("/api/auth/sign-up/email")).status, 404);
    const endpoint = "/api/auth/sign-in/email";
    assert.equal(
      (await post(endpoint, desk, "", "https://other.invalid")).status,
      403,
    );
    assert.equal(
      (await post(endpoint, { ...desk, password: "incorrect" })).status,
      401,
    );
    async function login(profile) {
      const response = await post(endpoint, profile);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), "");
      const cookies = response.headers.getSetCookie();
      assert.ok(
        cookies.some((c) => c.includes("session_token") && /HttpOnly/i.test(c)),
      );
      return cookies.map((c) => c.split(";")[0]).join("; ");
    }
    const owner = await login(admin),
      reception = await login(desk),
      doc = await login(doctor);
    assert.equal(
      (
        await query(
          "select 1 from auth_sessions where expires_at between now()+interval '7 hours 59 minutes' and now()+interval '8 hours 1 minute'",
        )
      ).rowCount,
      3,
    );
    assert.equal((await get("/dashboard/admin", owner)).status, 200);
    assert.equal((await get("/api/queue", owner)).status, 403);
    assert.equal((await get("/dashboard/admin", reception)).status, 404);
    assert.equal(
      (await get("/dashboard/patients?hospital=2", reception)).status,
      404,
    );
    assert.equal((await get("/dashboard/patients", doc)).status, 404);
    for (const resource of ["queue", "doctor"]) {
      const api = "/api/" + resource;
      assert.equal((await get(api + "?hospital=2", reception)).status, 403);
      assert.equal(
        (await get(api + "?hospital=1&hospital=2", doc)).status,
        403,
      );
      const data = async (cookie) =>
        (await (await get(api, cookie)).json()).data;
      assert.deepEqual((await data(reception)).map((r) => r.doctor).sort(), [
        "one",
        "two",
      ]);
      assert.deepEqual(
        (await data(doc)).map((r) => r.doctor),
        ["one"],
      );
    }
    const patients = await (await get("/dashboard/patients", reception)).text();
    assert.ok(
      patients.includes("EastOnlyPatient") &&
        !patients.includes("WestOnlyPatient"),
    );
    const display = await (await get("/dashboard/display", reception)).text();
    assert.ok(display.includes("T31") && !display.includes("EastOnlyPatient"));
    await t.test(
      "manage departments, doctor accounts, consultation fees and availability",
      () => hospitalCases({ origin, query, get, reception, doc, owner }),
    );
    assert.equal((await post("/api/auth/sign-out", {}, doc)).status, 200);
    assert.equal((await get("/api/queue", doc)).status, 401);
    // A second valid membership must work without leaking across the two contexts.
    await query("insert into hospital_members values (2,2,'hospital_admin')");
    const west = await (
      await get("/dashboard/patients?hospital=2", reception)
    ).text();
    assert.ok(
      west.includes("WestOnlyPatient") && !west.includes("EastOnlyPatient"),
    );
    await query(
      "delete from hospital_members where hospital_id=2 and user_id=2",
    );
    assert.equal((await get("/api/queue?hospital=2", reception)).status, 403);
    await t.test(
      "only a current platform admin can onboard hospitals and issue scoped accounts",
      async () => {
        const base = "/api/platform/hospitals";
        const patch = (path, body, cookie = owner) =>
          fetch(origin + path, {
            method: "PATCH",
            headers: { "content-type": "application/json", origin, cookie },
            body: JSON.stringify(body),
          });
        const hospital = {
          name: "Harbour Medical",
          registration: "kl/042",
          phone: "+91 555 123 4567",
          email: "desk@harbour.invalid",
          address: "1 Harbour Road",
          city: "Kochi",
          state: "Kerala",
        };
        assert.equal((await post(base, hospital)).status, 401);
        assert.equal((await post(base, hospital, reception)).status, 403);
        assert.equal(
          (await post(base, hospital, owner, "https://other.invalid")).status,
          403,
        );
        assert.equal(
          (await post(base, { ...hospital, phone: "foo" }, owner)).status,
          400,
        );
        assert.equal(
          (await post(base, { ...hospital, active: false }, owner)).status,
          400,
        );
        const registration = await post(base, hospital, owner);
        assert.equal(registration.status, 201);
        const { id } = await registration.json();
        assert.equal(
          (await post(base, { ...hospital, registration: " KL/042 " }, owner))
            .status,
          409,
        );
        const edit = { ...hospital, id, version: 1, name: "Harbour Clinic" };
        assert.equal((await patch(base, edit, reception)).status, 403);
        assert.equal((await patch(base, edit)).status, 200);
        assert.equal((await patch(base, edit)).status, 409);
        const search = async (q) => {
          const res = await get(
            "/dashboard/admin?hospital=platform&" + q,
            owner,
          );
          assert.equal(res.status, 200);
          return res.text();
        };
        assert.ok(
          (await search("q=kochi&status=unassigned")).includes(
            "Harbour Clinic",
          ),
        );
        assert.ok(!(await search("q=missing")).includes("Harbour Clinic"));
        const users = base + "/admins";
        const account = {
          hospital: id,
          name: "Harbour Reception",
          email: "staff@harbour.invalid",
        };
        assert.equal((await post(users, account, reception)).status, 403);
        assert.equal(
          (await post(users, { ...account, role: "super_admin" }, owner))
            .status,
          400,
        );
        const created = await post(users, account, owner);
        assert.equal(created.status, 201);
        assert.match(created.headers.get("cache-control"), /no-store/);
        const credentials = await created.json();
        const assigned = await login(credentials);
        assert.equal(
          (await get("/api/queue?hospital=" + id, assigned)).status,
          200,
        );
        assert.equal(
          (await get("/api/queue?hospital=1", assigned)).status,
          403,
        );
        assert.equal((await get("/dashboard/admin", assigned)).status, 404);
        assert.equal((await post(users, account, owner)).status, 409);
        const directory = await search("q=KL%2F042");
        assert.ok(
          directory.includes(account.email) &&
            !directory.includes(credentials.password),
        );
        assert.ok(
          !(await search("status=unassigned")).includes("Harbour Clinic"),
        );
        const status = base + "/status";
        const suspend = { id, version: 2, active: false };
        assert.equal((await patch(status, suspend, assigned)).status, 403);
        assert.equal((await patch(status, suspend)).status, 200);
        assert.equal((await patch(status, suspend)).status, 409);
        assert.equal(
          (await get("/api/queue?hospital=" + id, assigned)).status,
          403,
        );
        assert.equal((await get("/api/doctor", assigned)).status, 403);
        assert.ok(
          (await (await get("/dashboard/patients", assigned)).text()).includes(
            "No workspace assigned",
          ),
        );
        assert.equal((await get("/api/doctor", reception)).status, 200);
        const blocked = { ...account, email: "blocked@harbour.invalid" };
        assert.equal((await post(users, blocked, owner)).status, 409);
        assert.equal(
          (
            await query(
              "select 1 from auth_users where email='blocked@harbour.invalid'",
            )
          ).rowCount,
          0,
        );
        assert.ok(
          (await search("status=suspended")).includes("Harbour Clinic"),
        );
        assert.equal(
          (await patch(status, { id, version: 3, active: true })).status,
          200,
        );
        assert.equal((await get("/api/doctor", assigned)).status, 200);
        await query(
          "insert into hospitals(name,slug) select 'Spare '||i,'spare-'||i from generate_series(1,11) as i",
        );
        assert.ok(!(await search("page=1")).includes("Harbour Clinic"));
        assert.ok((await search("page=2")).includes("Harbour Clinic"));
      },
    );
    await query("delete from platform_admins where user_id=1");
    assert.equal(
      (await post("/api/platform/hospitals", {}, owner)).status,
      403,
    );
    assert.equal((await get("/dashboard/admin", owner)).status, 200);
    assert.ok(
      (await (await get("/dashboard/admin", owner)).text()).includes(
        "No workspace assigned",
      ),
    );
    await query(
      "update auth_sessions set expires_at=now()-interval '1 minute'",
    );
    assert.equal((await get("/api/queue", reception)).status, 401);
  },
);
