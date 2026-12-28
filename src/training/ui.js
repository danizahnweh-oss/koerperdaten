import {
  tdb, tbus, emitTraining, saveTraining, uid, roundW, isDumbbell, nextStep, prevStep, snapStep, nextWeight,
  newExercise, newDay, newRoutineExercise, newRoutineDay, findDay, suggestedDayId, sortedSessions, lastResultFor, stallCount,
  startSession, cancelSession, finishSession, deleteSession, evaluate,
  bestSet, historyByName, exerciseNames, normName, restFor, selectPlan, noWeight,
} from "./store.js";
import { PLAN_INFO } from "./plans.js";
import { startRest, stopRest } from "./rest.js";
import { demoFor } from "./demos.js";
import { demoHTML, bindDemo } from "./demo.js";
import { latestOf } from "../metrics.js";
import { fmtNum, fmtDate, todayISO } from "../util.js";
import { drawLineChart } from "../ui/chart.js";
import { toast } from "../ui/toast.js";

const $ = id => document.getElementById(id);
const esc = s => String(s??"").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const kg = w => fmtNum(w)+" kg";
const scheme = ex => `${ex.sets} × ${ex.repMin===ex.repMax ? ex.repMin : ex.repMin+"–"+ex.repMax}`;
const bodyKg = () => latestOf("weight")?.v ?? null;
const fmtRest = s => Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
const loadLabel = r => r.bodyweight ? (r.weight ? `KG + ${kg(r.weight)}` : "Körpergewicht") : noWeight(r) ? "Gewicht offen" : kg(r.weight)+(isDumbbell(r) ? " pro Hantel" : "");

let pickedDay = null;       // im Start-Panel gewählter Tag
let progressName = null;    // im Fortschritt-Chart gewählte Übung
const openDays = new Set(); // aufgeklappte Tage im Plan-Editor

// ======================= Heute / laufende Einheit =======================
function planSwitch(){
  if(tdb.plans.length<2) return "";
  return `<div class="plan-switch" role="group" aria-label="Trainingsplan wählen">
    ${tdb.plans.map(p=>`<button type="button" class="plan-opt${p===tdb.plan?" active":""}" aria-pressed="${p===tdb.plan}" data-plan="${esc(p.id)}">${esc(p.name)}</button>`).join("")}
  </div>`;
}
function bindPlanSwitch(box){
  box.querySelectorAll("[data-plan]").forEach(b=>b.onclick=()=>{
    if(b.dataset.plan===tdb.plan.id) return;
    selectPlan(b.dataset.plan);
    pickedDay = null;
    emitTraining();
    $("tToday").querySelector(".plan-opt.active")?.focus({ preventScroll:true });
  });
}
function planInfo(planId){
  const info = PLAN_INFO[planId];
  if(!info) return "";
  return `<details class="plan-info">
    <summary><span><b>Regeln und Aufwärmen</b><span class="pi-short">${info.short}</span></span></summary>
    <div class="pi-body">${info.sections.map(([h, items])=>`<h3>${h}</h3><ul>${items.map(i=>`<li>${i}</li>`).join("")}</ul>`).join("")}</div>
  </details>`;
}

