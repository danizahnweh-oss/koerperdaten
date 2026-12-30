import { test } from "node:test";
import assert from "node:assert/strict";
import { createSync, hashOf, keyOf } from "../src/sync/core.js";
import { createDb, rpc, USER_A } from "./db.js";

const pg = await createDb();
let clock = Date.parse("2026-01-01T00:00:00Z");
const tick = (ms=1000) => clock += ms;
test.beforeEach(()=>pg.exec("truncate public.body_records"));

function device({ hook } = {}){
  const data = new Map(), store = new Map(), d = { data, online:true, busy:false };
  const put = r => r.deleted ? data.delete(keyOf(r)) : data.set(keyOf(r), r);
  d.sync = createSync({
    now:()=>clock, busy:()=>d.busy,
    storage:{ getItem:k=>store.get(k)??null, setItem:(k,v)=>store.set(k,v) },
    local:{
      records:()=>[...data.values()].map(({ kind, id, data })=>({ kind, id, data })),
      apply:rows=>{ rows.forEach(put); return []; },
      mergeFirst:rows=>rows.forEach(r=>{ if(!data.has(keyOf(r))) put(r); }),
    },
    rpc:async args=>{ if(!d.online) throw new Error("offline"); const r = await rpc(pg, USER_A, args); hook?.(d, args); return r; },
  });
  d.set = (id, w)=>{ tick(); put({ kind:"entry", id, data:{ date:id, weight:w } }); d.sync.note(); };
  d.del = id=>{ tick(); data.delete("entry:"+id); d.sync.markDeleted("entry", id); d.sync.note(); };
  d.get = id=>data.get("entry:"+id)?.data.weight;
  d.sync.bind(USER_A);
  return d;
}
const both = async (...ds)=>{ for(let i=0;i<2;i++) for(const d of ds) await d.sync.run(); };

test("Prüfsumme ist unabhängig von der Schlüsselreihenfolge", ()=>{
  assert.equal(hashOf({ a:1, b:[{ c:2, d:null }] }), hashOf({ b:[{ d:null, c:2 }], a:1 }));
  assert.notEqual(hashOf({ a:1 }), hashOf({ a:2 }));
});

test("Zwei Geräte: Zusammenführen, Ändern, Löschen", async ()=>{
  const a = device(), b = device();
  a.set("d1", 80); b.set("d2", 81);
  await both(a, b);
  assert.deepEqual([a.get("d1"), a.get("d2"), b.get("d1"), b.get("d2")], [80, 81, 80, 81]);
  b.set("d1", 79); a.del("d2");
  await both(a, b);
  assert.deepEqual([a.get("d1"), a.get("d2"), b.get("d1"), b.get("d2")], [79, undefined, 79, undefined]);
  assert.equal(a.sync.pending()+b.sync.pending(), 0);
  a.set("d2", 70);                                   // nach dem Löschen neu angelegt
  await both(a, b);
  assert.equal(b.get("d2"), 70);
});

test("Offline: spätere Änderung gewinnt, auch wenn die frühere zuletzt hochgeladen wird", async ()=>{
  const a = device(), b = device();
  a.set("d", 80); await both(a, b);
  a.online = false; a.set("d", 81);
  await assert.rejects(a.sync.run());
  assert.equal(a.sync.pending(), 1);
  b.set("d", 82); await b.sync.run();
  a.online = true; await both(a, b);
  assert.deepEqual([a.get("d"), b.get("d")], [82, 82]);
});

test("Fehlende Daten ohne Löschung werden wiederhergestellt, nicht überall gelöscht", async ()=>{
  const a = device(), b = device();
  a.set("d1", 80); a.set("d2", 81); await both(a, b);
  a.data.clear(); a.sync.note();
  await both(a, b);
  assert.deepEqual([a.get("d1"), a.get("d2"), b.get("d1"), b.get("d2")], [80, 81, 80, 81]);
});

test("Änderung während des Hochladens geht nicht verloren", async ()=>{
  let once = true;
  const a = device({ hook:(d, args)=>{ if(once && args.p_records.length){ once = false; d.set("d", 99); } } }), b = device();
  a.set("d", 80);
  await a.sync.run();
  assert.equal(a.get("d"), 99);
  assert.equal(a.sync.pending(), 1);
  await both(a, b);
  assert.deepEqual([a.get("d"), b.get("d")], [99, 99]);
});

test("Während einer Eingabe wird nichts eingespielt, danach schon", async ()=>{
  const a = device(), b = device();
  a.set("d", 80); await both(a, b);
  a.set("d", 85); a.set("e", 60); await a.sync.run();
  b.busy = true; b.set("f", 50);
  assert.equal((await b.sync.run()).blocked, true);
  assert.deepEqual([b.get("d"), b.get("e"), b.sync.pending()], [80, undefined, 0]);
  b.busy = false; await b.sync.run();
  assert.deepEqual([b.get("d"), b.get("e")], [85, 60]);
});

test("Viele Datensätze in mehreren Paketen", async ()=>{
  const a = device(), b = device();
  for(let i=0;i<450;i++) a.data.set("entry:x"+i, { kind:"entry", id:"x"+i, data:{ date:"x"+i, weight:i } });
  await a.sync.run(); await b.sync.run();
  assert.equal(b.data.size, 450);
  assert.equal(a.sync.pending(), 0);
});
