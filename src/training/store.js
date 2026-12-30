// Trainings-Zustand: Plan, laufende Einheit, abgeschlossene Einheiten.
// Progression: doppelte Progression. Alle Sätze am oberen Ende des
// Wiederholungsbereichs UND sauber ausgeführt -> nächstes Mal +Steigerung,
// bei Kurzhantelübungen die nächsthöhere Stufe der Kurzhantel-Stufen.
import { STANDARD_ID, STANDARD_DAYS, ALT_PLANS, PLAN_PATCHES, DEFAULT_DB_STEPS } from "./plans.js";
import { syncHooks } from "../sync/hooks.js";

const TKEY = "koerperdaten.training.v1";

export const tbus = new EventTarget();
export function emitTraining(){ tbus.dispatchEvent(new Event("change")); }

export const tdb = load();

function load(){
  const def = withPlan({ plans:[], planId:STANDARD_ID, sessions:[], active:null, seeded:false, patches:[], rest:null, restSound:true, dbSteps:[...DEFAULT_DB_STEPS] });
  try{
    const d = JSON.parse(localStorage.getItem(TKEY));
    if(!d || typeof d!=="object") return def;
    return withPlan({
      plans: readPlans(d),
      planId: d.planId || STANDARD_ID,
      sessions: Array.isArray(d.sessions) ? d.sessions : [],
      active: d.active || null,
      seeded: !!d.seeded,
      patches: Array.isArray(d.patches) ? d.patches : [],   // schon eingespielte Plan-Ergänzungen
      rest: d.rest || null,                 // laufende Pause {endAt,total,label}
      restSound: d.restSound!==false,
      dbSteps: cleanSteps(d.dbSteps) || [...DEFAULT_DB_STEPS],   // Kurzhantel-Stufen (kg pro Hantel)
    });
  }catch(e){ return def; }
}

// Liste prüfen: positive Zahlen, sortiert, ohne Doppelte. null, wenn nichts Brauchbares übrig bleibt.
function cleanSteps(list){
  if(!Array.isArray(list)) return null;
  const s = [...new Set(list.map(Number).filter(v=>v>0 && v<=200).map(v=>Math.round(v*100)/100))].sort((a,b)=>a-b);
  return s.length ? s : null;
}
// Als Funktionsdeklaration, weil load() oben läuft, bevor ein "const" hier initialisiert wäre.
// (Als const warf readPlans beim Laden einen Fehler, und der gespeicherte Stand wurde verworfen.)
function validPlan(p){ return !!p && typeof p.id==="string" && Array.isArray(p.days); }
// Ältere Stände (Speicher und Export) kannten nur einen Plan: { plan:{ days } }
function readPlans(d){
  if(Array.isArray(d.plans)) return d.plans.filter(validPlan);
  if(d.plan && Array.isArray(d.plan.days)) return [{ id:STANDARD_ID, name:"Standard", days:d.plan.days }];
  return [];
}
// t.plan = aktiver Plan. Nicht aufzählbar, damit er nicht doppelt gespeichert wird.
function withPlan(t){
  return Object.defineProperty(t, "plan", { get(){ return t.plans.find(p=>p.id===t.planId) || t.plans[0]; } });
}

export function saveTraining(){
  try{ localStorage.setItem(TKEY, JSON.stringify(tdb)); }catch(e){ /* Speicher voll/gesperrt */ }
  syncHooks.changed();
}
// Ein anderer Tab hat gespeichert: dessen Stand übernehmen, statt ihn später zu überschreiben.
export function reloadTraining(){ Object.assign(tdb, load()); }

export const uid = () => Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4);
export const roundW = w => Math.round(w*4)/4;   // auf 0,25 kg

