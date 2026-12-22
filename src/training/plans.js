// Mitgelieferte Trainingspläne.
// Übung: [Name, Gewicht, Sätze, Wdh. von, Wdh. bis, Steigerung, { restSec, note }]
// Gewicht 0 = Startgewicht noch offen.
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

const CURL = { restSec:90, note:"Gewicht nur übernehmen, wenn es mit deinem Equipment und sauberer Technik geht. Die leere Langhantel wiegt schon 20 kg." };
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
  ["Y-T-W auf der Schrägbank", "2 × 8 je Form", "Bauchlage, ohne oder mit sehr leichtem Gewicht."],
  ["Passives Hängen (optional)", "3 × 20–30 s", "Nur ohne Sprung, Füße kontrolliert absetzen.", 30],
], { routine:true }];
const ROUTINE_DO = ["Donnerstag – Rumpf & Beweglichkeit", [
  ["Dead Bug mit gestreckten Beinen", "3 × 6–8 je Seite", ""],
  ["Einseitiges Kurzhantel-Halten", "3 × 20–30 s je Seite", "Sitzend, Oberkörper bleibt aufrecht.", 30],
  ["Offenes Buch in Seitenlage", "2 × 8 je Seite", "Beine bequem ablegen."],
  ["Wandengel im Sitzen", "2 × 10", "Rücken an der Wand, Beine lang."],
  ["Brustdehnung am Rack", "2 × 30 s je Seite", "", 30],
], { routine:true }];

const KH_RUDERN_A = ["Kurzhantelrudern", 0, 3, 8, 10, 1, RUDERN];
const KH_RUDERN_B = ["Kurzhantelrudern", 0, 3, 10, 12, 1, RUDERN];
const UEBERKOPF_A = ["Überkopf-Trizepsstrecken", 0, 3, 10, 12, 1, UEBERKOPF];
const UEBERKOPF_C = ["Überkopf-Trizepsstrecken", 0, 2, 12, 15, 1, UEBERKOPF];
const REVERSE_FLYS = ["Reverse Flys", 0, 2, 12, 15, 1, REVERSE];

export const ALT_PLANS = [{
  id:"oberkoerper", name:"Oberkörper-Fokus",
  days:[
    ["Montag – Oberkörper A", [
      ["Bankdrücken", 52.5, 3, 5, 5, 2.5, { restSec:180 }],
      KH_RUDERN_A,
      ["Schulterdrücken", 25, 3, 8, 8, 2.5, { restSec:120, note:SITZEND }],
      ["Bizepscurls", 20, 3, 10, 10, 2.5, CURL],
      UEBERKOPF_A,
    ]],
    ROUTINE_DI,
    ["Mittwoch – Oberkörper B", [
      ["Schrägbankdrücken", 50, 3, 8, 8, 2.5, { restSec:150 }],
      KH_RUDERN_B,
      ENGES_BANKDRUECKEN,
      REVERSE_FLYS,
      ["Bizepscurls", 17.5, 3, 10, 12, 2.5, CURL],
    ]],
    ROUTINE_DO,
    ["Freitag – Oberkörper C", [
      ["Bankdrücken", 47.5, 3, 8, 8, 2.5, { restSec:150 }],
      KH_RUDERN_B,
      ["Schulterdrücken", 22.5, 3, 10, 10, 2.5, { restSec:120, note:SITZEND }],
      ["Bizepscurls", 17.5, 2, 12, 12, 2.5, CURL],
      UEBERKOPF_C,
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
//   set     { day, name, fields }                     einzelne Felder setzen (z. B. note), Gewicht bleibt
//   addDay  { afterDay, dayDef }                      Tag hinter einem anderen einfügen
export const PLAN_PATCHES = [
  { id:"2026-12-enges-bankdruecken", planId:"oberkoerper", ops:[
    { op:"insert", day:"Mittwoch", dayIndex:1, after:["Schrägbankdrücken"], exercise:ENGES_BANKDRUECKEN },
  ]},
  { id:"2026-12-oberkoerper-v2", planId:"oberkoerper", ops:[
    { op:"insert",  day:"Montag",   dayIndex:0, after:["Bankdrücken"], exercise:KH_RUDERN_A },
    { op:"set",     day:"Montag",   dayIndex:0, name:"Schulterdrücken", fields:{ note:SITZEND } },
    { op:"replace", day:"Montag",   dayIndex:0, name:"Trizepsstrecken", exercise:UEBERKOPF_A },
    { op:"insert",  day:"Mittwoch", dayIndex:1, after:["Schrägbankdrücken"], exercise:KH_RUDERN_B },
    { op:"insert",  day:"Mittwoch", dayIndex:1, after:["Enges Bankdrücken", "Kurzhantelrudern"], exercise:REVERSE_FLYS },
    { op:"remove",  day:"Mittwoch", dayIndex:1, name:"Trizepsstrecken" },
    { op:"insert",  day:"Freitag",  dayIndex:2, after:["Bankdrücken"], exercise:KH_RUDERN_B },
    { op:"set",     day:"Freitag",  dayIndex:2, name:"Schulterdrücken", fields:{ note:SITZEND } },
    { op:"replace", day:"Freitag",  dayIndex:2, name:"Trizepsstrecken", exercise:UEBERKOPF_C },
    { op:"addDay",  afterDay:"Montag",   dayDef:ROUTINE_DI },
    { op:"addDay",  afterDay:"Mittwoch", dayDef:ROUTINE_DO },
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
        "Übungen, die sonst im Stehen laufen, im Sitzen ausführen, wenn das Knie entlastet werden soll (Schulterdrücken, Überkopf-Trizepsstrecken).",
      ]],
      ["Aufwärmen", [
        "5 Minuten lockere Bewegung, sofern das Knie beschwerdefrei bleibt.",
        "Vor dem Bankdrücken: 20 kg × 10, 30 kg × 5, 40 kg × 3, dann die Arbeitssätze.",
        "Vor Schulterdrücken und weiteren Grundübungen 1–2 leichte Sätze. Nicht bis zur Ermüdung.",
      ]],
      ["Gewicht anpassen", [
        "Startgewichte zuerst kontrolliert testen.",
        "Bei Technikverlust oder unerwartet hoher Anstrengung 2,5–5 kg reduzieren.",
        "Keine Steigerung erzwingen, nur um frühere Werte wieder zu erreichen.",
      ]],
      ["Rücken", [
        "Statt Langhantelrudern: Kurzhantelrudern in Bauchlage auf der Schrägbank, an allen drei Krafttagen. Die Brust liegt auf, so bleiben Knie und unterer Rücken entlastet.",
        "Mittwochs zusätzlich Reverse Flys für die hintere Schulter. Damit bekommt der Plan mehr Zugarbeit als Gegengewicht zum Drücken.",
        "Kurzhantelgewichte gelten pro Hantel. Startgewicht offen lassen, bis es feststeht.",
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
