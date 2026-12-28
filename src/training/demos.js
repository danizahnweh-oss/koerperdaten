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

// Bank mit Lehne (sitzend), Sitz links, Lehne hinter dem Rücken
const seatBench = [
  ["pad", 86, 135, 126, 135, 8],
  ["pad", 92, 131, 90, 90, 8],
  ["line", 96, 139, 96, FLOOR, 3], ["line", 120, 139, 120, FLOOR, 3],
];
// Schrägbank in Bauchlage (Brust auf dem Polster, Kopf rechts oben)
const proneBench = [
  ["pad", 99, 125, 142, 95, 8],
  ["line", 108, 121, 108, FLOOR, 3], ["line", 104, FLOOR, 126, FLOOR, 3],
];

// Liegend auf der Flachbank (Kopf links): gemeinsame Körperhaltung
const LYING = { hip:[150,120], torso:180, foot:[190,166], knee:-1 };
const STAND = { hip:[112,104], torso:270, foot:[112,166], knee:-1 };
// Stehende Übungen: quadratischer Ausschnitt, damit die Figur das Bild füllt
const VB_STAND = "36 10 164 164";
// Sitzend mit Lehne
const SEAT = { hip:[104,129], torso:268, foot:[146,166], knee:-1 };
// Bauchlage auf der Schrägbank (ca. 35°)
const PRONE = { hip:[100,112], torso:325, head:322, foot:[56,166], knee:-1 };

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
      "Sitzend mit Lehne: Rücken bleibt an der Lehne, Füße flach am Boden. Stehend: Stange im Rack auf Schulterhöhe aufnehmen, nicht vom Boden umsetzen.",
      "Griff knapp außerhalb der Schultern, Ellbogen leicht vor der Stange.",
      "Bauch und Gesäß anspannen, Rippen unten lassen: kein Hohlkreuz.",
      "Stange dicht am Gesicht vorbei senkrecht hochdrücken, dann den Kopf wieder unter die Stange bringen.",
      "Oben Arme strecken, Stange steht über dem Schultergelenk.",
    ],
    grip: { hands:27, text:"Griff: knapp außerhalb der Schultern" },
    video: "Schulterdrücken sitzend Technik",
    scene: { view:"side", vb:VB_STAND, scale:.8, bar:"hand", props:[floor, ...seatBench], poses:[
      { ...SEAT, head:270, hand:[113.6,95.8], elbow:1 },
      { ...SEAT, head:262, hand:[113.6,75.8], elbow:1 },
      { ...SEAT, head:274, hand:[103.6,52.6], elbow:1 },
    ]},
  },
  trizepsUeber: {
    title: "Überkopf-Trizepsstrecken (einarmig, sitzend)",
    tempo: [1500, 1100],
    cues: [
      "Sitzend mit Lehne, eine Kurzhantel in einer Hand. Nur am Griff fassen, nicht an den Scheiben.",
      "Der Oberarm zeigt nach oben und bleibt nah am Kopf, nur der Unterarm bewegt sich. Die freie Hand darf den Oberarm stützen.",
      "Hantel kontrolliert hinter den Kopf senken, bis der Ellbogen etwa 90° oder etwas mehr gebeugt ist.",
      "Nach oben strecken, ohne den Ellbogen hart durchzudrücken. Rippen unten lassen, kein Hohlkreuz.",
      "Alle Wiederholungen mit einem Arm, dann wechseln. Bei Ellbogenschmerz Gewicht reduzieren.",
    ],
    video: "Trizepsdrücken über Kopf Kurzhantel einarmig sitzend",
    scene: { view:"side", vb:VB_STAND, scale:.8, bar:"hand", plate:6, props:[floor, ...seatBench], poses:[
      { ...SEAT, a1:276, a2:128 },
      { ...SEAT, a1:274, a2:272 },
    ]},
  },
  khrudern: {
    title: "Kurzhantelrudern (Bauchlage auf der Schrägbank)",
    tempo: [900, 1400],
    cues: [
      "Lehne auf 30 bis 45°, bäuchlings auflegen. Brust bleibt am Polster, Füße stehen nur locker.",
      "Arme hängen zu Beginn senkrecht, Schultern nicht nach vorn fallen lassen.",
      "Ellbogen nah am Körper nach hinten oben ziehen, bis die Hanteln etwa auf Höhe der unteren Rippen sind.",
      "Oben kurz die Schulterblätter zusammenziehen, dann kontrolliert ablassen. Kein Schwung, Brust hebt nicht ab.",
    ],
    video: "Kurzhantelrudern Schrägbank Bauchlage Technik",
    scene: { view:"side", vb:"30 55 150 125", scale:.9, bar:"hand", plate:7, props:[floor, ...proneBench], poses:[
      { ...PRONE, hand:[136,134], elbow:1 },
      { ...PRONE, hand:[120,116], elbow:1 },
    ]},
  },
  reversefly: {
    title: "Reverse Flys (Bauchlage auf der Schrägbank)",
    cues: [
      "Bäuchlings auf der Schrägbank, Brust am Polster, leichte Kurzhanteln.",
      "Ellbogen leicht gebeugt und in diesem Winkel festhalten.",
      "Arme seitlich bis etwa Schulterhöhe öffnen und dabei die Schulterblätter zusammenführen. Schultern bleiben unten, weg von den Ohren.",
      "In 2 bis 3 Sekunden ablassen. Lieber weniger Gewicht als Schwung.",
    ],
    video: "Reverse Flys Schrägbank Kurzhantel Technik",
    // Bewusst ohne Figur: Seitlich ist die Bewegung nicht darstellbar, von vorn liest sie sich wie Seitheben.
  },
  khcurl: {
    title: "Kurzhantelcurls (sitzend)",
    tempo: [1000, 1500],
    cues: [
      "Sitzend mit Lehne, Rücken bleibt angelehnt. In jeder Hand eine Hantel, Arme hängen neben dem Körper.",
      "Ellbogen bleiben am Körper und wandern nicht nach vorn, nur die Unterarme bewegen sich.",
      "Handflächen zeigen oben zur Schulter. Handgelenke gerade halten.",
      "In 2 bis 3 Sekunden ablassen, bis die Arme fast gestreckt sind. Kein Schwung.",
    ],
    video: "Kurzhantel Curls sitzend Technik",
    scene: { view:"side", vb:VB_STAND, scale:.8, bar:"hand", plate:6, props:[floor, ...seatBench], poses:[
      { ...SEAT, a1:88, a2:74 },
      { ...SEAT, a1:86, a2:-62 },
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
      "Aufrecht sitzend auf der Bank, Füße am Boden (stehend geht es genauso). Ellbogen leicht gebeugt, Schultern unten lassen.",
      "Arme seitlich bis knapp Schulterhöhe heben. Die Ellbogen führen, nicht die Hände.",
      "Kein Schwung aus dem Oberkörper. Lieber weniger Gewicht.",
      "In 2 bis 3 Sekunden ablassen.",
    ],
    video: "Seitheben Kurzhantel Technik",
    scene: { view:"front", seated:true, vb:VB_STAND, scale:.8, hipY:126, floor:FLOOR, props:[floor,
      ["pad", 94, 133, 146, 133, 8], ["line", 100, 137, 100, FLOOR, 3], ["line", 140, 137, 140, FLOOR, 3]], poses:[
      { arm:9, bend:4 },
      { arm:84, bend:8 },
    ]},
  },

  // Kurzprogramme: nur Technikpunkte und Videosuche, keine Figur.
  hollow: { title:"Hollow Hold", cues:[
    "Rückenlage, Arme und Beine gestreckt. Den unteren Rücken aktiv in den Boden drücken.",
    "Schultern und Beine leicht abheben. Je tiefer Arme und Beine, desto schwerer.",
    "Hebt sich der untere Rücken vom Boden, Arme oder Beine etwas höher nehmen.",
    "Ruhig weiteratmen.",
  ], video:"Hollow Hold Technik Anfänger" },
  curlup: { title:"Curl-up", cues:[
    "Rückenlage, ein Knie gebeugt (das beschwerdefreie), das andere Bein lang. Hände unter den unteren Rücken.",
    "Kopf und Schultern nur wenig anheben, der Nacken bleibt lang. Kein Aufrollen wie beim Sit-up.",
    "Oben 5 Sekunden halten, dabei weiteratmen, dann ablegen.",
  ], video:"McGill Curl up Technik" },
  rueckenstrecker: { title:"Rückenstrecker in Bauchlage", cues:[
    "Bauchlage, Stirn zeigt zum Boden, Arme neben dem Körper oder an den Schläfen.",
    "Brust nur leicht anheben, Blick bleibt zum Boden. Kein Überstrecken im Nacken oder Hohlkreuz.",
    "Oben 2 Sekunden halten, kontrolliert ablegen.",
  ], video:"Rückenstrecker Bauchlage Boden Technik" },
  ytw: { title:"Y-T-W auf der Schrägbank", cues:[
    "Bäuchlings auf der Schrägbank, Brust am Polster, Daumen zeigen nach oben.",
    "Y: Arme schräg nach vorn oben. T: seitlich auf Schulterhöhe. W: Ellbogen gebeugt nach hinten ziehen.",
    "Bewegung aus den Schulterblättern, Schultern weg von den Ohren. Ohne oder mit sehr leichtem Gewicht.",
  ], video:"Y T W Übung Schrägbank Bauchlage" },
  haengen: { title:"Passives Hängen", cues:[
    "Nur, wenn du die Stange aus dem Stand erreichst. Füße vom Boden lösen, locker hängen.",
    "Schulterbreit greifen, Atmung ruhig.",
    "Zum Beenden die Füße wieder aufsetzen. Kein Springen, kein Aufsteigen.",
  ], video:"Passive Dead Hang Technik" },
  deadbug: { title:"Dead Bug mit gestreckten Beinen", cues:[
    "Rückenlage, Arme senkrecht nach oben, Beine gestreckt nach oben.",
    "Unteren Rücken am Boden halten. Gegengleich einen Arm nach hinten und das andere Bein gestreckt Richtung Boden senken.",
    "Nur so weit senken, wie der Rücken am Boden bleibt. Langsam, mit Ausatmen.",
  ], video:"Dead Bug Übung gestreckte Beine" },
  suitcase: { title:"Einseitiges Kurzhantel-Halten", cues:[
    "Aufrecht sitzen, eine Kurzhantel in einer Hand neben dem Körper.",
    "Oberkörper bleibt senkrecht, nicht zur Hantel kippen. Schultern auf gleicher Höhe.",
    "Ruhig atmen, dann Seite wechseln.",
  ], video:"Suitcase Hold sitzend" },
  offenesbuch: { title:"Offenes Buch in Seitenlage", cues:[
    "Seitenlage, Beine bequem ablegen, Kopf auf einem Kissen. Arme gestreckt vor der Brust.",
    "Den oberen Arm in einem Bogen nach hinten öffnen, Blick folgt der Hand.",
    "Nur so weit, wie es angenehm bleibt. Kurz halten, zurück.",
  ], video:"Open Book Übung Brustwirbelsäule" },
  wandengel: { title:"Wandengel im Sitzen", cues:[
    "Mit dem Rücken an die Wand setzen, Beine lang.",
    "Arme im W an die Wand legen, Handrücken und Ellbogen möglichst an der Wand.",
    "Arme langsam nach oben schieben und zurück, ohne ins Hohlkreuz zu gehen.",
  ], video:"Wall Angel Übung sitzend" },
  brustdehnung: { title:"Brustdehnung am Rack", cues:[
    "Unterarm auf Schulterhöhe an den Rackpfosten legen.",
    "Oberkörper langsam wegdrehen, bis ein leichter Zug in der Brust entsteht.",
    "Ruhig atmen, nicht federn. Seite wechseln.",
  ], video:"Brustdehnung Türrahmen Rack" },
};