// ---------- Kurzhanteln ----------
// Einheiten von früher kennen das Kennzeichen nicht: dann zählt die Übung im Plan.
export const isDumbbell = r => r.equip==="kh" || (r.equip===undefined && !!r.exId && findExercise(r.exId)?.equip==="kh");
const EPS = 0.001;
export const nextStep = w => tdb.dbSteps.find(s=>s>w+EPS) ?? null;                 // null = höchste Stufe
export const prevStep = w => tdb.dbSteps.filter(s=>s<w-EPS).at(-1) ?? null;
// Nächstliegende Stufe, bei Gleichstand die leichtere. 0 (Gewicht offen) bleibt 0.
export const snapStep = w => w>0 ? tdb.dbSteps.reduce((a,b)=>Math.abs(b-w)<Math.abs(a-w)-EPS ? b : a) : 0;
function snapPlanWeights(){
  tdb.plans.forEach(p=>p.days.forEach(d=>{ if(!d.routine) d.exercises.forEach(e=>{ if(e.equip==="kh") e.weight = snapStep(e.weight); }); }));
  tdb.active?.exercises.forEach(r=>{ if(!r.routine && isDumbbell(r)) r.weight = snapStep(r.weight); });
}
export const formatDbSteps = () => tdb.dbSteps.join(", ");
// "2.5, 3.5" und "2,5; 3,5" (auch "2,5, 3,5") verstehen.
export function parseDbSteps(text){
  const t = String(text||"").trim();
  const parts = t.includes(".") ? t.split(/[;,\s]+/) : /;|,\s|\d\s+\d/.test(t) ? t.split(/\s*;\s*|,\s+|\s+/) : t.split(",");
  const nums = parts.filter(Boolean).map(p=>Number(p.replace(",",".")));
  return nums.some(v=>!(v>0 && v<=200)) ? null : cleanSteps(nums);
}
export function setDbSteps(list){
  const s = cleanSteps(list);
  if(!s) return false;
  tdb.dbSteps = s;
  snapPlanWeights();
  saveTraining();
  return true;
}

// Mitgelieferte Pläne einmalig anlegen, danach frei editierbar.
const buildExercise = ([n,weight,sets,repMin,repMax,increment,extra]) => ({ id:uid(), name:n, weight, sets, repMin, repMax, increment, bodyweight:false, ...extra });
// Kurzprogramm-Übung: nur Name, Vorgabe als Text, Notiz, optional Haltezeit (Sek.)
const buildRoutineExercise = ([n,target,note,hold]) => ({ id:uid(), name:n, target:target||"", note:note||"", hold:hold||0 });
const buildDay = ([name, exs, opts]) => opts?.routine
  ? { id:uid(), name, routine:true, exercises: exs.map(buildRoutineExercise) }
  : { id:uid(), name, exercises: exs.map(buildExercise) };
const buildDays = days => days.map(buildDay);
export const isRoutineDay = d => !!d?.routine;
function seedPlans(){
  let std = tdb.plans.find(p=>p.id===STANDARD_ID);
  if(!std){ std = { id:STANDARD_ID, name:"Standard", days:[] }; tdb.plans.unshift(std); }
  if(!tdb.seeded && !std.days.length) std.days = buildDays(STANDARD_DAYS);
  tdb.seeded = true;
  const fresh = [];   // gerade neu angelegte Pläne enthalten die Ergänzungen schon
  ALT_PLANS.forEach(a=>{
    if(!tdb.plans.some(p=>p.id===a.id)){ tdb.plans.push({ id:a.id, name:a.name, days:buildDays(a.days) }); fresh.push(a.id); }
  });
  applyPatches(fresh);
  snapPlanWeights();
  saveTraining();
}
// Spielt jede Ergänzung aus PLAN_PATCHES genau einmal in den gespeicherten Plan ein.
// Wer danach etwas löscht oder ändert, bekommt es nicht wieder.
function applyPatches(fresh=[]){
  PLAN_PATCHES.forEach(pa=>{
    if(tdb.patches.includes(pa.id)) return;
    const plan = tdb.plans.find(p=>p.id===pa.planId);
    if(!plan) return;
    tdb.patches.push(pa.id);
    if(fresh.includes(plan.id)) return;   // neu angelegt: enthält den Zielzustand schon
    pa.ops.forEach(op=>applyOp(plan, op));
  });
}
const findPatchDay = (plan, word, idx, routine) => {
  const w = normName(word);
  if(routine) return plan.days.find(d=>d.routine && normName(d.name).startsWith(w));
  return plan.days.find(d=>!d.routine && normName(d.name).startsWith(w))
      || (idx!=null && plan.days[idx] && !plan.days[idx].routine ? plan.days[idx] : null);
};
const exIndex = (day, name) => day.exercises.findIndex(e=>normName(e.name)===normName(name));
function applyOp(plan, op){
  if(op.op==="addDay"){
    const name = op.dayDef[0];
    if(plan.days.some(d=>normName(d.name)===normName(name))) return;
    const after = plan.days.findIndex(d=>normName(d.name).startsWith(normName(op.afterDay)));
    plan.days.splice(after>=0 ? after+1 : plan.days.length, 0, buildDay(op.dayDef));
    return;
  }
  const day = findPatchDay(plan, op.day, op.dayIndex, op.routine);
  if(!day) return;
  if(op.op==="insert"){
    if(exIndex(day, op.exercise[0])>=0) return;
    const at = (op.after||[]).map(n=>exIndex(day, n)).find(i=>i>=0) ?? -1;
    day.exercises.splice(at>=0 ? at+1 : day.exercises.length, 0, buildExercise(op.exercise));
  }else if(op.op==="remove"){
    const i = exIndex(day, op.name);
    if(i>=0) day.exercises.splice(i, 1);
  }else if(op.op==="replace"){
    if(exIndex(day, op.exercise[0])>=0){   // neue Übung schon da: nur die alte entfernen
      const i = exIndex(day, op.name); if(i>=0) day.exercises.splice(i, 1);
      return;
    }
    const i = exIndex(day, op.name);
    if(i>=0) day.exercises.splice(i, 1, buildExercise(op.exercise));
    else day.exercises.push(buildExercise(op.exercise));
  }else if(op.op==="set"){
    const i = exIndex(day, op.name);
    if(i<0) return;
    const ex = day.exercises[i];
    Object.assign(ex, op.fields);
    if(op.weightIfOpen && !(ex.weight>0)) ex.weight = op.weightIfOpen;
    if(op.appendNote && !(ex.note||"").includes(op.appendNote)) ex.note = [ex.note, op.appendNote].filter(Boolean).join(" ");
  }
}

