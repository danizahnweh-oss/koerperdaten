// Übungs-Demo: eine gezeichnete Figur, die zwischen Start- und Endposition pendelt.
// Bewusst eigene Zeichnung statt Fotos oder Videos: keine fremden Bildrechte, läuft
// offline und bleibt in der Einzeldatei. Die Posen stehen in demos.js.
//
// Seitenansicht: Gelenke werden aus Hüftposition, Rumpfwinkel und Zielpunkten berechnet.
// Winkel in Grad, 0 = rechts, 90 = unten (SVG-Koordinaten).
const L = { head:9, neck:6, torso:46, upper:27, fore:25, thigh:40, shin:38, foot:13 };
const rad = d => d*Math.PI/180;
const polar = (p, deg, len) => [p[0]+Math.cos(rad(deg))*len, p[1]+Math.sin(rad(deg))*len];
const f = n => Math.round(n*10)/10;
const pt = p => f(p[0])+","+f(p[1]);

// Zwei-Glieder-Kette von a zum Ziel b; bend (+1/-1) legt fest, auf welche Seite das Gelenk knickt.
function ik(a, b, l1, l2, bend){
  const dx = b[0]-a[0], dy = b[1]-a[1], d = Math.hypot(dx,dy) || 0.001;
  const dd = Math.min(l1+l2-0.01, Math.max(Math.abs(l1-l2)+0.01, d));
  const ux = dx/d, uy = dy/d;
  const k = (l1*l1 - l2*l2 + dd*dd)/(2*dd);
  const h = Math.sqrt(Math.max(0, l1*l1 - k*k));
  return [[a[0]+ux*k - uy*h*bend, a[1]+uy*k + ux*h*bend], [a[0]+ux*dd, a[1]+uy*dd]];
}

// Zahlen, Arrays und verschachtelte Objekte linear mischen (beide Posen haben dieselbe Form).
function mix(a, b, u){
  if(typeof a==="number") return a+(b-a)*u;
  if(Array.isArray(a)) return a.map((v,i)=>mix(v, b[i], u));
  if(a && typeof a==="object"){ const o = {}; for(const k in a) o[k] = mix(a[k], b[k], u); return o; }
  return a;
}
function poseAt(poses, t){
  const n = poses.length-1, x = Math.min(n, Math.max(0, t*n)), i = Math.min(n-1, Math.floor(x));
  return mix(poses[i], poses[i+1], x-i);
}

function sideJoints(sc, t){
  const P = poseAt(sc.poses, t), s = sc.scale||1;
  const hip = P.hip;
  const sh = polar(hip, P.torso, L.torso*s);
  const head = polar(sh, P.head ?? P.torso, (L.neck+L.head)*s);
  const [knee, ankle] = ik(hip, P.foot, L.thigh*s, L.shin*s, P.knee ?? -1);
  const toe = polar(ankle, 0, L.foot*s);
  const up = L.upper*s*(P.up ?? 1), fo = L.fore*s*(P.fo ?? 1);
  let elbow, hand, bar = null;
  if(sc.bar==="back"){
    bar = polar(polar(sh, P.torso+180, 2*s), P.torso-90, 7*s);
    [elbow, hand] = ik(sh, bar, up, fo, P.elbow ?? 1);
    hand = bar;
  }else if(P.hand){
    [elbow, hand] = ik(sh, P.hand, up, fo, P.elbow ?? 1);
  }else{
    elbow = polar(sh, P.a1, up);
    hand = polar(elbow, P.a2, fo);
  }
  if(sc.bar==="hand") bar = hand;
  return { s, hip, sh, head, knee, ankle, toe, elbow, hand, bar };
}

function propMarkup(props){
  return (props||[]).map(p=>{
    if(p[0]==="line") return `<line class="dm-prop" x1="${p[1]}" y1="${p[2]}" x2="${p[3]}" y2="${p[4]}" stroke-width="${p[5]||2}"/>`;
    if(p[0]==="pad")  return `<line class="dm-pad" x1="${p[1]}" y1="${p[2]}" x2="${p[3]}" y2="${p[4]}" stroke-width="${p[5]||8}"/>`;
    return "";
  }).join("");
}

