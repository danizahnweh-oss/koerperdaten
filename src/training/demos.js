// Ausführungs-Demos je Übung: Posen für die gezeichnete Figur (siehe demo.js),
// Technikpunkte, Griffbreite und ein Suchbegriff für Video-Anleitungen.
// Zuordnung über den Übungsnamen, damit auch selbst angelegte Übungen eine Demo bekommen.
const FLOOR = 170;
const floor = ["line", 10, FLOOR, 230, FLOOR, 2];
// Flachbank: Polster und zwei Füße
const flatBench = (x1, x2, top) => [
  ["pad", x1, top+4, x2, top+4, 8],
  ["line", x1+14, top+8, x1+14, FLOOR, 3], ["line", x2-14, top+8, x2-14, FLOOR, 3],
];
// Schrägbank: Sitz, Lehne (30°) und Füße
const inclineBench = [
  ["pad", 150, 140, 188, 140, 8],
  ["pad", 146, 137, 82, 100, 8],
  ["line", 110, 122, 110, FLOOR, 3], ["line", 176, 144, 176, FLOOR, 3],
];

// Liegend auf der Flachbank (Kopf links): gemeinsame Körperhaltung
const LYING = { hip:[150,120], torso:180, foot:[190,166], knee:-1 };
const STAND = { hip:[112,104], torso:270, foot:[112,166], knee:-1 };
// Stehende Übungen: quadratischer Ausschnitt, damit die Figur das Bild füllt
const VB_STAND = "36 10 164 164";