function renderToday(){
  const box = $("tToday");
  if(tdb.active){ renderSession(box); return; }

  const days = tdb.plan.days;
  if(!days.length){
    box.innerHTML = `<div class="panel-head"><h2>Training</h2></div>
      ${planSwitch()}
      <div class="empty-state">Noch kein Trainingsplan. Leg unten im Plan einen Trainingstag an.</div>`;
    bindPlanSwitch(box);
    return;
  }
  const sug = suggestedDayId();
  if(!pickedDay || !findDay(pickedDay)) pickedDay = sug;
  const last = sortedSessions().at(-1);
  const weekCount = sessionsThisWeek();

  box.innerHTML = `
    <div class="panel-head">
      <h2>Training starten</h2>
      <span class="sub">${weekCount} ${weekCount===1?"Einheit":"Einheiten"} diese Woche${last?` · zuletzt ${fmtDate(last.date)}`:""}</span>
    </div>
    ${planSwitch()}
    ${planInfo(tdb.plan.id)}
    <div class="day-pick" role="radiogroup" aria-label="Trainingstag">
      ${days.map(d=>`
        <button type="button" class="day-card${d.id===pickedDay?" active":""}" role="radio" aria-checked="${d.id===pickedDay}" data-day="${d.id}">
          <span class="dc-name">${esc(d.name)}</span>
          <span class="dc-meta">${d.routine?`<span class="dc-kind">Kurzprogramm</span> · `:""}${d.exercises.length} Übungen${d.id===sug?` <span class="dc-next">als Nächstes</span>`:""}</span>
          <span class="dc-list">${d.exercises.map(e=>esc(e.name)).join(" · ")||"–"}</span>
        </button>`).join("")}
    </div>
    <div class="start-row">
      <div class="field"><label for="tDate">Datum</label><input type="date" id="tDate" value="${todayISO()}"></div>
      <button type="button" class="btn primary big" id="tStart">Training starten</button>
    </div>`;

  bindPlanSwitch(box);
  box.querySelectorAll(".day-card").forEach(b=>b.onclick=()=>{ pickedDay=b.dataset.day; renderToday(); });
  $("tStart").onclick = ()=>{
    const day = findDay(pickedDay);
    if(!day || !day.exercises.length){ toast("Dieser Tag hat noch keine Übungen"); return; }
    startSession(pickedDay, $("tDate").value || todayISO());
    renderToday();
    window.scrollTo({ top: $("tToday").offsetTop - 12 });
  };
}

function sessionsThisWeek(){
  const now = new Date(); const dow = (now.getDay()+6)%7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate()-dow);
  const iso = new Date(monday - monday.getTimezoneOffset()*60000).toISOString().slice(0,10);
  return tdb.sessions.filter(s=>s.date>=iso).length;
}

function renderSession(box){
  const a = tdb.active;
  box.innerHTML = `
    <div class="panel-head">
      <h2>${esc(a.dayName)}</h2>
      <span class="sub">${fmtDate(a.date)} · läuft</span>
    </div>
    <p class="session-help">${a.routine
      ? "Kurzprogramm: ohne Gewichte und ohne Steigerung. Jede Übung nach der Vorgabe ausführen und auf <b>Erledigt</b> tippen."
      : `Pro Satz <b>+</b> tippen trägt das Ziel ein, dann mit − / + anpassen. Satz nicht sauber? Auf <b>Sauber</b> tippen. Nach jedem Satz startet der Pausentimer.${PLAN_INFO[a.planId] ? `<br>${PLAN_INFO[a.planId].clean}` : ""}`}</p>
    ${planInfo(a.planId)}
    <div class="ex-list" id="exList"></div>
    <div class="form-actions">
      <button type="button" class="btn ghost" id="tCancel">Abbrechen</button>
      <button type="button" class="btn primary big" id="tFinish">Training abschließen</button>
    </div>`;
  const list = $("exList");
  a.exercises.forEach((r, i)=>list.appendChild(r.routine ? routineCard(r) : exerciseCard(r, i)));

  $("tCancel").onclick = ()=>{
    if(!confirm("Laufendes Training verwerfen? Eingetragene Sätze gehen verloren.")) return;
    cancelSession(); stopRest(); renderToday();
  };
  $("tFinish").onclick = ()=>{
    if(a.routine){
      if(a.exercises.some(r=>!r.done) && !confirm("Nicht alle Übungen abgehakt. Trotzdem abschließen?")) return;
    }else{
      const open = a.exercises.some(r=>r.sets.some(s=>s.reps==null));
      if(open && !confirm("Nicht alle Sätze eingetragen. Trotzdem abschließen? Übungen mit fehlenden Sätzen werden nicht gesteigert.")) return;
    }
    const res = finishSession();
    stopRest();
    pickedDay = null;   // nächster Tag der Rotation wird vorgeschlagen
    showSummary(res);
    emitTraining();
  };
}

