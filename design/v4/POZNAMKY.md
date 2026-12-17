# Zemlička: redesign v4 ("raw tech"), odloženo 2026-12-17

Stav: hotový náhled, NEnasazeno. Na webu zůstává stará verze (commit 3218229).

## Co v4 je
- Světlý papír (#ecebe6), černá, odvážné signální barvy: modrá #2357ff (weby), oranžová #ff5a1f (aplikace),
  zelená #00a86b (rozšíření), růžová #e8247a (vše), žlutá #f5c400, fialová #7a3cff, červená #e0341c.
- Úvod: deska plošného spoje v SVG (čip U1 s logem, oranžový čip U2, BGA plošky, součástky s potiskem R12/C7/TP3,
  kóta 88,00, duhový plochý kabel do J1). Barevné spoje se kreslí, po najetí na odkaz se zvýrazní větev.
- Text v úvodu bez karty (jen svislá čára se žlutou ploškou).
- Nadpisy sekcí s duhovým plochým kabelem, služby jako čipy na sběrnici, projekty klidné, kontakt na žluté desce.
- Drát přes celou stránku, HUD v hlavičce, pravítka na krajích.
- Písma: Geist 400/500/600/800, Geist Mono 400, Doto 900.

## Vývoj zpětné vazby
v1 moc přízemní → v2 odvázat → v3 "all out technický", projekty normální → v4 bez oblohy, vrstevnic a rozmazání,
úvodní text nesmí vypadat jako cookie lišta, výraznější barvy, světlé pozadí zůstává.

## Obnovení
- Větev design-v4 = stará verze (3218229) + v4. Zdroje v design/v4/zdroje, náhledy v design/v4/nahled.
- Na této větvi je v4 už nasazená v kořeni (index.html, styles.css, main.js…); stačí ji sloučit do main.
- zdroje/ = generátory (build2.py: art3 + index3.tpl.html → index.html; styles.css = fonts.css + body3.css;
  main.js = main.head2.js + main.tail3.js).
- Před nasazením ještě: og.png a apple-touch-icon v novém stylu, README řádek o písmech.
