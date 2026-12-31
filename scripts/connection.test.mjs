import test from "node:test";
import assert from "node:assert/strict";
import { databaseUrls } from "../src/db/connection.mjs";

const pooled =
  "postgresql://example:stub@ep-example-pooler.us-east-1.aws.neon.tech/medique?sslmode=require&channel_binding=require";
test("Neon keeps the pooled host at runtime and uses a direct host for migrations", () => {
  const urls = databaseUrls({ DATABASE_URL: pooled });
  assert.equal(urls.runtime, pooled);
  assert.equal(urls.migration, pooled.replace("-pooler.", "."));
  assert.ok(urls.neon);
});
test("Migration URL must point at the same Neon database and branch", () => {
  for (const url of [
    pooled,
    pooled.replace("-pooler.", ".").replace("medique", "other"),
    pooled.replace("-pooler.", ".").replace("ep-example", "ep-other"),
  ]) {
    assert.throws(
      () => databaseUrls({ DATABASE_URL: pooled, DATABASE_URL_UNPOOLED: url }),
      /same Neon branch/,
    );
  }
});
test("Reject unsafe TLS settings and redact parser failures", () => {
  assert.throws(
    () =>
      databaseUrls({
        DATABASE_URL: pooled.replace("sslmode=require", "sslmode=disable"),
      }),
    /TLS/,
  );
  assert.throws(
    () => databaseUrls({ DATABASE_URL: "sensitive" }),
    (e) => !e.message.includes("sensitive"),
  );
});
test("Local PostgreSQL uses a single connection URL", () => {
  const local = "postgresql://localhost:5432/medique";
  assert.deepEqual(databaseUrls({ DATABASE_URL: local }), {
    runtime: local,
    migration: local,
    neon: false,
  });
});