// Kurzprogramm-Übung: Vorgabe, Notiz, optional Haltezeit als Countdown, Erledigt-Schalter.
function routineCard(r){
  const card = document.createElement("article");
  card.className = "ex-card rt-card";
  const demo = demoFor(r.name);
  card.innerHTML = `
    <div class="ex-head">
      <h3>${esc(r.name)}</h3>
      <span class="ex-scheme">${esc(r.target)}</span>
    </div>
    ${r.note ? `<div class="ex-note">${esc(r.note)}</div>` : ""}
    ${demo ? demoHTML(demo) : ""}
    <div class="rt-actions">
      ${r.hold>0 ? `<button type="button" class="btn rt-hold">Haltezeit ${fmtRest(r.hold)} starten</button>` : ""}
      <button type="button" class="rt-done"></button>
    </div>`;
  if(demo) bindDemo(card.querySelector(".ex-demo"), demo);
  const btn = card.querySelector(".rt-done");
  const sync = ()=>{
    btn.setAttribute("aria-pressed", r.done);
    btn.textContent = r.done ? "✓ Erledigt" : "Erledigt";
    card.classList.toggle("ok", r.done);
  };
  btn.onclick = ()=>{ r.done = !r.done; sync(); saveTraining(); };
  const hold = card.querySelector(".rt-hold");
  if(hold) hold.onclick = ()=>startRest(r.hold, r.name, "hold");
  sync();
  return card;
}

function exerciseCard(r, idx){
  const card = document.createElement("article");
  card.className = "ex-card";
  const last = lastResultFor(r.exId);
  const stall = stallCount(r.exId);
  const bw = bodyKg();
  const demo = demoFor(r.name);
  card.innerHTML = `
    <div class="ex-head">
      <h3>${esc(r.name)}</h3>
      <span class="ex-scheme">${scheme({sets:r.sets.length, repMin:r.repMin, repMax:r.repMax})}${r.perArm?" je Arm":""}${restFor(r)>0?` · ${fmtRest(restFor(r))} Pause`:""}</span>
    </div>
    <div class="ex-load">
      <button type="button" class="step" data-w="-1" aria-label="Gewicht verringern">−</button>
      <span class="ex-weight" aria-live="polite"></span>
      <button type="button" class="step" data-w="1" aria-label="Gewicht erhöhen">+</button>
    </div>
    <div class="ex-last">${last
      ? `Letztes Mal (${fmtDate(last.date)}): ${loadLabel(last)} × ${last.sets.map(s=>s.reps??"–").join(" · ")}`
      : "Erstes Mal mit dieser Übung"}${r.bodyweight && bw ? ` · Körpergewicht ${kg(bw)}` : ""}</div>
    ${r.note ? `<div class="ex-note">${esc(r.note)}</div>` : ""}
    ${demo ? demoHTML(demo) : ""}
    ${stall>=3 && !(isDumbbell(r) && nextStep(r.weight)==null) ? `<div class="ex-hint">Seit ${stall} Einheiten keine Steigerung. Tipp: Gewicht um ca. 10 % senken und neu aufbauen.</div>` : ""}
    <div class="sets"></div>
    <div class="ex-verdict" aria-live="polite"></div>`;

  if(demo) bindDemo(card.querySelector(".ex-demo"), demo);
  const setsBox = card.querySelector(".sets");
  r.sets.forEach((s, si)=>{
    const row = document.createElement("div");
    row.className = "set-row";
    row.innerHTML = `
      <span class="set-no">${si+1}</span>
      <button type="button" class="step" data-r="-1" aria-label="Satz ${si+1}: Wiederholung weniger">−</button>
      <input type="number" inputmode="numeric" min="0" max="99" class="reps" aria-label="Satz ${si+1}: Wiederholungen" placeholder="${s.target}">
      <button type="button" class="step" data-r="1" aria-label="Satz ${si+1}: Wiederholung mehr">+</button>
      <button type="button" class="clean-btn" aria-pressed="true"></button>`;
    const inp = row.querySelector(".reps");
    const cleanBtn = row.querySelector(".clean-btn");
    const sync = ()=>{
      inp.value = s.reps ?? "";
      row.classList.toggle("done", s.reps!=null);
      row.classList.toggle("top", s.reps!=null && s.reps>=r.repMax);
      cleanBtn.setAttribute("aria-pressed", s.clean);
      cleanBtn.classList.toggle("bad", !s.clean);
      cleanBtn.innerHTML = s.clean ? "✓ Sauber" : "✗ Unsauber";
    };
    // Pause einmal pro Satz starten, sobald er eingetragen ist (nicht nach dem allerletzten Satz)
    const rest = ()=>{
      if(s.reps==null || s.rested) return;
      s.rested = true;
      if(tdb.active.exercises.every(x=>x.sets.every(y=>y.reps!=null))){ stopRest(); return; }
      startRest(restFor(r), r.name);
    };
    row.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{
      const d = +b.dataset.r;
      if(s.reps==null) s.reps = d>0 ? s.target : Math.max(0, s.target-1);
      else s.reps = Math.max(0, Math.min(99, s.reps+d));
      sync(); update(); rest();
    });
    inp.addEventListener("change", rest);   // getippte Zahl: erst nach Abschluss der Eingabe
    inp.addEventListener("input", ()=>{
      const v = parseInt(inp.value, 10);
      s.reps = isNaN(v) ? null : Math.max(0, Math.min(99, v));
      row.classList.toggle("done", s.reps!=null);
      row.classList.toggle("top", s.reps!=null && s.reps>=r.repMax);
      update();
    });
    cleanBtn.onclick = ()=>{ s.clean = !s.clean; sync(); update(); };
    sync();
    setsBox.appendChild(row);
  });

  card.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{
    const dir = +b.dataset.w;
    if(isDumbbell(r)) r.weight = (dir>0 ? nextStep(r.weight) : prevStep(r.weight)) ?? r.weight;   // Stufe, an den Enden bleibt sie stehen
    else r.weight = Math.max(0, roundW(r.weight + (r.increment>0 ? r.increment : 1)*dir));
    update();
  });

  function update(){
    card.querySelector(".ex-weight").textContent = loadLabel(r);
    const ev = evaluate(r);
    const v = card.querySelector(".ex-verdict");
    const msg = {
      top:        `Alle Sätze sauber am Ziel → nächstes Mal <b>${loadLabel({ ...r, weight:nextWeight(r) })}</b>`,
      max:        `Höchste Kurzhantel-Stufe erreicht. Weiter mit <b>mehr Wiederholungen</b>: im Plan „Wdh. bis“ erhöhen`,
      noweight:   `Gewicht noch offen. Stell oben ein, womit du trainiert hast`,
      unclean:    `Wdh. geschafft, aber nicht alle sauber → Gewicht bleibt`,
      reps:       r.repMin===r.repMax
                    ? `Noch nicht alle Sätze mit ${r.repMax} Wdh. → Gewicht bleibt`
                    : `Für die Steigerung alle Sätze auf ${r.repMax} Wdh. bringen`,
      incomplete: `Noch ${r.sets.filter(s=>s.reps==null).length} Satz/Sätze offen`,
      skipped:    `Noch kein Satz eingetragen`,
    }[ev.reason];
    v.innerHTML = msg;
    v.className = "ex-verdict " + (ev.up ? "up" : ev.reason==="skipped"||ev.reason==="incomplete" ? "" : "hold");
    card.classList.toggle("ok", ev.up);
    saveTraining();
  }
  update();
  return card;
}

