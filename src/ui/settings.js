import { db, saveSettings, clearAll, importData, emitChange } from "../store.js";
import { todayISO } from "../util.js";
import { toast } from "./toast.js";
import { isSyncing } from "../sync/client.js";
import { exportTraining, importTraining, emitTraining, formatDbSteps, parseDbSteps, setDbSteps } from "../training/store.js";

export const exportPayload=()=>({app:"koerperdaten",version:2,exportedAt:new Date().toISOString(),settings:db.settings,entries:db.entries,training:exportTraining()});
export function downloadJSON(payload, name){
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download=name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function initSettings(){
  const sm=document.getElementById("settingsModal");

  document.getElementById("settingsBtn").onclick=()=>{
    document.getElementById("s-height").value=db.settings.height||"";
    document.getElementById("s-gender").value=db.settings.gender||"";
    document.getElementById("s-birth").value=db.settings.birthYear||"";
    document.getElementById("s-name").value=db.settings.name||"";
    document.getElementById("s-dbsteps").value=formatDbSteps();
    sm.classList.add("open");
  };
  document.getElementById("settingsCancel").onclick=()=>sm.classList.remove("open");
  sm.addEventListener("click", e=>{ if(e.target===sm) sm.classList.remove("open"); });

  document.getElementById("settingsSave").onclick=()=>{
    const steps=document.getElementById("s-dbsteps").value;
    if(steps!==formatDbSteps()){
      const list=parseDbSteps(steps);
      if(!list){ toast("Kurzhantel-Stufen bitte als Zahlen mit Komma getrennt eingeben"); document.getElementById("s-dbsteps").focus(); return; }
      setDbSteps(list);
      emitTraining();
    }
    const h=parseFloat(document.getElementById("s-height").value.replace(",","."));
    db.settings.height=isNaN(h)?null:h;
    db.settings.gender=document.getElementById("s-gender").value;
    const by=parseInt(document.getElementById("s-birth").value,10);
    db.settings.birthYear=(by>=1900 && by<=2026)?by:null;
    db.settings.name=document.getElementById("s-name").value.trim();
    saveSettings();
    sm.classList.remove("open");
    emitChange();
    toast("Einstellungen gespeichert");
  };

  document.getElementById("clearAllBtn").onclick=()=>{
    const everywhere=isSyncing();
    if(confirm(everywhere
      ? "Wirklich ALLE Messungen unwiderruflich löschen, auf ALLEN angemeldeten Geräten? Tipp: vorher exportieren. Nur auf diesem Gerät löschen: erst beim Abgleich abmelden."
      : "Wirklich ALLE Einträge unwiderruflich löschen? Tipp: vorher exportieren.")){
      clearAll(everywhere);
      sm.classList.remove("open");
      emitChange();
      toast("Alle Daten gelöscht");
    }
  };

  // Export / Import
  document.getElementById("exportBtn").onclick=()=>{
    downloadJSON(exportPayload(), "koerperdaten-"+todayISO()+".json");
    toast("Daten exportiert");
  };
  document.getElementById("importBtn").onclick=()=>document.getElementById("importFile").click();
  document.getElementById("importFile").onchange=ev=>{
    const file=ev.target.files[0];
    if(!file) return;
    const r=new FileReader();
    r.onload=()=>{
      try{
        const data=JSON.parse(r.result);
        const hasEntries=Array.isArray(data) || Array.isArray(data.entries);
        const n=hasEntries ? importData(data) : 0;
        const t=data && data.training ? importTraining(data.training) : 0;
        if(!hasEntries && !data.training) throw new Error("Format");
        emitChange(); emitTraining();
        toast(n+" Messungen"+(data.training?", "+t+" Trainingseinheiten":"")+" importiert");
      }catch(e){
        toast("Import fehlgeschlagen: ungültige Datei");
      }
      ev.target.value="";
    };
    r.readAsText(file);
  };
}
