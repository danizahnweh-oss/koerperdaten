// Mitgelieferte Trainingspläne.
// Übung: [Name, Gewicht, Sätze, Wdh. von, Wdh. bis, Steigerung, { restSec, note, equip, perArm }]
// Gewicht 0 = Startgewicht noch offen.
// equip:"kh" = Kurzhantel: Gewicht pro Hantel, Steigerung über die Kurzhantel-Stufen statt um
// einen festen Betrag (der Wert "Steigerung" bleibt dann ungenutzt). perArm = einarmig, Wdh. je Arm.
export const STANDARD_ID = "standard";
export const STANDARD_DAYS = [
  ["Montag – Kraft A", [
    ["Kniebeugen", 77.5, 3, 5, 5, 2.5],
    ["Bankdrücken", 50, 3, 5, 5, 2.5],
    ["Langhantelrudern", 47.5, 3, 8, 8, 2.5],
  ]],
  ["Mittwoch – Oberkörper", [
    ["Schrägbankdrücken", 45, 2, 8, 8, 2.5],
    ["Langhantelrudern", 42.5, 2, 8, 8, 2.5],
    ["Schulterdrücken", 25, 2, 8, 8, 2.5],
    ["Curls", 20, 2, 10, 12, 2.5],
    ["Seitheben", 7, 2, 10, 10, 1],
  ]],
  ["Freitag – Kraft B", [
    ["Kniebeugen", 75, 3, 5, 5, 2.5],
    ["Schulterdrücken", 27.5, 3, 5, 5, 2.5],
    ["Kreuzheben", 85, 1, 5, 5, 2.5],
  ]],
];

// Kurzhantel-Stufen (kg pro Hantel), in den Einstellungen änderbar.
export const DEFAULT_DB_STEPS = [2.5, 3.5, 4.5, 5.5, 6.5, 8, 9, 10, 11.5, 13.5, 16, 18, 20.5, 22.5, 24];

const ENG = { restSec:120, note:"Startgewicht vorsichtig geschätzt: so wählen, dass 8 saubere Wdh. mit 2–3 in Reserve gehen. Sicherheitsablagen im Rack einstellen." };
const ENGES_BANKDRUECKEN = ["Enges Bankdrücken", 35, 3, 8, 10, 2.5, ENG];
const SITZEND = "Im Sitzen mit Lehne ausführen.";
const RUDERN = { restSec:120, note:"Bauchlage auf der Schrägbank (30–45°), Brust bleibt am Polster, Füße nur locker abstellen. Gewicht pro Hantel." };
const UEBERKOPF = { restSec:90, note:"Sitzend mit Lehne, eine Kurzhantel mit beiden Händen hinter den Kopf. Bei Ellbogenschmerz Gewicht reduzieren." };
const REVERSE = { restSec:60, note:"Bauchlage auf der Schrägbank, leichte Hanteln, Arme seitlich bis Schulterhöhe." };

// Kurzprogramm-Tag: [Name, Übungen, { routine:true }]
// Übung im Kurzprogramm: [Name, Vorgabe als Text, Notiz, Haltezeit in Sek. (optional, für den Countdown)]
// Ohne Gewicht, ohne Steigerung, nicht im Fortschritt-Chart.
const ROUTINE_DI = ["Dienstag – Rumpf & Schultern", [
  ["Hollow Hold", "3 × 20–30 s", "Rückenlage, Beine gestreckt, unterer Rücken am Boden.", 30],
  ["Curl-up", "3 × 8", "Rückenlage, ein Knie gebeugt (das beschwerdefreie), das andere Bein lang. Hände unter den unteren Rücken. Kopf und Schultern nur wenig anheben, 5 s halten."],
  ["Rückenstrecker in Bauchlage", "3 × 10–12", "Oben 2 s halten."],
  ["Y-T-W auf der Schrägbank", "2 × 8 je Form", "Bauchlage, ohne Gewicht."],
  ["Passives Hängen (optional)", "3 × 20–30 s", "Nur ohne Sprung, Füße kontrolliert absetzen.", 30],
], { routine:true }];
const ROUTINE_DO = ["Donnerstag – Rumpf & Beweglichkeit", [
  ["Dead Bug mit gestreckten Beinen", "3 × 6–8 je Seite", ""],
  ["Einseitiges Kurzhantel-Halten", "3 × 20–30 s je Seite", "Sitzend, Oberkörper bleibt aufrecht. Start etwa 13,5 kg.", 30],
  ["Offenes Buch in Seitenlage", "2 × 8 je Seite", "Beine bequem ablegen."],
  ["Wandengel im Sitzen", "2 × 10", "Rücken an der Wand, Beine lang."],
  ["Brustdehnung am Rack", "2 × 30 s je Seite", "", 30],
], { routine:true }];