function showSummary(res){
  if(!res) return;
  const ups = res.changes.filter(c=>c.up);
  const bg = $("tSummary");
  if(res.session.routine){
    const n = res.session.exercises.filter(r=>r.done).length;
    bg.querySelector(".modal").innerHTML = `
      <h3>Kurzprogramm gespeichert</h3>
      <p>${esc(res.session.dayName)} · ${fmtDate(res.session.date)} · ${n} von ${res.session.exercises.length} erledigt</p>
      <ul class="sum-list">
        ${res.session.exercises.map(r=>`<li class="${r.done?"up":""}"><span>${esc(r.name)}</span><span>${r.done?"✓":"–"}</span></li>`).join("")}
      </ul>
      <div class="modal-actions"><button type="button" class="btn primary" id="tSumOk">Weiter</button></div>`;
    bg.classList.add("open");
    $("tSumOk").focus();
    $("tSumOk").onclick = ()=>bg.classList.remove("open");
    return;
  }
  bg.querySelector(".modal").innerHTML = `
    <h3>${ups.length ? `Stark. ${ups.length}× Steigerung` : "Training gespeichert"}</h3>
    <p>${esc(res.session.dayName)} · ${fmtDate(res.session.date)}</p>
    <ul class="sum-list">
      ${res.changes.map(c=>`
        <li class="${c.up?"up":""}">
          <span>${esc(c.name)}</span>
          <span>${c.up
            ? `${kg(c.from)} → <b>${kg(c.to)}${c.equip==="kh"?" pro Hantel":""}</b> ▲`
            : `${c.reason==="noweight" ? "Gewicht offen" : "bleibt "+kg(c.to)+(c.equip==="kh"?" pro Hantel":"")} <small>${{unclean:"nicht sauber",reps:"Wdh. fehlen",incomplete:"Sätze offen",max:"höchste Stufe, mehr Wiederholungen"}[c.reason]||""}</small>`}</span>
        </li>`).join("") || "<li>Keine Sätze eingetragen.</li>"}
    </ul>
    <div class="modal-actions"><button type="button" class="btn primary" id="tSumOk">Weiter</button></div>`;
  bg.classList.add("open");
  $("tSumOk").focus();
  $("tSumOk").onclick = ()=>bg.classList.remove("open");
}

