import assert from "node:assert/strict";

export async function hospitalCases({
  origin,
  query,
  get,
  reception,
  doc,
  owner,
}) {
  const write = (
    resource,
    method,
    fields,
    cookie = reception,
    source = origin,
  ) =>
    fetch(origin + "/api/hospital/" + resource, {
      method,
      headers: { "content-type": "application/json", origin: source, cookie },
      body: JSON.stringify({ hospital: 1, ...fields }),
    });
  const create = (resource, data, cookie) =>
    write(resource, "POST", data, cookie);
  const patch = (resource, data, cookie) =>
    write(resource, "PATCH", data, cookie);
  const change = (data) => patch("availability", data);
  const name = "Cardiology";
  for (const [cookie, status] of [
    ["", 401],
    [owner, 403],
    [doc, 403],
  ]) {
    assert.equal(
      (await create("departments", { name }, cookie)).status,
      status,
    );
  }
  assert.equal(
    (
      await write(
        "departments",
        "POST",
        { name },
        reception,
        "https://elsewhere.invalid",
      )
    ).status,
    403,
  );
  assert.equal(
    (await create("departments", { name, hospital: 2 })).status,
    403,
  );
  assert.equal((await patch("departments", { id: 2, name })).status, 404);
  const unit = await create("departments", { name });
  assert.equal(unit.status, 201);
  const { id: department } = await unit.json();
  assert.equal(
    (await create("departments", { name: " cardiology " })).status,
    409,
  );
  assert.equal(
    (await patch("departments", { id: department, name: "Heart Clinic" }))
      .status,
    200,
  );
  const person = {
    name: "Dr Test",
    email: "staffdoctor@example.invalid",
    specialization: "Cardiology",
    licenseNumber: "MED-101",
  };
  assert.equal(
    (await create("doctors", { ...person, role: "super_admin" })).status,
    400,
  );
  const account = await create("doctors", person);
  assert.equal(account.status, 201);
  assert.match(account.headers.get("cache-control"), /no-store/);
  const credentials = await account.json();
  assert.ok(credentials.password.length >= 24);
  const { id: doctor } = (
    await query(
      "select id from users where email='staffdoctor@example.invalid'",
    )
  ).rows[0];
  assert.equal(
    (await create("doctors", { ...person, email: "rollback@example.invalid" }))
      .status,
    409,
  );
  assert.equal(
    (
      await query(
        "select 1 from auth_users where email='rollback@example.invalid'",
      )
    ).rowCount,
    0,
  );
  const assignment = { doctor, department, room: "A-1", fee: "350.75" };
  assert.equal(
    (await create("assignments", { ...assignment, doctor: 5 })).status,
    404,
  );
  assert.equal(
    (await create("assignments", { ...assignment, department: 2 })).status,
    404,
  );
  assert.equal(
    (await create("assignments", { ...assignment, fee: "3.999" })).status,
    400,
  );
  assert.equal((await create("assignments", assignment)).status, 201);
  assert.equal(
    (await write("departments", "DELETE", { id: department })).status,
    409,
  );
  const { day, today } = (
    await query(
      "select ((now() at time zone 'Asia/Kolkata')::date+1)::text as day, (now() at time zone 'Asia/Kolkata')::date::text as today",
    )
  ).rows[0];
  const slot = {
    doctor,
    department,
    room: "A-1",
    day,
    start: "09:00",
    end: "10:00",
    prefix: "C",
  };
  const schedule = (data) => create("sessions", data);
  assert.equal((await schedule({ ...slot, end: "08:00" })).status, 400);
  assert.equal((await schedule({ ...slot, department: 2 })).status, 404);
  const results = await Promise.all([
    schedule(slot),
    schedule({ ...slot, prefix: "D", room: "B-2" }),
  ]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  const { id } = await results.find((r) => r.ok).json();
  assert.equal((await patch("sessions", { ...slot, id })).status, 200);
  assert.equal(
    (await patch("assignments", { ...assignment, fee: "500" })).status,
    200,
  );
  const amount = async () =>
    Number(
      (await query("select fee_paise from op_sessions where id=" + Number(id)))
        .rows[0].fee_paise,
    );
  assert.equal(await amount(), 35075);
  assert.equal(
    (await patch("sessions", { ...slot, id, fee: "400.05" })).status,
    200,
  );
  assert.equal(await amount(), 40005);
  assert.equal(
    (
      await schedule({
        ...slot,
        doctor: 3,
        department: 1,
        room: "a-1",
        prefix: "NEW",
      })
    ).status,
    409,
  );
  assert.equal(
    (await schedule({ ...slot, start: "10:00", end: "11:00" })).status,
    409,
  );
  assert.equal(
    (
      await schedule({
        ...slot,
        start: "10:00",
        end: "11:00",
        prefix: "E",
        fee: "0",
      })
    ).status,
    201,
  );
  assert.equal((await change({ id: 3, status: "closed" })).status, 404);
  assert.equal((await change({ id, status: "break" })).status, 200);
  assert.equal((await change({ id, status: "open" })).status, 200);
  assert.equal((await change({ id, status: "closed" })).status, 200);
  assert.equal((await change({ id, status: "open" })).status, 409);
  assert.equal(
    (await change({ doctor, department, active: false })).status,
    200,
  );
  assert.equal((await schedule({ ...slot, prefix: "F" })).status, 404);
  assert.equal(
    (await change({ doctor, department, active: true })).status,
    200,
  );
  assert.equal(
    (await change({ doctor: 3, department: 1, active: false })).status,
    409,
  );
  assert.equal((await change({ id: 1, status: "closed" })).status, 409);
  assert.equal(
    (
      await patch("sessions", {
        ...slot,
        id: 1,
        doctor: 3,
        department: 1,
        day: today,
        fee: "999",
      })
    ).status,
    409,
  );
  const doctorPage = await (
    await get("/dashboard/schedule?hospital=1&day=" + day, doc)
  ).text();
  assert.ok(
    !doctorPage.includes("Dr Test") && !doctorPage.includes("Add session"),
  );
  const schedulePage = await get(
    "/dashboard/schedule?hospital=1&day=" + day,
    reception,
  );
  assert.equal(schedulePage.status, 200);
  assert.ok((await schedulePage.text()).includes("Dr Test"));
  const staff = await (await get("/dashboard/staff", reception)).text();
  assert.ok(
    staff.includes("Heart Clinic") && !staff.includes(credentials.password),
  );
  await query("update op_tickets set status='completed' where session_id=1");
  assert.equal(
    (await change({ doctor: 3, department: 1, active: false })).status,
    200,
  );
  const queue = async (cookie) =>
    (await (await get("/api/queue", cookie)).json()).data;
  assert.ok(
    (await queue(reception)).some(
      (row) => row.token === "T31" && row.status === "completed",
    ),
  );
  assert.deepEqual(await queue(doc), []);
  assert.equal(
    (await change({ doctor: 3, department: 1, active: true })).status,
    200,
  );
  await query("update hospitals set active=false where id=1");
  assert.equal((await create("departments", { name })).status, 403);
  await query("update hospitals set active=true where id=1");
}