// Pausenlänge je Übung (Sekunden). Ohne eigene Angabe richtet sie sich nach dem
// Wiederholungsbereich: schwere, kurze Sätze brauchen länger. 0 = kein Timer.
export function defaultRest(ex){
  if(ex.repMax<=6) return 180;
  if(ex.repMax<=9) return 120;
  return 90;
}
export const restFor = ex => ex.restSec!=null ? ex.restSec : defaultRest(ex);

// ---------- Plan ----------
export function newExercise(){
  return { id:uid(), name:"", sets:3, repMin:8, repMax:12, weight:0, increment:2.5, bodyweight:false };
}
export function newDay(name){
  return { id:uid(), name:name||"Neuer Tag", exercises:[] };
}
export function newRoutineExercise(){
  return { id:uid(), name:"", target:"", note:"", hold:0 };
}
export function newRoutineDay(name){
  return { id:uid(), name:name||"Kurzprogramm", routine:true, exercises:[] };
}
export function selectPlan(id){
  if(!tdb.plans.some(p=>p.id===id)) return;
  tdb.planId = id;
  saveTraining();
}
export function findDay(id){ return tdb.plan.days.find(d=>d.id===id); }
// Sucht in allen Plänen: Einheiten können aus einem gerade nicht aktiven Plan stammen.
export function findExercise(exId){
  for(const d of tdb.plans.flatMap(p=>p.days)){
    const ex = d.exercises.find(e=>e.id===exId);
    if(ex) return ex;
  }
  return null;
}

// Nächster Tag in der Rotation: der nach dem zuletzt trainierten Tag dieses Plans.
export function suggestedDayId(){
  const days = tdb.plan.days;
  if(!days.length) return null;
  const last = sortedSessions().filter(s=>days.some(d=>d.id===s.dayId)).at(-1);
  if(!last) return days[0].id;
  return days[(days.findIndex(d=>d.id===last.dayId)+1)%days.length].id;
}

// ---------- Historie ----------
export function sortedSessions(){
  return [...tdb.sessions].sort((a,b)=> a.date===b.date ? (a.finishedAt||0)-(b.finishedAt||0) : a.date<b.date?-1:1);
}
export function lastResultFor(exId){
  const s = sortedSessions();
  for(let i=s.length-1;i>=0;i--){
    const r = s[i].exercises.find(e=>e.exId===exId);
    if(r && r.sets.some(x=>x.reps!=null)) return { ...r, date:s[i].date };
  }
  return null;
}
// Wie viele Einheiten in Folge ohne Steigerung (für Stagnations-Hinweis)
export function stallCount(exId){
  const s = sortedSessions();
  let n = 0;
  for(let i=s.length-1;i>=0;i--){
    const r = s[i].exercises.find(e=>e.exId===exId);
    if(!r || !r.sets.some(x=>x.reps!=null)) continue;
    if(r.progressed) break;
    n++;
  }
  return n;
}