// ======================= Fortschritt =======================
function renderProgress(){
  const names = exerciseNames();
  const tabs = $("tProgTabs");
  if(!progressName || !names.some(n=>normName(n)===normName(progressName))) progressName = names[0]||null;
  tabs.innerHTML = names.map(n=>{
    const has = historyByName(n).length>0;
    return `<button type="button" class="tab${normName(n)===normName(progressName)?" active":""}" data-n="${esc(n)}" style="opacity:${has?1:.45}">${esc(n)}</button>`;
  }).join("");
  tabs.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{ progressName=b.dataset.n; renderProgress(); });
  drawProgressChart();
}

function drawProgressChart(){
  const svg = $("tChart"), empty = $("tChartEmpty"), info = $("tProgInfo");
  const bw = bodyKg();
  const hist = progressName ? historyByName(progressName) : [];
  const data = hist.map(({s,r})=>{
    const b = bestSet(r, bw);
    return b ? { date:s.date, v:b.v, r, reps:b.reps, day:s.dayName } : null;
  }).filter(Boolean);

  if(!data.length){
    svg.innerHTML = "";
    empty.style.display = "grid";
    empty.textContent = progressName ? `Noch keine Einheit mit „${progressName}".` : "Noch keine Übungen.";
    info.innerHTML = "";
    return;
  }
  empty.style.display = "none";
  drawLineChart(svg, $("tTooltip"), data, p=>
    `<b>≈ ${fmtNum(p.v)} kg 1RM</b><div class="tt-date">${loadLabel(p.r)} × ${p.reps} · ${fmtDate(p.date)}</div>`);

  const first = data[0].v, cur = data.at(-1).v, diff = cur-first;
  const current = [];
  tdb.plan.days.filter(d=>!d.routine).forEach(d=>d.exercises.forEach(e=>{
    if(normName(e.name)===normName(progressName)) current.push(`${esc(d.name.split(/\s+[–-]\s+/)[0])}: <b>${e.bodyweight?"KG + "+kg(e.weight):loadLabel(e)}</b>`);
  }));
  const rel = bw && !data.at(-1).r.bodyweight ? ` · <b>${fmtNum(cur/bw)} ×</b> Körpergewicht` : "";
  info.innerHTML = `
    <span>Geschätztes Maximum: <b>${fmtNum(cur)} kg</b>${data.length>1?` <span class="delta ${diff>=0?"neg":"pos"}">${diff>=0?"↑ +":"↓ "}${fmtNum(diff)} kg</span>`:""}${rel}</span>
    ${current.length?`<span>Nächstes Arbeitsgewicht: ${current.join(" · ")}</span>`:""}`;
}

