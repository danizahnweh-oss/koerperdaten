// Abgleich-Logik ohne Browser- und Netzbezug (testbar mit node --test).
//
// Der lokale Speicher bleibt die Arbeitskopie. Daneben merkt sich "meta" je Datensatz:
//   h  = Prüfsumme des zuletzt abgeglichenen Stands (null = gelöscht)
//   t  = Änderungszeit dieses Stands
//   e  = Zeitpunkt einer noch nicht hochgeladenen Änderung, eh = deren Prüfsumme (null = gelöscht)
// Gelöscht wird nur, was ausdrücklich gelöscht wurde. Fehlt lokal etwas ohne Löschung
// (z. B. Speicher beschädigt), wird es vom Server neu geholt statt überall entfernt.
const META = "koerperdaten.sync.v1";
const CHUNK = 200;
export const keyOf = r => r.kind+":"+r.id;

// Schlüssel sortiert, weil PostgreSQL die Reihenfolge in jsonb nicht erhält.
function canonical(v){
  if(Array.isArray(v)) return "["+v.map(x=>canonical(x===undefined?null:x)).join(",")+"]";
  if(v && typeof v==="object") return "{"+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}";
  return JSON.stringify(v);
}
export function hashOf(v){
  const s = canonical(v);
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for(let i=0;i<s.length;i++){
    const c = s.charCodeAt(i);
    a = Math.imul(a^c, 2654435761); b = Math.imul(b^c, 1597334677);
  }
  a = Math.imul(a^(a>>>16), 2246822507)^Math.imul(b^(b>>>13), 3266489909);
  b = Math.imul(b^(b>>>16), 2246822507)^Math.imul(a^(a>>>13), 3266489909);
  return (4294967296*(2097151&b)+(a>>>0)).toString(36);
}

// local:   { records(), apply(rows) -> abgelehnte Schlüssel, mergeFirst(rows) }
// storage: localStorage-artig · rpc(args) -> { rows, cursor }
export function createSync({ local, storage, rpc, now = Date.now, busy = ()=>false }){
  const load = ()=>{ try{ return JSON.parse(storage.getItem(META)); }catch(e){ return null; } };
  const save = m=>storage.setItem(META, JSON.stringify(m));

  function bind(user){
    if(load()?.user!==user) save({ user, items:{}, cursor:null, merged:false });
  }

  // Lokale Änderungen seit dem letzten Abgleich vermerken.
  function note(){
    const m = load();
    if(!m || !m.merged) return m;
    const seen = new Set();
    local.records().forEach(r=>{
      const k = keyOf(r), h = hashOf(r.data), it = m.items[k] || (m.items[k] = {});
      seen.add(k);
      if(h===it.h){ delete it.e; delete it.eh; }
      else if(!it.e || h!==it.eh){ it.e = Math.max(now(), (it.t||0)+1); it.eh = h; }
    });
    for(const [k, it] of Object.entries(m.items)){
      const deleted = it.e ? it.eh===null : it.h===null;
      if(!seen.has(k) && !deleted && !it.x){ delete m.items[k]; m.cursor = null; }   // verloren, nicht gelöscht: neu holen
    }
    save(m);
    return m;
  }

  function markDeleted(kind, id){
    const m = load();
    if(!m || !m.merged) return;
    const it = m.items[kind+":"+id] || (m.items[kind+":"+id] = {});
    it.e = Math.max(now(), (it.t||0)+1);
    it.eh = null;
    save(m);
  }

  const pending = ()=>Object.values(load()?.items||{}).filter(i=>i.e).length;

  // Antwort des Servers einarbeiten. sent = Prüfsummen der hochgeladenen Stände.
  function receive(res, sent, pulled){
    const m = note(), toApply = [], wait = busy();
    let complete = m.cursor!==null || pulled==="all";
    res.rows.forEach(row=>{
      const k = keyOf(row), it = m.items[k] || (m.items[k] = {});
      const rh = row.deleted ? null : hashOf(row.data), t = Date.parse(row.changed_at);
      if(it.e){
        if(!(k in sent) || it.eh!==sent[k]) return;                    // seit dem Senden erneut geändert: geht beim nächsten Mal hoch
        if(rh===it.eh){ it.h = rh; it.t = t; delete it.e; delete it.eh; return; }
      }else if(rh===it.h){ it.t = t; return; }
      if(wait){ complete = false; if(it.h===undefined && !it.e) delete m.items[k]; return; }
      toApply.push(row);
      it.h = rh; it.t = t; delete it.e; delete it.eh; delete it.x;
    });
    if(pulled && complete) m.cursor = res.cursor;
    save(m);                                                           // vor apply: dessen Speichern löst note() aus
    if(toApply.length){
      const rejected = local.apply(toApply);
      if(rejected.length){
        const m2 = load();
        rejected.forEach(k=>{ if(m2.items[k]) m2.items[k].x = 1; });
        save(m2);
      }
    }
    return { applied:toApply.length, blocked:pulled && !complete };
  }

  async function firstMerge(){
    const res = await rpc({ p_records:[], p_since:null, p_pull:true });
    const m = load();
    // Serverstand als bekannt eintragen; alles, was lokal davon abweicht, gilt danach als Änderung.
    // Prüfsummen vor dem Zusammenführen bilden, weil dieses die Datensätze anpasst.
    res.rows.forEach(r=>{ m.items[keyOf(r)] = { h:r.deleted ? null : hashOf(r.data), t:Date.parse(r.changed_at) }; });
    if(res.rows.length) local.mergeFirst(res.rows.filter(r=>!r.deleted));
    m.merged = true;
    m.cursor = res.cursor;
    save(m);
    return res.rows.length;
  }

  async function run(){
    let m = load();
    if(!m) return { applied:0, blocked:false };
    let applied = 0;
    if(!m.merged) applied += await firstMerge();
    m = note();
    const out = Object.entries(m.items).filter(([,i])=>i.e);
    const data = Object.fromEntries(local.records().map(r=>[keyOf(r), r.data]));
    let blocked = false;
    for(let i=0; i===0 || i<out.length; i+=CHUNK){
      const last = i+CHUNK>=out.length, sent = {}, records = [];
      out.slice(i, i+CHUNK).forEach(([k, it])=>{
        const p = k.indexOf(":"), del = it.eh===null;
        if(!del && !(k in data)) return;
        sent[k] = it.eh;
        records.push({ kind:k.slice(0,p), id:k.slice(p+1), changed_at:new Date(it.e).toISOString(), ...(del ? { deleted:true } : { data:data[k] }) });
      });
      const since = load().cursor;
      const res = await rpc({ p_records:records, p_since:since, p_pull:last });
      const r = receive(res, sent, last && (since===null ? "all" : "delta"));
      applied += r.applied; blocked = blocked || r.blocked;
    }
    return { applied, blocked };
  }

  return { bind, note, markDeleted, pending, run, state:load };
}
