// Knopf und Dialog für den Abgleich.
import { startSync, syncNow, signIn, signOut, status, pendingCount, backup } from "../sync/client.js";
import { exportPayload, downloadJSON } from "./settings.js";
import { toast } from "./toast.js";

const $ = id=>document.getElementById(id);
const LABEL = { off:"Abgleich aus", busy:"Gleicht ab …", ok:"Abgeglichen", wait:"Wartet auf Netz", error:"Abgleich gestört" };

export function initSync(){
  const bg = $("syncModal");
  const close = ()=>{ bg.classList.remove("open"); $("sync-pass").value = ""; $("syncBtn").focus(); };

  $("syncBtn").onclick = ()=>{
    render(status);
    bg.classList.add("open");
    if(status.state==="off") $("sync-email").focus(); else $("syncNow").focus();
  };
  bg.addEventListener("click", e=>{ if(e.target===bg) close(); });
  bg.addEventListener("keydown", e=>{ if(e.key==="Escape") close(); });
  bg.querySelectorAll("[data-close]").forEach(b=>b.onclick = close);

  $("syncLogin").addEventListener("submit", async ev=>{
    ev.preventDefault();
    const btn = $("syncSubmit"), err = $("syncError");
    btn.disabled = true; err.hidden = true;
    const msg = await signIn($("sync-email").value.trim(), $("sync-pass").value);
    btn.disabled = false;
    $("sync-pass").value = "";
    if(msg){ err.textContent = msg; err.hidden = false; $("sync-pass").focus(); return; }
    close();
    toast("Angemeldet, Daten werden abgeglichen");
  });
  $("syncNow").onclick = ()=>syncNow();
  $("syncLogout").onclick = async ()=>{ await signOut(); close(); toast("Abgemeldet, Daten bleiben auf diesem Gerät"); };
  $("syncBackup").onclick = ()=>downloadJSON(JSON.parse(backup()), "koerperdaten-vor-abgleich.json");

  startSync({ onChange:render, backupPayload:exportPayload });
}

function render(s){
  const on = s.state!=="off";
  $("syncBtn").dataset.state = s.state;
  $("syncLabel").textContent = LABEL[s.state];
  $("syncLogin").hidden = on;
  $("syncInfo").hidden = !on;
  $("syncBackup").hidden = !backup();
  if(!on) return;
  const n = pendingCount();
  $("syncText").textContent = [
    "Angemeldet als "+s.email+".",
    s.message && s.message+".",
    s.at && "Zuletzt abgeglichen um "+new Date(s.at).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})+" Uhr.",
    n && (n===1 ? "1 Änderung wartet." : n+" Änderungen warten."),
  ].filter(Boolean).join(" ");
}
