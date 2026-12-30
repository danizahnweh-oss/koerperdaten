import { test } from "node:test";
import assert from "node:assert/strict";
import { createDb, as, rpc, USER_A, USER_B } from "./db.js";

const rec = (id, w, at, extra) => ({ kind:"entry", id, data:{ date:id, weight:w }, changed_at:at, ...extra });
const T1="2026-01-01T10:00:00.000Z", T2="2026-01-01T11:00:00.000Z";

test("Zugriffsschutz: fremde Daten unsichtbar und unveränderbar", async ()=>{
  const pg = await createDb();
  await rpc(pg, USER_A, { p_records:[rec("2026-01-01", 80, T1)] });
  assert.equal((await rpc(pg, USER_B, { p_records:[] })).rows.length, 0);
  assert.equal((await as(pg, USER_B, "select * from public.body_records")).rows.length, 0);
  assert.equal((await as(pg, USER_B, "update public.body_records set deleted=true, data=null")).affectedRows, 0);
  await assert.rejects(as(pg, USER_B, "insert into public.body_records(user_id,kind,id,data,changed_at) values ($1,'entry','x','{}',now())", [USER_A]), /row-level security/);
  await assert.rejects(as(pg, USER_A, "delete from public.body_records"), /permission denied/);
  await assert.rejects(as(pg, USER_A, "truncate public.body_records"), /permission denied/);
  // Gleicher Schlüssel bei B legt eigenen Datensatz an
  await rpc(pg, USER_B, { p_records:[rec("2026-01-01", 60, T2)] });
  assert.equal((await rpc(pg, USER_A, { p_records:[] })).rows[0].data.weight, 80);
});

test("Ohne Login kein Zugriff", async ()=>{
  const pg = await createDb();
  await assert.rejects(as(pg, null, "select * from public.body_records"), /permission denied/);
  await assert.rejects(rpc(pg, null, { p_records:[] }), /permission denied/);
});

test("Neuere Änderung gewinnt, Verlierer bekommt gültigen Stand zurück", async ()=>{
  const pg = await createDb();
  await rpc(pg, USER_A, { p_records:[rec("d", 81, T2)] });
  const r = await rpc(pg, USER_A, { p_records:[rec("d", 80, T1)], p_since:"2100-01-01", p_pull:false });
  assert.deepEqual(r.rows.map(x=>x.data.weight), [81]);
});

test("Vorgehende Geräteuhr wird gekappt, Löschung bleibt als Markierung", async ()=>{
  const pg = await createDb();
  const r = await rpc(pg, USER_A, { p_records:[rec("d", 80, "2099-01-01T00:00:00Z")] });
  assert.ok(Date.parse(r.rows[0].changed_at) <= Date.now()+1000);
  await new Promise(f=>setTimeout(f, 5));
  const d = await rpc(pg, USER_A, { p_records:[{ kind:"entry", id:"d", deleted:true, changed_at:new Date(Date.now()+50).toISOString() }] });
  assert.equal(d.rows[0].deleted, true);
  assert.equal(d.rows[0].data, null);
});
