# Julerebus

En gate med julerebuser. Hvert hus har rebuser i vinduene og et løsningsord som åpner døra. Statisk side uten byggesteg.

Kjør lokalt: `python3 -m http.server` og åpne http://localhost:8000

## Legge til en ny rebus

Kopier det siste huset i `rebuser.js`, og gi det nytt `nr`, `lagring`, `vegg`, oppgaver og fasit. Navigasjonen lager seg selv, og siste hus vises først.
Fasaden har fire vinduer i bredden, så fire, åtte eller tolv oppgaver passer best.

Svarene ligger bare som SHA-256-hash. Lag ny hash i nettleserkonsollen med `await hash('SVARET')`.
Hintene ligger i klartekst, siden alle kan få dem opp i spillet uansett.

Øk `?v=` i `index.html` når du endrer CSS eller JavaScript, så ingen får en blanding av gamle og nye filer.

### Pakkeoppgaver

Et hus kan ha pakkeoppgaver i stedet for rebuser (se nr. 3). Formatet og alle typene ledetråder står i `pakker.js`.

Nr. 6 er en krimgåte, nr. 7 viser motiver tett på, nr. 9 er et rømningsrom, og nr. 10 er nyttårsfinalen med raketter (`visFest` i `spill.js`). Tegningene til dem ligger i `lek.js`, og feltene er forklart øverst i `rebuser.js`.
Sjekk i konsollen at hver oppgave har nøyaktig én løsning: `gate[2].oppgaver.map(o => pakkeløsninger(o).length)`