// Zielwiederholung je Satz: nach Steigerung unteres Ende, sonst letztes Mal +1 (max. oberes Ende)
export function targetReps(ex, setIdx){
  const last = lastResultFor(ex.id);
  if(!last || last.weight!==ex.weight) return ex.repMin;
  const prev = last.sets[setIdx]?.reps;
  if(prev==null) return ex.repMin;
  return Math.min(ex.repMax, Math.max(ex.repMin, prev+1));
}

// ---------- Laufende Einheit ----------
export function startSession(dayId, date){
  const day = findDay(dayId);
  if(!day) return null;
  if(day.routine){
    // Kurzprogramm: abhaken statt Sätze loggen. sets bleibt leer, damit Auswertung,
    // 1RM, Verlauf je Übung und Fortschritt-Chart diese Einheiten von selbst übergehen.
    tdb.active = {
      id:uid(), date, planId:tdb.plan.id, dayId, dayName:day.name, startedAt:Date.now(), routine:true,
      exercises: day.exercises.map(ex=>({
        exId:ex.id, name:ex.name, routine:true, target:ex.target||"", note:ex.note||"", hold:ex.hold||0,
        done:false, sets:[],
      })),
    };
    saveTraining();
    return tdb.active;
  }
  tdb.active = {
    id:uid(), date, planId:tdb.plan.id, dayId, dayName:day.name, startedAt:Date.now(),
    exercises: day.exercises.map(ex=>({
      exId:ex.id, name:ex.name, weight:ex.weight, increment:ex.increment, restSec:restFor(ex),
      repMin:ex.repMin, repMax:ex.repMax, bodyweight:!!ex.bodyweight, note:ex.note||"", equip:ex.equip||"", perArm:!!ex.perArm,
      sets: Array.from({length:ex.sets}, (_,i)=>({ reps:null, clean:true, target:targetReps(ex,i) })),
    })),
  };
  saveTraining();
  return tdb.active;
}

export function cancelSession(){ tdb.active=null; saveTraining(); }

// Übung ohne festgelegtes Startgewicht (z. B. Trizepsstrecken im Alternativplan)
export const noWeight = r => !r.bodyweight && !(r.weight>0);

// Gewicht nach einer Steigerung: nächste Stufe (Kurzhantel) oder fester Betrag
export const nextWeight = r => isDumbbell(r) ? (nextStep(r.weight) ?? r.weight) : roundW(r.weight + r.increment);

// Entscheidet je Übung, ob gesteigert wird.
export function evaluate(r){
  if(r.routine) return { up:false, reason: r.done ? "done" : "skipped" };
  const done = r.sets.filter(s=>s.reps!=null);
  const allDone = done.length===r.sets.length && r.sets.length>0;
  const allTop = allDone && r.sets.every(s=>s.reps>=r.repMax);
  const allClean = allDone && r.sets.every(s=>s.clean);
  if(allDone && noWeight(r)) return { up:false, reason:"noweight" };
  if(allTop && allClean && isDumbbell(r) && nextStep(r.weight)==null) return { up:false, reason:"max" };   // höchste Stufe
  if(allTop && allClean) return { up:true, reason:"top" };
  if(!allDone) return { up:false, reason: done.length ? "incomplete" : "skipped" };
  if(allTop && !allClean) return { up:false, reason:"unclean" };
  return { up:false, reason:"reps" };
}

// Einheit abschließen: Ergebnis speichern, Plan-Gewichte anpassen.
export function finishSession(){
  const a = tdb.active;
  if(!a) return null;
  const changes = [];
  a.exercises.forEach(r=>{
    if(r.routine) return;   // Kurzprogramm: keine Gewichte, keine Steigerung
    const ev = evaluate(r);
    r.progressed = ev.up;
    r.reason = ev.reason;
    const ex = findExercise(r.exId);
    if(!ex || ev.reason==="skipped") return;
    const from = ex.weight;
    // Arbeitsgewicht dieser Einheit ist die Basis (falls während des Trainings angepasst)
    const to = ev.up ? nextWeight(r) : r.weight;
    if(to!==from){
      ex.weight = to;
      r.planFrom = from; r.planTo = to;
    }
    changes.push({ name:r.name, from:r.weight, to, up:ev.up, reason:ev.reason, bodyweight:r.bodyweight, equip:isDumbbell(r) ? "kh" : "" });
  });
  a.finishedAt = Date.now();
  tdb.sessions.push(a);
  tdb.active = null;
  saveTraining();
  return { session:a, changes };
}