// ======================= Plan-Editor =======================
function renderPlan(){
  const box = $("tPlan");
  $("tPlanName").textContent = tdb.plans.length>1 ? "Trainingsplan: "+tdb.plan.name : "Trainingsplan";
  box.innerHTML = "";
  tdb.plan.days.forEach((d, di)=>{
    const det = document.createElement("details");
    det.className = "plan-day";
    det.open = openDays.has(d.id);
    det.addEventListener("toggle", ()=>{ det.open ? openDays.add(d.id) : openDays.delete(d.id); });
    det.innerHTML = `
      <summary><span class="pd-name">${esc(d.name)}${d.routine?` <span class="dc-kind">Kurzprogramm</span>`:""}</span><span class="pd-meta">${d.exercises.map(e=>esc(e.name)).join(" · ")||"keine Übungen"}</span></summary>
      <div class="pd-body">
        <div class="pd-top">
          <div class="field grow"><label>Name des Tages</label><input type="text" class="pd-title" value="${esc(d.name)}"></div>
          <button type="button" class="icon-btn" data-act="dup" aria-label="Tag nach oben" ${di===0?"disabled":""}>↑</button>
          <button type="button" class="icon-btn" data-act="ddown" aria-label="Tag nach unten" ${di===tdb.plan.days.length-1?"disabled":""}>↓</button>
          <button type="button" class="icon-btn danger" data-act="ddel" aria-label="Tag löschen">✕</button>
        </div>
        <div class="pe-list"></div>
        <button type="button" class="btn ghost" data-act="addex">+ Übung</button>
      </div>`;
    det.querySelector(".pd-title").addEventListener("change", e=>{
      d.name = e.target.value.trim() || "Tag"; commit();
    });
    det.querySelector('[data-act="dup"]').onclick = ()=>{ move(tdb.plan.days, di, -1); commit(); };
    det.querySelector('[data-act="ddown"]').onclick = ()=>{ move(tdb.plan.days, di, 1); commit(); };
    det.querySelector('[data-act="ddel"]').onclick = ()=>{
      if(!confirm(`Tag „${d.name}" mit allen Übungen aus dem Plan löschen? Vergangene Einheiten bleiben erhalten.`)) return;
      tdb.plan.days.splice(di,1); commit();
    };
    det.querySelector('[data-act="addex"]').onclick = ()=>{ d.exercises.push(d.routine ? newRoutineExercise() : newExercise()); openDays.add(d.id); commit(true); };

    const list = det.querySelector(".pe-list");
    d.exercises.forEach((ex, ei)=>list.appendChild(d.routine ? routineEditor(d, ex, ei) : exerciseEditor(d, ex, ei)));
    box.appendChild(det);
  });

  const add = document.createElement("button");
  add.type = "button"; add.className = "btn ghost"; add.textContent = "+ Trainingstag";
  add.onclick = ()=>{ const d = newDay("Tag "+(tdb.plan.days.length+1)); tdb.plan.days.push(d); openDays.add(d.id); commit(); };
  const addR = document.createElement("button");
  addR.type = "button"; addR.className = "btn ghost"; addR.textContent = "+ Kurzprogramm-Tag";
  addR.onclick = ()=>{ const d = newRoutineDay("Kurzprogramm "+(tdb.plan.days.length+1)); tdb.plan.days.push(d); openDays.add(d.id); commit(); };
  const row = document.createElement("div");
  row.className = "pd-add";
  row.append(add, addR);
  box.appendChild(row);
}

