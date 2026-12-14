# Loop online zetten

De `.bat`-file is alleen voor lokaal testen. Voor toegang vanaf 5 km afstand moet deze API op een online server draaien.

## Deployen met Render

1. Maak een account op Render.
2. Koppel de map `server` aan een nieuwe Web Service.
3. Render gebruikt automatisch `render.yaml`.
4. Na het deployen krijg je een adres zoals `https://loop-api-xxxx.onrender.com`.
5. Gebruik dat adres als `API_URL` in de mobiele app.

Voor echte 24/7-beschikbaarheid is een betaald always-on plan nodig. Gratis hosting kan in slaapstand gaan.