// Einheit löschen; Plan-Gewicht zurücksetzen, wenn diese Einheit es zuletzt gesetzt hat.
export function deleteSession(id){
  const s = tdb.sessions.find(x=>x.id===id);
  if(!s) return;
  const isLatestFor = exId => {
    const later = sortedSessions().filter(o=>o.id!==id && o.exercises.some(e=>e.exId===exId && e.sets.some(x=>x.reps!=null)));
    const last = later.at(-1);
    return !last || last.date<s.date || (last.date===s.date && (last.finishedAt||0)<(s.finishedAt||0));
  };
  s.exercises.forEach(r=>{
    if(r.planTo==null) return;
    const ex = findExercise(r.exId);
    if(ex && ex.weight===r.planTo && isLatestFor(r.exId)) ex.weight = r.planFrom;
  });
  tdb.sessions = tdb.sessions.filter(x=>x.id!==id);
  syncHooks.deleted("session", id);
  saveTraining();
}

// ---------- Kennzahlen ----------
// Geschätztes 1RM (Epley) – bei Körpergewichtsübungen inkl. Körpergewicht.
export function e1rm(weight, reps){ return reps>0 ? weight*(1+reps/30) : weight; }
export function bestSet(r, bodyKg){
  let best = null;
  if(r.routine || !Array.isArray(r.sets) || noWeight(r)) return null;
  r.sets.forEach(s=>{
    if(s.reps==null || s.reps<=0) return;
    const load = r.bodyweight ? (bodyKg||0)+r.weight : r.weight;
    const v = e1rm(load, s.reps);
    if(!best || v>best.v) best = { v, reps:s.reps };
  });
  return best;
}
export const normName = n => (n||"").trim().toLowerCase();
// Verlauf nach Übungsname: gleiche Übung an verschiedenen Tagen (z. B. Kniebeugen Mo/Fr) zusammen.
export function historyByName(name){
  const key = normName(name);
  const out = [];
  sortedSessions().forEach(s=>s.exercises.forEach(r=>{
    if(!r.routine && normName(r.name)===key && (r.sets||[]).some(y=>y.reps!=null)) out.push({ s, r });
  }));
  return out;
}
export function exerciseNames(){
  const seen = new Map();
  // Nur Kraftübungen: Kurzprogramme haben keine Gewichte und gehören nicht ins Fortschritt-Chart
  tdb.plan.days.filter(d=>!d.routine).forEach(d=>d.exercises.forEach(e=>{ if(e.name.trim() && !seen.has(normName(e.name))) seen.set(normName(e.name), e.name.trim()); }));
  tdb.sessions.filter(s=>!s.routine).forEach(s=>s.exercises.forEach(e=>{ if(e.name && !e.routine && !seen.has(normName(e.name))) seen.set(normName(e.name), e.name.trim()); }));
  return [...seen.values()];
}

// ---------- Export / Import ----------
export function exportTraining(){ return { plans:tdb.plans, planId:tdb.planId, sessions:tdb.sessions, patches:tdb.patches, dbSteps:tdb.dbSteps }; }
const ownPatches = planId => PLAN_PATCHES.filter(pa=>pa.planId===planId).map(pa=>pa.id);
// Plan einsetzen und seinen Ergänzungs-Stand übernehmen; fehlende zieht applyPatches() danach nach.
function putPlan(p, done){
  const i = tdb.plans.findIndex(x=>x.id===p.id), own = ownPatches(p.id);
  if(i>=0) tdb.plans[i] = p; else tdb.plans.push(p);
  tdb.patches = tdb.patches.filter(id=>!own.includes(id)).concat(own.filter(id=>done.includes(id)));
}
export function importTraining(t){
  if(!t || typeof t!=="object") return 0;
  const done = Array.isArray(t.patches) ? t.patches : [];   // ältere Sicherungen kennen keine Ergänzungen
  readPlans(t).filter(p=>p.days.length).forEach(p=>putPlan(p, done));
  applyPatches();
  tdb.dbSteps = cleanSteps(t.dbSteps) || tdb.dbSteps;
  snapPlanWeights();
  if(tdb.plans.some(p=>p.id===t.planId)) tdb.planId = t.planId;
  let n = 0;
  if(Array.isArray(t.sessions)){
    const map = {};
    tdb.sessions.forEach(s=>map[s.id]=s);
    t.sessions.forEach(s=>{ if(s && s.id && Array.isArray(s.exercises)){ map[s.id]=s; n++; } });
    tdb.sessions = Object.values(map);
  }
  saveTraining();
  return n;
}

