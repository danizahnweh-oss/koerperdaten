# Körperdaten

Persönliches Körperdaten-Tracking mit rotierender 3D-Hologramm-Figur. Misst Fortschritt
Richtung Trainingsziele: Gewicht, Körperfett, Muskelmasse, Umfänge. Lücken werden im
Hintergrund per Formel gefüllt (US-Navy-Körperfett, Lee-Muskelmasse, BMI, Fett-/Magermasse).
Die Daten liegen lokal im Browser (localStorage). Wer mag, meldet sich zusätzlich für den
Abgleich zwischen mehreren Geräten an.

## Benutzen (fertige App)

Doppelklick auf `dist/index.html`. Läuft komplett offline aus einer einzigen Datei,
inklusive 3D-Figur, Schriften und Styles. Diese Datei kannst du kopieren, mailen oder
auf einen USB-Stick legen.

## Entwicklung

```bash
npm install      # einmalig
npm run dev      # Dev-Server mit Hot-Reload -> http://localhost:5173
npm run build    # baut alles in dist/index.html (eine Datei)
npm run preview  # gebaute Datei lokal testen
```

## Aufbau

```
index.html              HTML-Gerüst (Dev-Entry)
src/
  main.js               Verdrahtung: Render-Loop, Event-Bus
  store.js              Zustand + localStorage + Event-Bus
  formulas.js           Navy-Körperfett, Lee-Muskelmasse, BMI
  metrics.js            Metrik-Definitionen, Serien, Trend-Logik
  util.js               Formatierung, Datum
  three/
    human.js            Körperfigur: laden, an Maße anpassen, Hautmaterial
    body.bin            Körperdaten (aus MakeHuman erzeugt, siehe unten)
    figure.js           Mess-Ringe auf der Körperkontur
    bodyScene.js        3D-Viewer, Rotation, HUD-Labels, Picking
tools/
  build-body.mjs        erzeugt src/three/body.bin aus den MakeHuman-Daten
  ui/
    stats.js  zones.js  chart.js  table.js  form.js  settings.js  toast.js
    view.js             Umschalten Körper/Training (Tabs, Wischen, #training)
  training/
    store.js            Trainingsplan, Einheiten, Progressionslogik
    plans.js            Mitgelieferte Pläne (Standard, Oberkörper-Fokus), Hinweise, Plan-Ergänzungen
    demos.js            Ausführungs-Demos je Übung: Posen, Technikpunkte, Griffbreite
    demo.js             Zeichnet und animiert die Demo-Figur (SVG, ohne Bilddateien)
    ui.js               Training starten/loggen, Fortschritt, Plan-Editor, Verlauf
    rest.js             Pausentimer (Countdown-Leiste, Ton, Bildschirm anlassen)
  styles/main.css       Design-System (Tokens, Hologramm-Optik)
```

## Erst messen, dann rechnen

Damit die automatischen Werte (≈) erscheinen, in den **Einstellungen** Größe, Geschlecht
und Geburtsjahr hinterlegen. Körperfett nach US-Navy braucht zusätzlich Hals- und
Taillenumfang (bei Frauen auch Hüfte) in der jeweiligen Messung.

## 3D-Figur

