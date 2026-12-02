# InstoreBuddy

POS-Installation: Der TV zeigt einen QR-Code. Der Besucher scannt ihn, sein Handy erkennt das eigene Modell, wird zum Controller und dreht per Gyro die 3D-Modelle der neuen Handys auf dem TV.

Gleiches Grundprinzip wie MarshallMission: eigener Node-Server mit `ws`, TV und Handy sprechen nur per WebSocket mit dem Server, eine Session pro TV.

## Starten

```
npm install
npm run dev     # HTTPS (selbstsigniert) auf Port 8443 – nötig für Handys (Bewegungssensor, Kamera)
npm start       # ohne HTTPS, nur für Checks am Laptop
npm test
```

TV-Seite am Rechner öffnen (`https://localhost:8443/`). Der QR-Code zeigt automatisch auf die LAN-IP. Handy im selben WLAN scannen, Zertifikatswarnung einmal akzeptieren. Ändert sich die LAN-IP: `rm -r certs` und neu starten.

Env: `PORT`, `HTTPS=1`, `PUBLIC_URL` (Basis-URL für den QR, z. B. auf Railway).

## Aufbau

User-Flow und Design kommen aus Figma („M · Paired UI journey“, 14 Momente, Datei `iAx5JqCq536aC2kuHBWrK6`).

- `server/hub.mjs` – Sessions: ein TV + ein Handy, nur erlaubte Nachrichtentypen werden weitergeleitet (Handy → TV: `flow`, `orient`, `btn`, `device`, `ui`; TV → Handy: `state`). Ein zweites Handy übernimmt, das erste bekommt `replaced`.
- `server/index.mjs` – liefert `public/` aus und nimmt WebSockets auf `/ws?role=tv|phone` an.
- `public/tv.html` (`/`) – TV-Screens der 14 Momente auf einer 960 × 540-Bühne (Figma-Koordinaten), skaliert auf den Bildschirm. `?display=04` setzt die Display-Nummer.
- `public/control.html` (`/control?s=<id>`) – Handy-Flow: Erkennung → Modell bestätigen/suchen → Vergleich → Feature-Deep-Dive (Bewegung oder Touch) → AI-Promoter → Trade-in-Fragen → Angebot → Code/QR speichern → Trennen. Der TV sieht nie Antworten, persönliche Preise oder den Code.
- `public/flow-data.js` – Modellkatalog, neue Galaxy-Modelle, Hotspots, Feature-Texte, AI-Antworten und die **illustrative** Trade-in-Formel (ersetzt später der Quote-Service).
- `public/detect.js` – Geräteerkennung.
- `public/assets/figma/` – Bilder und Icons aus Figma. `public/assets/juggling.mp4` (+ Poster) – Video für die Horizontal-Lock-Simulation, aus `Assets/HorizontalLock_Juggling.mov` (1920 px, 30 fps, ohne Ton). Der Server kann Range-Requests (206), sonst spielt Safari/iPhone keine Videos.
- **Horizontal Lock** (Feature-Karte auf 04): Handy zeigt die Samsung-Kamera-UI (`public/camui.js`), das virtuelle Handy auf dem TV dieselbe UI (gleicher Code, Taps werden gespiegelt). Drehen per Bewegungssensor (Touch: im Sucher ziehen). Start mit Lock an (heller, gerader Rahmen in Größe des aufrechten Handys, Aufnahme rechts bleibt gerade), dann Lock aus (Aufnahme kippt). „✕ Features“ führt zurück zu 04.

- **Privacy Display** (Feature-Karte auf 04): Port des PrivacyDisplaySimulator (`public/privacy.js`). Der Besucher spielt den Simulator auf dem Handy durch (Intro, Kalibrierung, 4 Schritte, Ende); der TV zeigt dieselbe Oberfläche auf einem virtuellen Handy, das sich mit der Seitenneigung um die Y-Achse dreht und genauso abdunkelt („what the person next to you sees“). „✕ Features“ führt zurück; danach kalibrieren Zeige-Features neu.
- **Space Zoom** (Feature-Karte auf 04, `public/zoomcam.js`): Kamera-UI (Foto-Modus) mit geteiltem Sucher – links Galaxy S26 Ultra (bis 100×), rechts das Handy des Besuchers (Zoom-Werte aus `zoomSpec()` in `flow-data.js`, illustrativ): stoppt bei seinem Max-Zoom und wird jenseits des optischen Bereichs unscharf. Pinch zum Zoomen, Linie ziehen zum Vergleichen, Presets 1–100×. Der TV zeigt dieselbe UI auf dem virtuellen Handy, die Szene mit Zoom-Rahmen und die Zoom-Bereiche beider Handys. Szene = Outpainting-Kaskade `Assets/ZoomDemo/zoom-0..7.jpg` (0 = Mond ganz nah, 7 = Weitwinkel; jedes Bild enthält das vorige mittig auf 50 %). Neue Bilder einspielen: `python3 tools/zoom-prep.py` (gleicht Helligkeitsnähte an den Einsätzen an, schreibt nach `public/assets/zoom/`).

### Debug: alte Demo (kommt später raus)

Der orange **DEBUG**-Knopf oben auf dem Handy schaltet Handy und TV in die alte Demo (`/legacy-control`, `/legacy-tv`: Gerätecheck, Live-Spiegel, 3D-Vergleich mit Gyro). „Debug: Figma-Flow“ führt zurück. `/legacy-tv?demo` zeigt den 3D-Vergleich ohne Handy.

## Noch offen

- Echte 3D-Modelle (.glb) statt Platzhalter, Videos (dann Range-Requests im Server ergänzen, Safari braucht 206).
- Promoter-Seite (`/promoter?c=…`, der QR auf dem Handy zeigt schon dorthin), echter Quote-Service statt Demo-Preisen, signierter Code.
- Produktbild Galaxy S26 (bisher Silhouette), AI-Promoter mit echter KI, weitere Features hinter „More features“.
- Deploy (Railway wie MarshallMission). Bis dahin laufen auf GitHub Pages noch der alte Prototyp `index.html` / `display.html` (MQTT) – nach dem Deploy löschen.