function exerciseEditor(day, ex, ei){
  const el = document.createElement("div");
  el.className = "pe-row";
  const dumbbell = ex.equip==="kh";
  const n = (k, label, step, min=0) => `
    <div class="field"><label>${label}</label><input type="number" inputmode="decimal" step="${step}" min="${min}" data-k="${k}" value="${ex[k]}"></div>`;
  el.innerHTML = `
    <div class="pe-top">
      <div class="field grow"><label>Übung</label><input type="text" data-k="name" value="${esc(ex.name)}" placeholder="z. B. Kniebeugen"></div>
      <button type="button" class="icon-btn" data-act="up" aria-label="Übung nach oben" ${ei===0?"disabled":""}>↑</button>
      <button type="button" class="icon-btn" data-act="down" aria-label="Übung nach unten" ${ei===day.exercises.length-1?"disabled":""}>↓</button>
      <button type="button" class="icon-btn danger" data-act="del" aria-label="Übung löschen">✕</button>
    </div>
    <div class="pe-grid">
      ${n("sets","Sätze",1,1)}
      ${n("repMin","Wdh. von",1,1)}
      ${n("repMax","Wdh. bis",1,1)}
      ${dumbbell
        ? `<div class="field"><label>kg pro Hantel</label><select data-k="weight">
            <option value="0">offen</option>${tdb.dbSteps.map(s=>`<option value="${s}" ${s===ex.weight?"selected":""}>${fmtNum(s)}</option>`).join("")}</select></div>`
        : n("weight", ex.bodyweight?"Zusatz (kg)":"Gewicht (kg)",0.25)+n("increment","Steigerung (kg)",0.25)}
      <div class="field"><label>Pause (Sek.)</label><input type="number" inputmode="numeric" step="15" min="0" data-k="restSec" value="${restFor(ex)}"></div>
      <div class="field pe-equip"><label>Gerät</label><select data-k="equip"><option value="">Langhantel / anderes</option><option value="kh" ${dumbbell?"selected":""}>Kurzhantel</option></select></div>
    </div>
    ${dumbbell ? `<label class="check"><input type="checkbox" data-k="perArm" ${ex.perArm?"checked":""}> Einarmig (Wiederholungen je Arm)</label>`
      : `<label class="check"><input type="checkbox" data-k="bodyweight" ${ex.bodyweight?"checked":""}> Körpergewichtsübung (Gewicht = Zusatzlast, nutzt dein Körpergewicht)</label>`}`;

  el.querySelectorAll("[data-k]").forEach(inp=>inp.addEventListener("change", ()=>{
    const k = inp.dataset.k;
    if(k==="name") ex.name = inp.value.trim();
    else if(k==="bodyweight" || k==="perArm") ex[k] = inp.checked;
    else if(k==="equip"){
      ex.equip = inp.value;
      if(ex.equip==="kh"){ ex.bodyweight = false; ex.weight = snapStep(ex.weight); }
      else{ ex.perArm = false; if(!(ex.increment>0)) ex.increment = 2.5; }
    }
    else{
      let v = parseFloat(String(inp.value).replace(",","."));
      if(isNaN(v) || v<0) v = 0;
      if(k==="sets"||k==="repMin"||k==="repMax") v = Math.max(1, Math.round(v));
      if(k==="weight"||k==="increment") v = dumbbell ? snapStep(v) : roundW(v);
      if(k==="restSec") v = Math.min(900, Math.round(v));
      ex[k] = v;
      if(k==="repMin" && ex.repMax<v) ex.repMax = v;
      if(k==="repMax" && ex.repMin>v) ex.repMin = v;
    }
    commit(k==="bodyweight"||k==="equip"||k==="repMin"||k==="repMax");
  }));
  el.querySelector('[data-act="up"]').onclick = ()=>{ move(day.exercises, ei, -1); commit(true); };
  el.querySelector('[data-act="down"]').onclick = ()=>{ move(day.exercises, ei, 1); commit(true); };
  el.querySelector('[data-act="del"]').onclick = ()=>{
    if(!confirm(`„${ex.name||"Übung"}" aus dem Plan löschen?`)) return;
    day.exercises.splice(ei,1); commit(true);
  };
  return el;
}