function sideMarkup(sc, t){
  const j = sideJoints(sc, t), s = j.s;
  const path = sc.bar ? Array.from({length:17}, (_,i)=>pt(sideJoints(sc, i/16).bar)).join(" ") : "";
  const plate = sc.plate ?? 15*s;
  const barSvg = j.bar ? `<circle class="dm-plate" cx="${f(j.bar[0])}" cy="${f(j.bar[1])}" r="${f(plate)}"/><circle class="dm-hub" cx="${f(j.bar[0])}" cy="${f(j.bar[1])}" r="${f(2.6*s)}"/>` : "";
  const dot = p => `<circle class="dm-joint" cx="${f(p[0])}" cy="${f(p[1])}" r="${f(1.7*s)}"/>`;
  return `
    ${propMarkup(sc.props)}
    ${path ? `<polyline class="dm-path" points="${path}"/>` : ""}
    ${sc.bar==="back" ? barSvg : ""}
    <polyline class="dm-limb" points="${pt(j.hip)} ${pt(j.knee)} ${pt(j.ankle)} ${pt(j.toe)}" stroke-width="${f(8.5*s)}"/>
    <line class="dm-limb" x1="${f(j.hip[0])}" y1="${f(j.hip[1])}" x2="${f(j.sh[0])}" y2="${f(j.sh[1])}" stroke-width="${f(14*s)}"/>
    <circle class="dm-head" cx="${f(j.head[0])}" cy="${f(j.head[1])}" r="${f(L.head*s)}"/>
    <polyline class="dm-arm" points="${pt(j.sh)} ${pt(j.elbow)} ${pt(j.hand)}" stroke-width="${f(7*s)}"/>
    ${dot(j.knee)}${dot(j.elbow)}${dot(j.sh)}${dot(j.hip)}
    ${sc.bar==="hand" ? barSvg : ""}`;
}

// Frontansicht (Seitheben): symmetrische Figur, Arme über den Winkel zur Senkrechten.
function frontMarkup(sc, t){
  const P = poseAt(sc.poses, t), s = sc.scale||1, cx = sc.cx ?? 120;
  const hipY = sc.hipY, shY = hipY - L.torso*s, headY = shY - (L.neck+L.head)*s - 1;
  const shW = 15*s, hipW = 8*s;
  let out = propMarkup(sc.props);
  const arms = [], weights = [];
  for(const side of [-1, 1]){
    const sh = [cx+side*shW, shY];
    const elbow = polar(sh, 90 - side*P.arm, L.upper*s);
    const hand = polar(elbow, 90 - side*(P.arm + (P.bend ?? 0)), L.fore*s);
    // Sitzend von vorn: Oberschenkel zeigen zum Betrachter, Knie etwas tiefer und weiter außen als die Hüfte
    const hip = [cx+side*hipW, hipY], ankle = [cx+side*(hipW+(sc.seated?7:3)*s), sc.floor-4];
    const knee = sc.seated ? [cx+side*(hipW+7*s), hipY+7*s] : null;
    out += `<polyline class="dm-limb" points="${pt(hip)} ${knee ? pt(knee)+" " : ""}${pt(ankle)} ${f(ankle[0]+side*6*s)},${f(ankle[1])}" stroke-width="${f(8.5*s)}"/>`;
    arms.push(`<polyline class="dm-arm" points="${pt(sh)} ${pt(elbow)} ${pt(hand)}" stroke-width="${f(7*s)}"/><circle class="dm-joint" cx="${f(elbow[0])}" cy="${f(elbow[1])}" r="${f(1.7*s)}"/>`);
    weights.push(`<circle class="dm-plate" cx="${f(hand[0])}" cy="${f(hand[1])}" r="${f(5.5*s)}"/>`);
    if(side===1) out += `<polyline class="dm-path" points="${Array.from({length:13},(_,i)=>{ const Q = poseAt(sc.poses, i/12); return pt(polar(polar(sh, 90-Q.arm, L.upper*s), 90-(Q.arm+(Q.bend??0)), L.fore*s)); }).join(" ")}"/>`;
  }
  out += `<path class="dm-trunk" d="M${f(cx-shW)},${f(shY)} L${f(cx+shW)},${f(shY)} L${f(cx+hipW)},${f(hipY)} L${f(cx-hipW)},${f(hipY)} Z" stroke-width="${f(9*s)}"/>`;
  out += `<circle class="dm-head" cx="${cx}" cy="${f(headY)}" r="${f(L.head*s)}"/>`;
  return out + arms.join("") + weights.join("");
}

export const viewBoxOf = demo => demo.scene.vb || "0 0 240 180";
// Demos ohne scene (Kurzprogramme) zeigen nur Technikpunkte und Videosuche.
export const hasFigure = demo => !!demo.scene;
export function demoMarkup(demo, t){
  return demo.scene.view==="front" ? frontMarkup(demo.scene, t) : sideMarkup(demo.scene, t);
}

