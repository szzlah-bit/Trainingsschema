# Sportjaar 2026-2027 voor GitHub Pages

Dit pakket combineert de Stevensloop (21 maart), IRONMAN 70.3 Maastricht (5 september) en Marathon Amsterdam (31 oktober) in een jaarplanner vanaf 23 november 2026. **Amsterdam is het hoofddoel.** Het is een nieuw uitgewerkt conceptplan op basis van de besproken uitgangspunten; stem zware blokken af op werkelijk herstel en actuele vorm.

## Installatie (eenmalig)

1. Maak bij [Firebase Console](https://console.firebase.google.com/) een eigen Firebase-project of gebruik een bestaand project. Een apart project voor de sportplanner voorkomt vermenging met de dinerapp.
2. Ga naar **Projectinstellingen > Je apps > Web-app** en kopieer de configuratievelden naar `firebase-config.js`. Dit bestand bevat een publieke webconfiguratie, **geen wachtwoord**. Laat het niet als `VUL_IN` staan.
3. Ga naar **Authentication > Sign-in method** en schakel **E-mail/wachtwoord** in. Maak in **Authentication > Users** één account voor jezelf aan. Gebruik hetzelfde account op laptop en telefoon.
4. Ga naar **Firestore Database**, maak een database aan, open **Rules**, vervang de regels door de inhoud van `firestore.rules` en klik op **Publish**. Let op: als je een bestaande Firebase-database gebruikt, vervang dan niet blind de bestaande regels; voeg de match voor `trainingUsers` toe en behoud regels voor andere apps. Deze meegeleverde regels sluiten alle andere collecties af.
5. Upload **alle bestanden uit deze ZIP** naar de hoofdmap van je GitHub-repository: `index.html`, `app.js`, `plan.json`, `firebase-config.js` en de drie `exercise-*.png`-bestanden. Het bestand `firestore.rules` en deze README hoeven niet gepubliceerd te worden, maar mogen wel in de repository staan.
6. Open **GitHub > Settings > Pages**. Kies **Deploy from a branch**, branch **main**, map **/(root)** en sla op.
7. Open de gepubliceerde pagina op je laptop en telefoon en log op beide apparaten in met hetzelfde Firebase-account.

## Werking

- Basisplan is publiek zichtbaar via GitHub Pages, maar **bewerkingen zijn alleen mogelijk na inloggen**.
- Klik op **Bewerken**, pas datum, onderdeel, tekst, notities of voltooiing aan en klik op **Opslaan**.
- **+ Training toevoegen** maakt een extra training aan. **Verwijderen** verbergt de training in de persoonlijke planner.
- Alle wijzigingen staan in Firestore onder `trainingUsers/{uid}/sessions/{id}` en verschijnen live op andere apparaten.
- Elke afzonderlijke training is een eigen document, waardoor bewerkingen aan verschillende trainingen elkaar niet overschrijven. Als twee apparaten dezelfde training tegelijk wijzigen, geldt de laatst opgeslagen versie.
- Er wordt **geen lokale offline wachtrij** gebruikt: zonder internet kun je het basisplan bekijken, maar niet betrouwbaar synchroniseren.
- Nieuwe versies van `plan.json` wijzigen het standaardplan; persoonlijke overrides in Firestore blijven bestaan. Verwijder de overrides handmatig in Firebase als je een training naar de oorspronkelijke versie wilt herstellen.

## Trainingsafspraken

- Tot en met maart vooral hardlopen en 1× fietsen per week.
- Van 15 januari t/m 28 februari maximaal 2 uur sporten per weekenddag.
- Vanaf april woensdag/vrijdag zwemmen; woensdag/vrijdag/zondag fietsen; dinsdag/donderdag/zaterdag lopen. Brick op vrijdag.
- Vrijdag is vanaf 1 april t/m 1 oktober vrij voor training.
- Drie weken vakantie zonder fiets zijn voorlopig **26 juli t/m 15 augustus 2027**.
- Hartslagzones zijn voorlopig berekend met maximale hartslag lopen 160 bpm en fietsen 155 bpm; FTP 290 W is van februari 2026.

## Veiligheid

De webconfiguratie is niet hetzelfde als een beheerderssleutel. Beveiliging berust op Firebase Authentication en de Firestore-regels. Deel nooit je Firebase Admin SDK-sleutel, serviceaccount of wachtwoord in GitHub. GitHub Pages is publiek toegankelijk; de standaardtrainingsplanning in `plan.json` is dus publiek zichtbaar.

### Aanmelden en ingelogd blijven
- Het inlogformulier is verborgen achter **Aanmelden** rechtsboven.
- Vink **Ingelogd blijven** aan om de Firebase-aanmelding in deze browser te bewaren. Zonder vinkje blijft de sessie alleen actief zolang de browsersessie duurt.
- Na aanmelden verschijnt **Mijn account**, met een knop **Uitloggen**.
- Het wachtwoord wordt niet in de website of Firestore opgeslagen.
- De weekfilter gebruikt de gecorrigeerde ISO-weekberekening (week 49 van 2026 is 30 november t/m 6 december).