// ---------- Abgleich zwischen Geräten ----------
// Laufende Einheit, Pausentimer und Ton bleiben auf dem Gerät.
export function trainingRecords(){
  return [
    ...tdb.plans.map(p=>({ kind:"plan", id:p.id, data:{ ...p, patches:tdb.patches.filter(id=>ownPatches(p.id).includes(id)) } })),
    ...tdb.sessions.map(s=>({ kind:"session", id:s.id, data:s })),
    { kind:"setting", id:"training", data:{ planId:tdb.planId, dbSteps:tdb.dbSteps } },
  ];
}
const validSession = s => !!s && typeof s.id==="string" && typeof s.date==="string" && Array.isArray(s.exercises);
// Datensätze vom Server einsetzen. Gibt die Datensätze zurück, die nicht lesbar waren.
export function applyTraining(rows){
  const bad = [];
  rows.forEach(r=>{
    if(r.kind==="session"){
      if(!r.deleted && !validSession(r.data)){ bad.push(r); return; }
      tdb.sessions = tdb.sessions.filter(s=>s.id!==r.id);
      if(!r.deleted) tdb.sessions.push(r.data);
    }else if(r.kind==="plan"){
      if(r.deleted || !validPlan(r.data)){ bad.push(r); return; }
      const { patches, ...plan } = r.data;
      putPlan(plan, Array.isArray(patches) ? patches : []);
    }else if(r.kind==="setting" && !r.deleted){
      tdb.dbSteps = cleanSteps(r.data.dbSteps) || tdb.dbSteps;
      if(typeof r.data.planId==="string") tdb.planId = r.data.planId;
    }
  });
  applyPatches();
  snapPlanWeights();
  saveTraining();
  return bad;
}

// Erster Abgleich: Jedes Gerät hat dieselben Pläne mit eigenen, zufälligen Übungs-IDs angelegt.
// Je Plan gilt die Fassung des Geräts, auf dem zuletzt danach trainiert wurde (dort stimmen die
// Gewichte). Einheiten des anderen Geräts werden über Tag und Übungsname umgehängt.
export function mergeTraining(rows){
  const remote = rows.filter(r=>r.kind==="plan" && validPlan(r.data)).map(r=>r.data);
  const remoteSessions = rows.filter(r=>r.kind==="session" && validSession(r.data)).map(r=>r.data);
  const planOf = (s, plans) => s.planId || plans.find(p=>p.days.some(d=>d.id===s.dayId))?.id || STANDARD_ID;
  const latest = (sessions, plans, id) => Math.max(0, ...sessions.filter(s=>planOf(s, plans)===id).map(s=>s.finishedAt||Date.parse(s.date)||0));
  const localPlans = tdb.plans, localSessions = tdb.sessions;
  const keep = [];
  remote.forEach(rp=>{
    const lp = localPlans.find(p=>p.id===rp.id);
    if(!lp) return;
    const localWins = latest(localSessions, localPlans, rp.id) > latest(remoteSessions, remote, rp.id);
    if(localWins) keep.push(rp.id);
    const remap = planMapper(localWins ? rp : lp, localWins ? lp : rp);
    if(localWins) remoteSessions.filter(s=>planOf(s, remote)===rp.id).forEach(remap);
    else [...localSessions, tdb.active].filter(s=>s && planOf(s, localPlans)===rp.id).forEach(remap);
  });
  const known = new Set(remoteSessions.map(s=>s.id));
  tdb.sessions = [...remoteSessions, ...localSessions.filter(s=>!known.has(s.id))];
  applyTraining(rows.filter(r=>r.kind==="setting" || (r.kind==="plan" && !keep.includes(r.id))));
}
function planMapper(from, to){
  const days = {}, exs = {};
  const all = to.days.flatMap(d=>d.exercises);
  from.days.forEach(d=>{
    const target = to.days.find(x=>normName(x.name)===normName(d.name));
    if(target) days[d.id] = target.id;
    d.exercises.forEach(e=>{
      const same = x=>normName(x.name)===normName(e.name);
      const hit = target?.exercises.find(same) || all.find(same);
      if(hit) exs[e.id] = hit.id;
    });
  });
  return s=>{
    s.dayId = days[s.dayId] || s.dayId;
    s.exercises.forEach(r=>{ r.exId = exs[r.exId] || r.exId; });
  };
}

seedPlans();