// Stand des Patches "2026-12-oberkoerper-v2" (schon ausgeliefert, nicht mehr ändern).
const V2 = {
  RUDERN_A:    ["Kurzhantelrudern", 0, 3, 8, 10, 1, RUDERN],
  RUDERN_B:    ["Kurzhantelrudern", 0, 3, 10, 12, 1, RUDERN],
  UEBERKOPF_A: ["Überkopf-Trizepsstrecken", 0, 3, 10, 12, 1, UEBERKOPF],
  UEBERKOPF_C: ["Überkopf-Trizepsstrecken", 0, 2, 12, 15, 1, UEBERKOPF],
  REVERSE:     ["Reverse Flys", 0, 2, 12, 15, 1, REVERSE],
};

// Aktueller Stand: Kurzhantelübungen mit Startgewicht pro Hantel
const KH = { equip:"kh" };
const KH_UEBERKOPF = { ...KH, restSec:90, perArm:true, note:"Sitzend mit Lehne, einarmig. Die Hantel nur am Griff fassen, nicht an den Scheiben. Bei Ellbogenschmerz Gewicht reduzieren." };
const KH_CURL = { ...KH, restSec:90, note:"Sitzend mit Lehne, Ellbogen am Körper. Startgewicht vorsichtig geschätzt." };
const RUDERN_MO = ["Kurzhantelrudern", 13.5, 3, 8, 12, 1, { ...RUDERN, ...KH }];
const RUDERN_MI = ["Kurzhantelrudern", 11.5, 3, 10, 15, 1, { ...RUDERN, ...KH }];
const RUDERN_FR = RUDERN_MI;
const REVERSE_FLYS = ["Reverse Flys", 2.5, 2, 12, 15, 1, { ...REVERSE, ...KH }];
const UEBERKOPF_MO = ["Überkopf-Trizepsstrecken", 5.5, 3, 10, 12, 1, KH_UEBERKOPF];
const UEBERKOPF_FR = ["Überkopf-Trizepsstrecken", 4.5, 2, 12, 15, 1, KH_UEBERKOPF];
const CURLS_MO = ["Kurzhantelcurls", 9, 3, 8, 10, 1, KH_CURL];
const CURLS_MI = ["Kurzhantelcurls", 8, 3, 10, 12, 1, KH_CURL];
const CURLS_FR = ["Kurzhantelcurls", 6.5, 2, 12, 15, 1, KH_CURL];
const SEITHEBEN_FR = ["Seitheben", 4.5, 2, 12, 15, 1, { ...KH, restSec:60, note:"Sitzend, bis knapp Schulterhöhe, kein Schwung." }];

export const ALT_PLANS = [{
  id:"oberkoerper", name:"Oberkörper-Fokus",
  days:[
    ["Montag – Oberkörper A", [
      ["Bankdrücken", 52.5, 3, 5, 5, 2.5, { restSec:180 }],
      RUDERN_MO,
      ["Schulterdrücken", 25, 3, 8, 8, 2.5, { restSec:120, note:SITZEND }],
      CURLS_MO,
      UEBERKOPF_MO,
    ]],
    ROUTINE_DI,
    ["Mittwoch – Oberkörper B", [
      ["Schrägbankdrücken", 50, 3, 8, 8, 2.5, { restSec:150 }],
      RUDERN_MI,
      ENGES_BANKDRUECKEN,
      REVERSE_FLYS,
      CURLS_MI,
    ]],
    ROUTINE_DO,
    ["Freitag – Oberkörper C", [
      ["Bankdrücken", 47.5, 3, 8, 8, 2.5, { restSec:150 }],
      RUDERN_FR,
      ["Schulterdrücken", 22.5, 3, 10, 10, 2.5, { restSec:120, note:SITZEND }],
      SEITHEBEN_FR,
      CURLS_FR,
      UEBERKOPF_FR,
    ]],
  ],
}];

