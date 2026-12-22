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
const TRIZEPS = { restSec:90, note:"Startgewicht noch offen: leicht anfangen und hier einstellen." };
const ENG = { restSec:120, note:"Startgewicht vorsichtig geschätzt: so wählen, dass 8 saubere Wdh. mit 2–3 in Reserve gehen. Sicherheitsablagen im Rack einstellen." };
const ENGES_BANKDRUECKEN = ["Enges Bankdrücken", 35, 3, 8, 10, 2.5, ENG];

export const ALT_PLANS = [{
  id:"oberkoerper", name:"Oberkörper-Fokus",
  days:[
    ["Montag – Oberkörper A", [
      ["Bankdrücken", 52.5, 3, 5, 5, 2.5, { restSec:180 }],
      ["Schulterdrücken", 25, 3, 8, 8, 2.5, { restSec:120 }],
      ["Bizepscurls", 20, 3, 10, 10, 2.5, CURL],
      ["Trizepsstrecken", 0, 3, 12, 12, 2.5, TRIZEPS],
    ]],
    ["Mittwoch – Oberkörper B", [
      ["Schrägbankdrücken", 50, 3, 8, 8, 2.5, { restSec:150 }],
      ENGES_BANKDRUECKEN,
      ["Bizepscurls", 17.5, 3, 10, 12, 2.5, CURL],
      ["Trizepsstrecken", 0, 3, 12, 12, 2.5, TRIZEPS],
    ]],
    ["Freitag – Oberkörper C", [
      ["Bankdrücken", 47.5, 3, 8, 8, 2.5, { restSec:150 }],
      ["Schulterdrücken", 22.5, 3, 10, 10, 2.5, { restSec:120 }],
      ["Bizepscurls", 17.5, 2, 12, 12, 2.5, CURL],
      ["Trizepsstrecken", 0, 2, 12, 12, 2.5, TRIZEPS],
    ]],
  ],
}];

// Nachträgliche Ergänzungen: Die mitgelieferten Pläne werden nur einmal angelegt und liegen
// danach im Browser-Speicher. Eine neue Übung kommt deshalb über einen einmaligen Patch
// in den schon gespeicherten Plan (Gewichte und eigene Änderungen bleiben unberührt).
// dayIndex = Position des Tages im Plan, after = Übung, hinter der eingefügt wird.
export const PLAN_PATCHES = [
  { id:"2026-12-enges-bankdruecken", planId:"oberkoerper", dayIndex:1, after:"Schrägbankdrücken", exercise:ENGES_BANKDRUECKEN },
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
      ["Rücken fehlt noch", [
        "Langhantelrudern ist vorerst draußen, weil die Position Knie und unteren Rücken statisch belasten kann.",
        "Auf Dauer wäre das unausgewogen. Sobald die Kurzhanteln da sind: brustgestütztes Rudern und Reverse Flys ergänzen. Bis dahin kann ein Widerstandsband eine Zugübung ermöglichen.",
      ]],
      ["Ärztlich klären", [
        "Welche Übungen und Bewegungsumfänge sind ausdrücklich freigegeben?",
        "Ist Fahrradfahren erlaubt?",
      ]],
    ],
  },
};