export const DEMOS = {
  bank: {
    title: "Bankdrücken",
    tempo: [1400, 900],
    cues: [
      "Schulterblätter nach hinten unten ziehen und auf der Bank halten. Füße flach, etwa unter den Knien.",
      "Stange kontrolliert zur unteren Brust führen. Ellbogen etwa 45 bis 70° vom Körper, nicht auf Schulterhöhe abspreizen.",
      "Unterarme stehen unten senkrecht, Handgelenke gerade über den Ellbogen.",
      "Ohne Abfedern hochdrücken, leicht Richtung Schultern. Gesäß bleibt auf der Bank.",
      "Allein im Rack: Sicherheitsablagen knapp unter Brusthöhe einstellen.",
    ],
    grip: { hands:33, text:"Griff: etwas weiter als schulterbreit" },
    video: "Bankdrücken Technik richtig ausführen",
    scene: { view:"side", scale:1.1, bar:"hand", props:[floor, ...flatBench(38,162,128)], poses:[
      { ...LYING, hand:[99.4,63], up:1, elbow:1 },
      { ...LYING, hand:[110,108], up:.62, elbow:1 },
    ]},
  },
  engbank: {
    title: "Enges Bankdrücken",
    tempo: [1400, 900],
    cues: [
      "Griff schulterbreit, nicht enger: schont Handgelenke und Ellbogen.",
      "Ellbogen nah am Körper führen (etwa 30°), Stange zum unteren Brustbein.",
      "Unterarme bleiben senkrecht unter der Stange.",
      "Hochdrücken und die Arme oben ganz strecken: dort arbeitet der Trizeps am meisten.",
      "Allein im Rack: Sicherheitsablagen knapp unter Brusthöhe einstellen.",
    ],
    grip: { hands:22, text:"Griff: schulterbreit" },
    video: "Enges Bankdrücken Trizeps Technik",
    scene: { view:"side", scale:1.1, bar:"hand", props:[floor, ...flatBench(38,162,128)], poses:[
      { ...LYING, hand:[99.4,63], up:1, elbow:1 },
      { ...LYING, hand:[117,108], up:.9, elbow:1 },
    ]},
  },
  schraegbank: {
    title: "Schrägbankdrücken",
    tempo: [1400, 900],
    cues: [
      "Lehne auf etwa 30° stellen, Schulterblätter nach hinten unten fixieren.",
      "Stange zur oberen Brust führen, knapp unter das Schlüsselbein.",
      "Ellbogen bleiben unter der Stange, Unterarme senkrecht.",
      "Senkrecht nach oben drücken, nicht Richtung Gesicht.",
    ],
    grip: { hands:33, text:"Griff: etwas weiter als schulterbreit" },
    video: "Schrägbankdrücken Langhantel Technik",
    scene: { view:"side", scale:1.1, bar:"hand", props:[floor, ...inclineBench], poses:[
      { hip:[160,130], torso:210, foot:[200,166], knee:-1, hand:[116.2,47], up:1, elbow:1 },
      { hip:[160,130], torso:210, foot:[200,166], knee:-1, hand:[122,92], up:.62, elbow:1 },
    ]},
  },
  schulter: {
    title: "Schulterdrücken",
    tempo: [1000, 1400],
    cues: [
      "Stange im Rack auf Schulterhöhe aufnehmen, nicht vom Boden umsetzen. Sitzend mit Lehne geht es genauso.",
      "Griff knapp außerhalb der Schultern, Ellbogen leicht vor der Stange.",
      "Bauch und Gesäß anspannen, Rippen unten lassen: kein Hohlkreuz.",
      "Stange dicht am Gesicht vorbei senkrecht hochdrücken, dann den Kopf wieder unter die Stange bringen.",
      "Oben Arme strecken, Stange steht über Schultergelenk und Fußmitte.",
    ],
    grip: { hands:27, text:"Griff: knapp außerhalb der Schultern" },
    video: "Schulterdrücken Langhantel Technik",
    scene: { view:"side", vb:VB_STAND, scale:.8, bar:"hand", props:[floor], poses:[
      { ...STAND, head:270, hand:[123,70], elbow:1 },
      { ...STAND, head:262, hand:[123,50], elbow:1 },
      { ...STAND, head:274, hand:[113,26], elbow:1 },
    ]},
  },
  curl: {
    title: "Bizepscurls",
    tempo: [1000, 1500],
    cues: [
      "Schulterbreiter Untergriff, Ellbogen bleiben dicht am Körper.",
      "Nur die Unterarme bewegen. Kein Schwung aus Hüfte oder Rücken.",
      "Oben kurz anspannen, dann in 2 bis 3 Sekunden ablassen, bis die Arme fast gestreckt sind.",
      "Handgelenke gerade halten.",
    ],
    grip: { hands:22, text:"Griff: schulterbreit, Handflächen nach oben" },
    video: "Langhantel Curls Technik",
    scene: { view:"side", vb:VB_STAND, scale:.8, bar:"hand", props:[floor], poses:[
      { ...STAND, a1:88, a2:78 },
      { ...STAND, a1:86, a2:-68 },
    ]},
  },
  trizeps: {
    title: "Trizepsstrecken (liegend)",
    tempo: [1500, 1000],
    cues: [
      "Rücken auf der Bank, Arme gestreckt und leicht Richtung Kopf geneigt.",
      "Oberarme bleiben stehen, nur die Unterarme beugen: Stange zur Stirn oder knapp hinter den Kopf.",
      "Ellbogen zeigen nach oben und kippen nicht nach außen.",
      "Kontrolliert strecken, ohne die Ellbogen hart durchzudrücken. Bei Ellbogenschmerz Gewicht reduzieren.",
    ],
    grip: { hands:15, text:"Griff: etwas enger als schulterbreit" },
    video: "Stirndrücken Skull Crusher Technik",
    scene: { view:"side", scale:1.1, bar:"hand", plate:11, props:[floor, ...flatBench(38,162,128)], poses:[
      { ...LYING, a1:262, a2:262 },
      { ...LYING, a1:256, a2:163 },
    ]},
  },
  kniebeuge: {
    title: "Kniebeugen",
    tempo: [1500, 1000],
    cues: [
      "Stange auf dem oberen Rücken, Füße etwa schulterbreit, Fußspitzen leicht nach außen.",
      "Tief einatmen, Rumpf fest. Hüfte und Knie gleichzeitig beugen.",
      "Knie folgen den Fußspitzen, Fersen bleiben am Boden.",
      "So tief, wie der Rücken neutral bleibt. Stange bewegt sich senkrecht über der Fußmitte.",
    ],
    grip: { hands:35, text:"Griff: deutlich weiter als schulterbreit" },
    video: "Kniebeuge Langhantel Technik",
    scene: { view:"side", vb:VB_STAND, scale:.8, bar:"back", props:[floor], poses:[
      { hip:[110,104], torso:274, foot:[116,166], knee:-1, up:.8, fo:.7, elbow:1 },
      { hip:[92,139], torso:306, foot:[116,166], knee:-1, up:.8, fo:.7, elbow:1 },
    ]},
  },
  kreuzheben: {
    title: "Kreuzheben",
    tempo: [1100, 1400],
    cues: [
      "Stange über der Fußmitte, Schienbeine fast an der Stange, Griff knapp außerhalb der Beine.",
      "Rücken gerade, Brust raus, Schultern leicht vor der Stange. Spannung aufbauen, bevor die Stange abhebt.",
      "Beine in den Boden drücken, Stange dicht am Körper nach oben führen.",
      "Oben aufrecht stehen, nicht nach hinten lehnen. Kontrolliert über die Hüfte ablassen.",
    ],
    grip: { hands:25, text:"Griff: knapp außerhalb der Beine" },
    video: "Kreuzheben Technik richtig ausführen",
    scene: { view:"side", vb:VB_STAND, scale:.8, bar:"hand", props:[floor], poses:[
      { hip:[86,136], torso:325, foot:[112,166], knee:-1, hand:[119,155], elbow:1 },
      { hip:[100,116], torso:300, foot:[112,166], knee:-1, hand:[119,130], elbow:1 },
      { hip:[112,104], torso:270, foot:[112,166], knee:-1, hand:[117,108], elbow:1 },
    ]},
  },
  rudern: {
    title: "Langhantelrudern",
    tempo: [900, 1400],
    cues: [
      "Hüfte nach hinten schieben, Oberkörper weit vorbeugen, Rücken gerade, Knie leicht gebeugt.",
      "Stange zum unteren Bauch ziehen, Ellbogen nah am Körper nach hinten oben.",
      "Oben kurz die Schulterblätter zusammenziehen.",
      "Kontrolliert ablassen. Der Oberkörper bleibt ruhig, kein Hochreißen.",
    ],
    grip: { hands:30, text:"Griff: etwas weiter als schulterbreit" },
    video: "Langhantelrudern vorgebeugt Technik",
    scene: { view:"side", vb:VB_STAND, scale:.8, bar:"hand", props:[floor], poses:[
      { hip:[90,120], torso:335, foot:[112,166], knee:-1, hand:[125,146], elbow:1 },
      { hip:[90,120], torso:335, foot:[112,166], knee:-1, hand:[113,124], elbow:1 },
    ]},
  },
  seitheben: {
    title: "Seitheben",
    tempo: [1000, 1500],
    cues: [
      "Aufrecht stehen, Ellbogen leicht gebeugt, Schultern unten lassen.",
      "Arme seitlich bis knapp Schulterhöhe heben. Die Ellbogen führen, nicht die Hände.",
      "Kein Schwung aus dem Oberkörper. Lieber weniger Gewicht.",
      "In 2 bis 3 Sekunden ablassen.",
    ],
    video: "Seitheben Kurzhantel Technik",
    scene: { view:"front", vb:VB_STAND, scale:.8, hipY:104, floor:FLOOR, props:[floor], poses:[
      { arm:9, bend:4 },
      { arm:84, bend:8 },
    ]},
  },
};

// Übungsname -> Demo. Erst exakte Namen, dann Schlagwörter (für eigene Schreibweisen).
const norm = s => (s||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z]/g,"");
const RULES = [
  [/eng.*bank|bank.*eng|closegrip/, "engbank"],
  [/schraeg|incline/, "schraegbank"],
  [/bankdr|benchpress/, "bank"],
  [/schulterdr|ueberkopf|overhead|militarypress/, "schulter"],
  [/trizeps|triceps|stirndr|skull/, "trizeps"],
  [/curl/, "curl"],
  [/kniebeug|squat/, "kniebeuge"],
  [/kreuzheb|deadlift/, "kreuzheben"],
  [/rudern|row/, "rudern"],
  [/seitheb|lateralraise/, "seitheben"],
];
export function demoFor(name){
  const n = norm(name);
  if(!n) return null;
  const hit = RULES.find(([re])=>re.test(n));
  return hit ? DEMOS[hit[1]] : null;
}