// Nachträgliche Ergänzungen: Die mitgelieferten Pläne werden nur einmal angelegt und liegen
// danach im Browser-Speicher. Änderungen kommen deshalb über einmalige Patches in den schon
// gespeicherten Plan. Jeder Patch läuft genau einmal (seine id wird gespeichert); wer danach
// etwas löscht oder ändert, bekommt es nicht zurück. Gewichte bleibender Übungen bleiben unberührt.
//
// Tage werden über den Anfang ihres Namens gefunden ("Montag"), ersatzweise über dayIndex
// (Position im ursprünglichen Plan). Schritte (ops), in dieser Reihenfolge:
//   insert  { day, after:[Übungsnamen], exercise }   einfügen hinter der ersten gefundenen Übung, sonst ans Ende
//   remove  { day, name }                             Übung entfernen
//   replace { day, name, exercise }                   an derselben Stelle ersetzen (neue Übung, neuer Verlauf)
//   set     { day, name, fields, weightIfOpen, appendNote }
//             einzelne Felder setzen (z. B. note). Gewicht nur über weightIfOpen, und nur, wenn es noch 0 ist.
//             appendNote hängt einen Satz an die vorhandene Notiz an.
//   addDay  { afterDay, dayDef }                      Tag hinter einem anderen einfügen
// Mit routine:true sucht ein Schritt unter den Kurzprogramm-Tagen statt unter den Krafttagen.
export const PLAN_PATCHES = [
  { id:"2026-12-enges-bankdruecken", planId:"oberkoerper", ops:[
    { op:"insert", day:"Mittwoch", dayIndex:1, after:["Schrägbankdrücken"], exercise:ENGES_BANKDRUECKEN },
  ]},
  { id:"2026-12-oberkoerper-v2", planId:"oberkoerper", ops:[
    { op:"insert",  day:"Montag",   dayIndex:0, after:["Bankdrücken"], exercise:V2.RUDERN_A },
    { op:"set",     day:"Montag",   dayIndex:0, name:"Schulterdrücken", fields:{ note:SITZEND } },
    { op:"replace", day:"Montag",   dayIndex:0, name:"Trizepsstrecken", exercise:V2.UEBERKOPF_A },
    { op:"insert",  day:"Mittwoch", dayIndex:1, after:["Schrägbankdrücken"], exercise:V2.RUDERN_B },
    { op:"insert",  day:"Mittwoch", dayIndex:1, after:["Enges Bankdrücken", "Kurzhantelrudern"], exercise:V2.REVERSE },
    { op:"remove",  day:"Mittwoch", dayIndex:1, name:"Trizepsstrecken" },
    { op:"insert",  day:"Freitag",  dayIndex:2, after:["Bankdrücken"], exercise:V2.RUDERN_B },
    { op:"set",     day:"Freitag",  dayIndex:2, name:"Schulterdrücken", fields:{ note:SITZEND } },
    { op:"replace", day:"Freitag",  dayIndex:2, name:"Trizepsstrecken", exercise:V2.UEBERKOPF_C },
    { op:"addDay",  afterDay:"Montag",   dayDef:ROUTINE_DI },
    { op:"addDay",  afterDay:"Mittwoch", dayDef:ROUTINE_DO },
  ]},
  { id:"2026-12-kurzhanteln", planId:"oberkoerper", ops:[
    { op:"set",     day:"Montag",   dayIndex:0, name:"Kurzhantelrudern", fields:{ equip:"kh", sets:3, repMin:8, repMax:12 }, weightIfOpen:13.5 },
    { op:"replace", day:"Montag",   dayIndex:0, name:"Bizepscurls", exercise:CURLS_MO },
    { op:"set",     day:"Montag",   dayIndex:0, name:"Überkopf-Trizepsstrecken", fields:{ equip:"kh", perArm:true, note:KH_UEBERKOPF.note }, weightIfOpen:5.5 },
    { op:"set",     day:"Mittwoch", dayIndex:2, name:"Kurzhantelrudern", fields:{ equip:"kh", sets:3, repMin:10, repMax:15 }, weightIfOpen:11.5 },
    { op:"set",     day:"Mittwoch", dayIndex:2, name:"Reverse Flys", fields:{ equip:"kh" }, weightIfOpen:2.5 },
    { op:"replace", day:"Mittwoch", dayIndex:2, name:"Bizepscurls", exercise:CURLS_MI },
    { op:"set",     day:"Freitag",  dayIndex:4, name:"Kurzhantelrudern", fields:{ equip:"kh", sets:3, repMin:10, repMax:15 }, weightIfOpen:11.5 },
    { op:"insert",  day:"Freitag",  dayIndex:4, after:["Schulterdrücken"], exercise:SEITHEBEN_FR },
    { op:"replace", day:"Freitag",  dayIndex:4, name:"Bizepscurls", exercise:CURLS_FR },
    { op:"set",     day:"Freitag",  dayIndex:4, name:"Überkopf-Trizepsstrecken", fields:{ equip:"kh", perArm:true, note:KH_UEBERKOPF.note }, weightIfOpen:4.5 },
    { op:"set",     day:"Dienstag",   routine:true, name:"Y-T-W auf der Schrägbank", fields:{ note:"Bauchlage, ohne Gewicht." } },
    { op:"set",     day:"Donnerstag", routine:true, name:"Einseitiges Kurzhantel-Halten", appendNote:"Start etwa 13,5 kg." },
  ]},
];

