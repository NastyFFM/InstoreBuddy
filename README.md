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

- `server/hub.mjs` – Sessions: ein TV + ein Handy, nur erlaubte Nachrichtentypen werden weitergeleitet (Handy → TV: `device`, `orient`, `btn`; TV → Handy: `state`). Ein zweites Handy übernimmt, das erste bekommt `replaced`.
- `server/index.mjs` – liefert `public/` aus (`/` = TV, `/control?s=<id>` = Handy) und nimmt WebSockets auf `/ws?role=tv|phone` an.
- `public/tv.html` – QR-Code, Begrüßung mit erkanntem Modell, drei 3D-Modelle (Platzhalter-Geometrie) nebeneinander, die der Handydrehung folgen.
- `public/control.html` – Gerätecheck (Modellerkennung), schickt das Ergebnis an den TV, danach Gyro-Modus (~60 Hz) mit „Neu ausrichten“.

## Noch offen

- Echte 3D-Modelle (.glb) statt Platzhalter, Videos (dann Range-Requests im Server ergänzen, Safari braucht 206).
- Phase 2: Trade-in-Rechner, signierter QR auf dem Handy, Promoter-Seite.
- Deploy (Railway wie MarshallMission). Bis dahin laufen auf GitHub Pages noch der alte Prototyp `index.html` / `display.html` (MQTT) – nach dem Deploy löschen.