// Griffbreite von oben: Stange, Schulterbreite als Referenz, Hände. Angaben in cm ab Stangenmitte.
export function gripMarkup(grip){
  const k = 0.98, c = 120, y = 13;
  const hand = side => `<rect class="dm-hand" x="${f(c+side*grip.hands*k-5)}" y="${y-6}" width="10" height="12" rx="3"/>`;
  const tick = side => `<line class="dm-tick" x1="${f(c+side*22*k)}" y1="${y-11}" x2="${f(c+side*22*k)}" y2="${y+11}"/>`;
  return `<line class="dm-gbar" x1="12" y1="${y}" x2="228" y2="${y}"/>
    <line class="dm-sleeve" x1="12" y1="${y}" x2="52" y2="${y}"/><line class="dm-sleeve" x1="188" y1="${y}" x2="228" y2="${y}"/>
    ${tick(-1)}${tick(1)}${hand(-1)}${hand(1)}`;
}

const ease = u => 0.5 - Math.cos(Math.PI*u)/2;
// Position im Bewegungszyklus: hin, kurz halten, zurück, kurz halten.
export function cycleT(demo, ms){
  const [go, back] = demo.tempo || [1200, 1200], hold = 280;
  const m = ms % (go+back+2*hold);
  if(m<go) return ease(m/go);
  if(m<go+hold) return 1;
  if(m<go+hold+back) return 1-ease((m-go-hold)/back);
  return 0;
}

const esc = s => String(s??"").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const reducedMotion = () => typeof matchMedia==="function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// Aufklappbarer Block für die Übungskarte.
export function demoHTML(demo){
  const fig = hasFigure(demo);
  return `<details class="ex-demo">
    <summary>${fig ? "Ausführung ansehen" : "Technik ansehen"}</summary>
    <div class="dm-wrap">
      ${fig ? `<div class="dm-stage"></div>
      <div class="dm-bar">
        <span class="dm-cap">${esc(demo.title)} · ${demo.scene.view==="front" ? "von vorn" : "von der Seite"}${demo.scene.bar||demo.scene.view==="front" ? ` · gestrichelt: Weg der ${demo.scene.bar ? "Hantel" : "Hand"}` : ""}</span>
        <button type="button" class="dm-mode"></button>
      </div>` : ""}
      <ul class="dm-cues">${demo.cues.map(c=>`<li>${esc(c)}</li>`).join("")}</ul>
      ${demo.grip ? `<div class="dm-grip">
        <svg viewBox="0 0 240 26" role="img" aria-label="${esc(demo.grip.text)}">${gripMarkup(demo.grip)}</svg>
        <span>${esc(demo.grip.text)} <span class="dm-legend">(gestrichelt: Schulterbreite)</span></span>
      </div>` : ""}
      <a class="dm-video" href="https://www.youtube.com/results?search_query=${encodeURIComponent(demo.video)}" target="_blank" rel="noopener noreferrer">Video-Anleitungen auf YouTube suchen ↗</a>
    </div>
  </details>`;
}

// Verdrahtet den Block: Animation läuft nur, solange er aufgeklappt ist.
// Umschalter zwischen Animation und zwei Standbildern (Start/Ende);
// bei "Bewegung reduzieren" starten die Standbilder.
export function bindDemo(details, demo){
  if(!hasFigure(demo)) return;
  const stage = details.querySelector(".dm-stage"), btn = details.querySelector(".dm-mode");
  const vb = viewBoxOf(demo), label = `Bewegungsablauf ${esc(demo.title)}`;
  let still = reducedMotion(), raf = 0;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  function show(){
    stop();
    btn.textContent = still ? "▶ Animation" : "❚❚ Standbilder";
    if(still){
      stage.innerHTML = [["Start",0],["Ende",1]].map(([cap,t])=>
        `<figure><svg viewBox="${vb}" role="img" aria-label="${label}: ${cap}">${demoMarkup(demo,t)}</svg><figcaption>${cap}</figcaption></figure>`).join("");
      return;
    }
    stage.innerHTML = `<svg viewBox="${vb}" role="img" aria-label="${label}, animiert"></svg>`;
    const svg = stage.firstChild;
    let t0 = null;
    const draw = now => {
      if(!svg.isConnected){ raf = 0; return; }   // Karte wurde neu aufgebaut
      if(t0==null) t0 = now;
      svg.innerHTML = demoMarkup(demo, cycleT(demo, now-t0));
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  }
  btn.onclick = () => { still = !still; show(); };
  details.addEventListener("toggle", () => { if(details.open) show(); else { stop(); stage.innerHTML = ""; } });
}
