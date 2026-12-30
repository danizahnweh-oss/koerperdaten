// Übersetzt zwischen den Speicher-Modulen der App und den Datensätzen des Abgleichs.
import { db, saveEntries, saveSettings } from "../store.js";
import { trainingRecords, applyTraining, mergeTraining } from "../training/store.js";
import { keyOf } from "./core.js";

const isTraining = r => r.kind==="plan" || r.kind==="session" || (r.kind==="setting" && r.id==="training");
const validEntry = e => !!e && /^\d{4}-\d{2}-\d{2}$/.test(e.date);
const empty = v => v===null || v===undefined || v==="";
// Werte aus a, Lücken aus b
const fill = (a, b) => ({ ...b, ...Object.fromEntries(Object.entries(a).filter(([k, v])=>!empty(v) || !(k in b))) });

export const local = {
  records(){
    return [
      ...db.entries.map(e=>({ kind:"entry", id:e.date, data:e })),
      { kind:"setting", id:"profile", data:db.settings },
      ...trainingRecords(),
    ];
  },

  apply(rows){
    const bad = [];
    rows.filter(r=>!isTraining(r)).forEach(r=>{
      if(r.kind==="entry"){
        if(!r.deleted && !validEntry(r.data)){ bad.push(r); return; }
        db.entries = db.entries.filter(e=>e.date!==r.id);
        if(!r.deleted) db.entries.push(r.data);
      }else if(r.kind==="setting" && r.id==="profile" && !r.deleted) Object.assign(db.settings, r.data);
      else bad.push(r);
    });
    saveEntries(); saveSettings();
    const tr = rows.filter(isTraining);
    if(tr.length) bad.push(...applyTraining(tr));
    return bad.map(keyOf);
  },

  // Erster Abgleich auf diesem Gerät: zusammenführen, nichts verwerfen. Bei gleichem Datum gilt
  // der Wert vom Server, Lücken füllt das Gerät.
  mergeFirst(rows){
    rows.filter(r=>r.kind==="entry" && validEntry(r.data)).forEach(r=>{
      const own = db.entries.find(e=>e.date===r.id);
      db.entries = db.entries.filter(e=>e.date!==r.id).concat(own ? fill(r.data, own) : r.data);
    });
    const profile = rows.find(r=>r.kind==="setting" && r.id==="profile");
    if(profile) Object.assign(db.settings, fill(profile.data, db.settings));
    saveEntries(); saveSettings();
    mergeTraining(rows);
  },
};
