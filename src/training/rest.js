// Pausentimer: läuft über einen End-Zeitstempel (nicht über gezählte Ticks),
// bleibt also korrekt, wenn der Tab im Hintergrund war oder neu geladen wurde.
import { tdb, saveTraining } from "./store.js";

const $ = id => document.getElementById(id);
let timer = null, audio = null, beepNode = null, wakeLock = null;
let announced = false;      // Ende bereits gemeldet (Ton/Vibration nur einmal)

const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); };
const soundOn = () => tdb.restSound!==false;

// kind "hold": Haltezeit im Kurzprogramm (gleiche Leiste, andere Beschriftung)
export function startRest(sec, label, kind="rest"){
  if(!(sec>0)) return;
  tdb.rest = { endAt:Date.now()+sec*1000, total:sec, label:label||"", kind };
  announced = false;
  saveTraining();
  scheduleBeep();
  keepAwake(true);
  run();
}

export function stopRest(){
  if(!tdb.rest) { render(); return; }
  tdb.rest = null;
  saveTraining();
  cancelBeep();
  keepAwake(false);
  clearInterval(timer); timer = null;
  render();
}

function adjust(delta){
  const r = tdb.rest; if(!r) return;
  const left = (r.endAt-Date.now())/1000;
  const next = Math.max(5, left+delta);          // nicht unter 5 s, sonst wäre es "Überspringen"
  r.endAt = Date.now()+next*1000;
  r.total = Math.max(r.total, next);
  announced = false;
  saveTraining();
  scheduleBeep();
  render();
}

function run(){
  clearInterval(timer);
  timer = setInterval(render, 250);
  render();
}

function render(){
  const bar = $("restBar"), r = tdb.rest;
  document.body.classList.toggle("has-rest", !!r);
  if(!r){ bar.hidden = true; return; }
  bar.hidden = false;
  const left = (r.endAt-Date.now())/1000, over = left<=0;
  bar.classList.toggle("over", over);
  $("restTime").textContent = over ? "+"+fmt(-left) : fmt(left);
  const hold = r.kind==="hold";
  $("restLabel").textContent = over
    ? (hold ? "Zeit um"+(r.label?" · "+r.label:"") : "Pause vorbei – nächster Satz")
    : (hold ? "Halten" : "Pause")+(r.label?" · "+r.label:"");
  $("restFill").style.transform = `scaleX(${over ? 1 : Math.max(0, Math.min(1, 1-left/r.total))})`;
  $("restMinus").disabled = over;   // nach Ablauf gibt es nichts mehr zu kürzen
  if(over && !announced){
    announced = true;
    // Vibration nur, wenn das Ende gerade eben war (nicht beim Zurückkehren nach Minuten)
    if(left>-3 && navigator.vibrate) try{ navigator.vibrate([180,90,180]); }catch(e){ /* nicht unterstützt */ }
    keepAwake(false);
  }
  // Nach 5 Minuten Überziehen von selbst ausblenden
  if(left<-300) stopRest();
}

// ---------- Ton: vorab auf der Audio-Uhr geplant, läuft so auch bei gedrosselten Timern ----------
function ensureAudio(){
  try{
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    if(!audio) audio = new AC();
    if(audio.state==="suspended") audio.resume();
    return audio;
  }catch(e){ return null; }
}
function cancelBeep(){
  if(beepNode){ try{ beepNode.forEach(n=>n.stop()); }catch(e){ /* schon beendet */ } beepNode = null; }
}
function scheduleBeep(){
  cancelBeep();
  const r = tdb.rest;
  if(!r || !soundOn()) return;
  const ctx = ensureAudio(); if(!ctx) return;
  const at = ctx.currentTime + Math.max(0, (r.endAt-Date.now())/1000);
  beepNode = [0, 0.22, 0.44].map((off, i)=>{
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.value = i===2 ? 1175 : 880;
    g.gain.setValueAtTime(0.0001, at+off);
    g.gain.exponentialRampToValueAtTime(0.25, at+off+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at+off+0.18);
    o.connect(g).connect(ctx.destination);
    o.start(at+off); o.stop(at+off+0.2);
    return o;
  });
}

// ---------- Bildschirm während der Pause anlassen (wo der Browser es erlaubt) ----------
async function keepAwake(on){
  try{
    if(on){
      if(!wakeLock && navigator.wakeLock) wakeLock = await navigator.wakeLock.request("screen");
    }else if(wakeLock){ await wakeLock.release(); wakeLock = null; }
  }catch(e){ wakeLock = null; }
}

export function initRest(){
  $("restMinus").onclick = ()=>adjust(-15);
  $("restPlus").onclick = ()=>adjust(15);
  $("restSkip").onclick = stopRest;
  const snd = $("restSound");
  const syncSnd = ()=>{
    snd.setAttribute("aria-pressed", soundOn());
    snd.textContent = soundOn() ? "Ton an" : "Ton aus";
  };
  snd.onclick = ()=>{ tdb.restSound = !soundOn(); saveTraining(); syncSnd(); scheduleBeep(); };
  syncSnd();
  document.addEventListener("visibilitychange", ()=>{
    if(document.visibilityState!=="visible" || !tdb.rest) return;
    render();
    if(tdb.rest && tdb.rest.endAt>Date.now()) keepAwake(true);   // Wake-Lock geht beim Verlassen verloren
  });
  // Nach Neuladen weiterlaufen lassen (ohne Ton: braucht eine Nutzergeste)
  if(tdb.rest){
    if(tdb.active) run(); else { tdb.rest = null; saveTraining(); render(); }
  }else render();
}
