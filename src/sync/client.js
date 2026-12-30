// Anmeldung, Netz und Auslöser für den Abgleich.
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_KEY } from "./config.js";
import { createSync } from "./core.js";
import { local } from "./local.js";
import { syncHooks } from "./hooks.js";
import { emitChange, reloadStore } from "../store.js";
import { emitTraining, reloadTraining } from "../training/store.js";

const BACKUP = "koerperdaten.backup.v1";
const RETRY = 20_000, POLL = 60_000, NOTE_DELAY = 400, PUSH_DELAY = 1500;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth:{ storageKey:"koerperdaten.auth.v1", detectSessionInUrl:false },
});

export const status = { state:"off", email:"", at:null, message:"" };   // off | busy | ok | wait | error
let onStatus = ()=>{}, user = null, makeBackup = ()=>null;
let running = null, again = false, noteTimer, pushTimer, retryTimer;

const set = patch => { Object.assign(status, patch); onStatus(status); };
export const isSyncing = ()=>!!user;
export const backup = ()=>localStorage.getItem(BACKUP);

// Beim Tippen oder in offenen Dialogen nichts unter den Fingern neu zeichnen.
const busy = ()=>{
  const el = document.activeElement;
  return !!document.querySelector(".modal-bg.open:not(#syncModal)")
      || !!el && el.matches("input:not([type=checkbox]):not([type=radio]), textarea, select") && !el.closest("#syncModal");
};

const sync = createSync({
  local, storage:localStorage, busy,
  rpc: async args=>{
    const { data, error, status:code } = await supabase.rpc("body_sync", args).abortSignal(AbortSignal.timeout(20_000));
    if(error) throw Object.assign(new Error(error.message), { code });
    return data;
  },
});

export const pendingCount = ()=>{ sync.note(); return sync.pending(); };

export function syncNow(){
  if(!user) return Promise.resolve();
  if(running){ again = true; return running; }
  clearTimeout(pushTimer); clearTimeout(retryTimer);
  running = locked(async ()=>{
    set({ state:"busy" });
    try{
      if(!sync.state()?.merged) localStorage.setItem(BACKUP, JSON.stringify(makeBackup()));
      const { applied, blocked } = await sync.run();
      if(applied){ emitChange(); emitTraining(); }
      if(blocked) retryTimer = setTimeout(syncNow, RETRY);
      if(user) set({ state:"ok", at:Date.now(), message:"" });
    }catch(e){
      if(!user) return;
      const offline = !navigator.onLine || !e.code;                    // kein HTTP-Status: Server nicht erreicht
      if(!offline) console.warn("Abgleich fehlgeschlagen:", e.code, e.message);
      set(offline ? { state:"wait", message:"Keine Verbindung zum Server" } : { state:"error", message:"Der Server hat den Abgleich abgelehnt" });
      retryTimer = setTimeout(syncNow, POLL);
    }
  }).finally(()=>{
    running = null;
    if(again){ again = false; syncNow(); }
  });
  return running;
}
// Zwei offene Tabs sollen nicht gleichzeitig abgleichen.
const locked = fn => navigator.locks ? navigator.locks.request("koerperdaten-sync", fn) : fn();

export async function signIn(email, password){
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if(!error) return "";
  if(error.code==="invalid_credentials") return "E-Mail oder Passwort stimmt nicht.";
  if(error.status===429) return "Zu viele Versuche. Bitte kurz warten.";
  return "Anmeldung nicht möglich. Der Server ist gerade nicht erreichbar.";
}
export const signOut = ()=>supabase.auth.signOut({ scope:"local" });    // andere Geräte bleiben angemeldet

export function startSync({ onChange, backupPayload }){
  onStatus = onChange; makeBackup = backupPayload;

  syncHooks.deleted = sync.markDeleted;
  syncHooks.changed = ()=>{
    clearTimeout(noteTimer);
    noteTimer = setTimeout(sync.note, NOTE_DELAY);
    if(!user) return;
    if(running){ again = true; return; }
    clearTimeout(pushTimer);
    pushTimer = setTimeout(()=>{ sync.note(); if(sync.pending()) syncNow(); }, PUSH_DELAY);
  };

  // Rückruf muss synchron bleiben: supabase-js hält währenddessen seine Sperre.
  supabase.auth.onAuthStateChange((event, session)=>{
    const next = session?.user || null;
    if(next?.id===user?.id){ if(!next && event==="INITIAL_SESSION") set({ state:"off" }); return; }
    user = next;
    if(!user){ clearTimeout(retryTimer); set({ state:"off", email:"", message:"" }); return; }
    sync.bind(user.id);
    set({ email:user.email });
    setTimeout(syncNow, 0);
  });

  window.addEventListener("online", syncNow);
  window.addEventListener("offline", ()=>{ if(user) set({ state:"wait", message:"Keine Verbindung zum Server" }); });
  document.addEventListener("visibilitychange", ()=>{
    if(document.visibilityState==="visible") syncNow();
    else { sync.note(); if(user && sync.pending()) syncNow(); }
  });
  setInterval(()=>{ if(document.visibilityState==="visible") syncNow(); }, POLL);

  window.addEventListener("storage", e=>{
    if(!e.newValue) return;
    if(e.key==="koerperdaten.v1" || e.key==="koerperdaten.settings.v1"){ reloadStore(); emitChange(); }
    if(e.key==="koerperdaten.training.v1"){ reloadTraining(); emitTraining(); }
  });
}