Die Figur ist ein realistisches Körpermodell aus den Grafikdaten von
[MakeHuman](https://github.com/makehumancommunity/makehuman) (CC0). Sie formt sich nach
deinen Daten: Körperfett und fettfreie Masse bestimmen die Grundform (schlank, muskulös,
füllig), danach werden Brust, Taille, Hüfte, Hals, Oberarm und Oberschenkel so verformt,
dass der Umfang der Figur an der Messstelle dem eingetragenen Wert entspricht. Die Ringe
liegen wie ein Maßband auf der Kontur. Ohne Größe in den Einstellungen wird mit 178 cm
gerechnet.

`src/three/body.bin` neu erzeugen (nur nötig, wenn das Modell geändert werden soll):
`base.obj` und die `.target`-Dateien aus `makehuman/data` in einen Ordner laden, dann
`npm run build:body -- <Ordner>`.

## Training

Oben auf **Training** umschalten (am Handy auch per Wischen). Tag wählen, Training
starten, pro Satz **+** tippen (trägt das Ziel ein), bei Bedarf anpassen und unsaubere
Sätze markieren. Beim Abschließen steigt das Gewicht automatisch (doppelte Progression):
alle Sätze am oberen Ende des Wiederholungsbereichs **und** sauber → nächstes Mal
+Steigerung. Löscht man eine Einheit, wird eine dadurch ausgelöste Steigerung zurückgenommen.
Körpergewichtsübungen nutzen das zuletzt gemessene Körpergewicht.

**Pläne:** Im Start-Bereich zwischen "Standard" und "Oberkörper-Fokus" umschalten. Jeder Plan
behält eigene Gewichte und Tagesfolge; der Plan-Editor bearbeitet den aktiven Plan. Verlauf und
Fortschritt laufen über alle Pläne weiter. Gewicht 0 = noch offen, dann keine Steigerung.

**Kurzhanteln:** Übungen mit dem Gerät „Kurzhantel“ (im Plan-Editor wählbar, im Code `equip:"kh"`)
führen das Gewicht pro Hantel. − / + und die automatische Steigerung springen auf die nächste Stufe
der Liste „Kurzhantel-Stufen“ in den Einstellungen, statt um einen festen Betrag. Auf der höchsten
Stufe wird nicht gesteigert, dafür erscheint der Hinweis auf mehr Wiederholungen. Gewichte, die auf
keiner Stufe liegen, werden auf die nächstliegende gesetzt (bei Gleichstand auf die leichtere). Die
Liste ist in Export und Import enthalten.

**Kurzprogramm-Tage:** Neben Krafttagen kennt ein Plan Kurzprogramme (z. B. Rumpf und
Beweglichkeit im Oberkörper-Fokus am Dienstag und Donnerstag). Jede Übung hat eine Vorgabe als
Text („3 × 20–30 s“) und eine Notiz, aber kein Gewicht und keine Steigerung. Im Training wird sie
abgehakt; Halteübungen haben einen Knopf, der die Haltezeit als Countdown startet. Die Einheit
steht im Verlauf, zählt für „Einheiten diese Woche“ und läuft in der Tagesfolge mit, taucht aber
nicht im Fortschritt-Chart auf. Im Plan-Editor über „+ Kurzprogramm-Tag“ anlegen.

**Ausführung ansehen:** Jede Übungskarte im laufenden Training hat einen aufklappbaren Block mit
einer gezeichneten Figur, die die Bewegung zwischen Start- und Endposition zeigt (umschaltbar auf
zwei Standbilder), dazu Technikpunkte, die Griffbreite und ein Link zur Videosuche. Die Figur ist
selbst gezeichnet (keine Fotos, keine fremden Bildrechte) und läuft offline. Zugeordnet wird über
den Übungsnamen (`demos.js`, Liste `RULES`, spezifische Regeln zuerst); Übungen ohne Treffer zeigen
den Block nicht. Kurzprogramm-Übungen und Reverse Flys zeigen nur Technikpunkte und die Videosuche, ohne Figur.

**Plan-Ergänzungen:** Die mitgelieferten Pläne werden nur einmal angelegt und liegen danach im
Browser. Änderungen an einem schon gespeicherten Plan kommen über `PLAN_PATCHES` in `plans.js`.
Ein Patch besteht aus Schritten (Übung einfügen, entfernen, ersetzen, Felder setzen, Tag einfügen)
und läuft genau einmal. Startgewichte werden nur gesetzt, wenn noch keines eingetragen ist; Gewichte und Verlauf bleibender Übungen ändern sich nicht; wer danach
etwas löscht, bekommt es nicht zurück. Neu angelegte Pläne haben den Zielzustand schon.

**Pausentimer:** Nach jedem eingetragenen Satz startet unten ein Countdown (außer nach dem
letzten Satz der Einheit). Länge pro Übung im Plan einstellbar ("Pause (Sek.)", 0 = aus);
ohne Angabe 3:00 bei bis zu 6 Wdh., 2:00 bei bis zu 9, sonst 1:30. Am Ende Ton und, wo der
Browser es kann, Vibration; der Bildschirm bleibt während der Pause an. Bei gesperrtem
Handy kann eine Webseite nicht klingeln, der Timer zeigt danach aber die richtige Zeit.

## Abgleich zwischen Geräten

Oben auf **Abgleich** tippen und mit dem Kompass-Konto anmelden, einmal pro Gerät. Danach sind
Messungen, Einheiten, Pläne und Einstellungen überall gleich. Der lokale Speicher bleibt die
Arbeitskopie: Ohne Netz läuft alles weiter und wird später nachgeholt.

- **Konflikte:** Je Datensatz (eine Messung, eine Einheit, ein Plan) gewinnt die spätere Änderung.
- **Nur auf dem Gerät:** laufendes Training, Pausentimer, Ton.
- **Erster Abgleich:** Bei Messungen am selben Datum gilt der Serverwert, Lücken füllt das Gerät. Je
  Plan gilt die Fassung des Geräts, auf dem zuletzt danach trainiert wurde; Einheiten des anderen
  werden über den Übungsnamen zugeordnet. Der Stand davor lässt sich im Abgleich-Dialog herunterladen.
- **Löschen:** Einzelne Löschungen wandern mit. „Alle Daten löschen“ wirkt angemeldet auf allen
  Geräten, abgemeldet nur hier (nach erneutem Anmelden kommen die Daten zurück).
- **Adresse:** `dist/index.html` per Doppelklick und die Webadresse haben getrennte lokale Daten.

Technik: `src/sync/` (`core.js` Logik, `local.js` Datensätze, `client.js` Login und Auslöser),
Datenbank in `supabase/*.sql` (Supabase-Projekt „Kompass“, Tabelle `body_records`). Der Schlüssel in
`config.js` ist öffentlich; den Schutz leisten Login und Zugriffsregeln. Nie einen Secret-Key eintragen.
`npm test` prüft Zugriffsregeln und Abgleich gegen ein lokales PostgreSQL (PGlite).

## Daten sichern

`↓ Export` schreibt eine JSON-Datei mit allen Einträgen, Einstellungen und Trainingsdaten. `↑ Import`
führt sie wieder zusammen (per Datum). Die alte Einzeldatei-Version liegt als
`legacy-v1.html` daneben; ihr Datenformat ist kompatibel.