// Übungsname -> Demo. Erst exakte Namen, dann Schlagwörter (für eigene Schreibweisen).
const norm = s => (s||"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z]/g,"");
// Spezifische Regeln zuerst: "Überkopf-Trizepsstrecken" darf nicht bei Schulterdrücken landen,
// "Kurzhantelrudern" nicht bei Langhantelrudern, "Y-T-W auf der Schrägbank" nicht bei Schrägbankdrücken,
// "Curl-up" nicht bei Bizepscurls, "Kurzhantelcurls" nicht bei der stehenden Langhantel-Demo.
const RULES = [
  [/hollow/, "hollow"],
  [/curlup|crunch/, "curlup"],
  [/rueckenstreck|backextension|superman/, "rueckenstrecker"],
  [/ytw/, "ytw"],
  [/haeng|deadhang/, "haengen"],
  [/deadbug/, "deadbug"],
  [/einseitig.*halt|suitcase/, "suitcase"],
  [/offenesbuch|openbook/, "offenesbuch"],
  [/wandengel|wallangel/, "wandengel"],
  [/brustdehn|chest.*stretch/, "brustdehnung"],
  [/ueberkopf.*trizeps|trizeps.*ueberkopf|overhead.*tri/, "trizepsUeber"],
  [/kurzhantel.*rud|dumbbellrow|brustgestuetz/, "khrudern"],
  [/kurzhantel.*curl|curl.*kurzhantel|dumbbellcurl|^khcurl/, "khcurl"],
  [/reversefl|reversebutterfly|reardelt/, "reversefly"],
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