// Hinweise je Plan. Bewusst ohne Befund oder Diagnose: der Quelltext wird veröffentlicht.
export const PLAN_INFO = {
  oberkoerper: {
    short: "Übergangsplan ohne Beinübungen. Ersetzt keine ärztliche Freigabe.",
    clean: "<b>Sauber</b> heißt in diesem Plan: gute Technik, noch 2–3 Wdh. in Reserve und keine Knieschmerzen. Sonst auf <b>Sauber</b> tippen, dann wird nicht gesteigert.",
    sections: [
      ["Grundregeln", [
        "Keine Kniebeugen, Ausfallschritte, Sprünge oder schweren Beinübungen.",
        "Nichts erzwingen, wobei das Knie schmerzt oder deutlich stabilisieren muss. Das gilt auch für Aufnehmen und Ablegen der Hantel: abbrechen oder Hilfe holen.",
        "Nicht bis zum Muskelversagen, 2–3 Wiederholungen in Reserve lassen.",
        "Bei mehr Schmerz, Schwellung, Blockierungsgefühl oder Verschlechterung nach dem Training: pausieren und ärztlich rückfragen.",
        "Das Knie nicht mit langen Gehstrecken oder zusätzlichem Cardio „testen“.",
        "Übungen, die sonst im Stehen laufen, im Sitzen ausführen, wenn das Knie entlastet werden soll (Schulterdrücken, Kurzhantelcurls, Seitheben, Überkopf-Trizepsstrecken).",
      ]],
      ["Aufwärmen", [
        "5 Minuten lockere Bewegung, sofern das Knie beschwerdefrei bleibt.",
        "Vor dem Bankdrücken: 20 kg × 10, 30 kg × 5, 40 kg × 3, dann die Arbeitssätze.",
        "Vor Schulterdrücken und weiteren Grundübungen 1–2 leichte Sätze. Nicht bis zur Ermüdung.",
      ]],
      ["Gewicht anpassen", [
        "Startgewichte zuerst kontrolliert testen.",
        "Bei Technikverlust oder unerwartet hoher Anstrengung 2,5–5 kg reduzieren, bei Kurzhanteln eine Stufe.",
        "Keine Steigerung erzwingen, nur um frühere Werte wieder zu erreichen.",
      ]],
      ["Rücken", [
        "Statt Langhantelrudern: Kurzhantelrudern in Bauchlage auf der Schrägbank, an allen drei Krafttagen. Die Brust liegt auf, so bleiben Knie und unterer Rücken entlastet.",
        "Mittwochs zusätzlich Reverse Flys für die hintere Schulter. Damit bekommt der Plan mehr Zugarbeit als Gegengewicht zum Drücken.",
      ]],
      ["Kurzhanteln", [
        "Das Gewicht gilt immer pro Hantel.",
        "Die Knöpfe − und + sowie die Steigerung springen auf die nächste Stufe deiner Hanteln. Die Stufen stehen in den Einstellungen und lassen sich dort anpassen.",
        "Auf der höchsten Stufe gibt es keine Steigerung mehr, dann mit mehr Wiederholungen weitermachen.",
        "Hantel nur am Griff fassen, nicht an den Scheiben.",
        "Vor jedem Anheben prüfen, dass die Scheiben auf beiden Seiten eingerastet sind.",
      ]],
      ["Kurzprogramme (Di und Do)", [
        "Rumpf, Schultern und Beweglichkeit, ohne Gewichte und ohne Steigerung.",
        "Übung nach der Vorgabe ausführen und abhaken. Bei Halteübungen startet der Knopf die Haltezeit als Countdown.",
        "Die Einheit zählt im Verlauf und für die Woche, aber nicht im Fortschritt-Chart.",
      ]],
      ["Ärztlich klären", [
        "Welche Übungen und Bewegungsumfänge sind ausdrücklich freigegeben?",
        "Ist Fahrradfahren erlaubt?",
      ]],
    ],
  },
};