// Kurzprogramm-Übung im Plan-Editor: Name, Vorgabe (Text), Haltezeit für den Countdown, Notiz.
function routineEditor(day, ex, ei){
  const el = document.createElement("div");
  el.className = "pe-row";
  el.innerHTML = `
    <div class="pe-top">
      <div class="field grow"><label>Übung</label><input type="text" data-k="name" value="${esc(ex.name)}" placeholder="z. B. Dead Bug"></div>
      <button type="button" class="icon-btn" data-act="up" aria-label="Übung nach oben" ${ei===0?"disabled":""}>↑</button>
      <button type="button" class="icon-btn" data-act="down" aria-label="Übung nach unten" ${ei===day.exercises.length-1?"disabled":""}>↓</button>
      <button type="button" class="icon-btn danger" data-act="del" aria-label="Übung löschen">✕</button>
    </div>
    <div class="pe-grid rt-grid">
      <div class="field"><label>Vorgabe</label><input type="text" data-k="target" value="${esc(ex.target)}" placeholder="z. B. 3 × 10"></div>
      <div class="field"><label>Haltezeit (Sek.)</label><input type="number" inputmode="numeric" step="5" min="0" data-k="hold" value="${ex.hold||0}"></div>
    </div>
    <div class="field"><label>Notiz</label><input type="text" data-k="note" value="${esc(ex.note)}" placeholder="Ausführungshinweis"></div>`;
  el.querySelectorAll("[data-k]").forEach(inp=>inp.addEventListener("change", ()=>{
    const k = inp.dataset.k;
    if(k==="hold"){
      let v = parseInt(inp.value, 10);
      ex.hold = isNaN(v) || v<0 ? 0 : Math.min(600, v);
    }else ex[k] = inp.value.trim();
    commit(false);
  }));
  el.querySelector('[data-act="up"]').onclick = ()=>{ move(day.exercises, ei, -1); commit(true); };
  el.querySelector('[data-act="down"]').onclick = ()=>{ move(day.exercises, ei, 1); commit(true); };
  el.querySelector('[data-act="del"]').onclick = ()=>{
    if(!confirm(`„${ex.name||"Übung"}" aus dem Plan löschen?`)) return;
    day.exercises.splice(ei,1); commit(true);
  };
  return el;
}

function move(arr, i, d){
  const j = i+d;
  if(j<0 || j>=arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
}
// rerenderPlan=false: Eingabefelder behalten Fokus (nur Name/Werte geändert)
function commit(rerenderPlan=true){
  saveTraining();
  if(rerenderPlan) renderPlan();
  else document.querySelectorAll(".plan-day").forEach((det,i)=>{
    const d = tdb.plan.days[i]; if(!d) return;
    det.querySelector(".pd-name").innerHTML = esc(d.name)+(d.routine?` <span class="dc-kind">Kurzprogramm</span>`:"");
    det.querySelector(".pd-meta").textContent = d.exercises.map(e=>e.name).join(" · ")||"keine Übungen";
  });
  if(!tdb.active) renderToday();
  renderProgress();
}

// ======================= Verlauf =======================
function renderHistory(){
  const box = $("tHistory");
  const s = sortedSessions().reverse();
  $("tHistCount").textContent = s.length ? s.length+" Einheiten" : "";
  if(!s.length){ box.innerHTML = `<div class="empty-state">Noch keine abgeschlossene Einheit.</div>`; return; }
  box.innerHTML = s.map(x=>`
    <div class="hist-item">
      <div class="hist-head">
        <div><b>${esc(x.dayName)}</b><span class="sub"> · ${fmtDate(x.date)}${x.routine?" · Kurzprogramm":""}</span></div>
        <button type="button" class="icon-btn danger" data-del="${x.id}" aria-label="Einheit vom ${fmtDate(x.date)} löschen">✕</button>
      </div>
      <ul class="hist-ex">
        ${x.routine
          ? x.exercises.map(r=>`<li><span>${esc(r.name)}</span><span class="mono">${r.done?"✓":"–"}</span></li>`).join("")
          : x.exercises.filter(r=>(r.sets||[]).some(y=>y.reps!=null)).map(r=>`
          <li><span>${esc(r.name)}${r.progressed?' <span class="up-tag">▲</span>':""}</span>
          <span class="mono">${loadLabel(r)} × ${r.sets.map(y=>y.reps==null?"–":y.reps+(y.clean?"":"*")).join(" · ")}</span></li>`).join("")}
      </ul>
    </div>`).join("") + `<p class="foot-note">▲ = danach gesteigert · * = Satz nicht sauber</p>`;
  box.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{
    if(!confirm("Diese Einheit löschen? Eine dadurch ausgelöste Steigerung wird zurückgenommen.")) return;
    deleteSession(b.dataset.del);
    emitTraining();
    toast("Einheit gelöscht");
  });
}

// ======================= Init =======================
export function renderTraining(){
  renderToday();
  renderProgress();
  renderPlan();
  renderHistory();
}
export function redrawTrainingChart(){ drawProgressChart(); }

export function initTraining(){
  tbus.addEventListener("change", renderTraining);
  const bg = $("tSummary");
  bg.addEventListener("click", e=>{ if(e.target===bg) bg.classList.remove("open"); });
  renderTraining();
}
