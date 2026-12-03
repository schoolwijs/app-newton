# Schoolwijs

Deze map maakt van Newton's Tea Lab een app op Schoolwijs. Alles wat Schoolwijs-specifiek is, staat hier. Buiten deze map is er
één wijziging: `index.html` laadt als laatste script `schoolwijs/adapter.js`.

| Bestand | Rol |
|---|---|
| `schoolwijs.json` | manifest: titel, leerjaren, vakken, de 4 missies als milestones, `uses: ["storage"]` |
| `cover.jpg` | de afbeelding op de kaart in Schoolwijs |
| `adapter.js` | verbindt het spel met Schoolwijs, enkel binnen de Schoolwijs-speler |
| `schoolwijs.css` | de zelf gehoste fonts en "minder animatie" |
| `fonts/` | Fredoka en Nunito (SIL OFL), omdat de sandbox Google Fonts blokkeert |

## Wat de adapter doet
Opent de speler het spel (herkenbaar aan `#sw=` in de URL), dan:
- laadt de adapter de SDK (`/_sdk/v1.js`) en `schoolwijs.css`;
- meldt hij elke voltooide missie als milestone, met voortgang (`x/4`), en roept hij `complete()` op als alles gehaald
  is: `first_brew`, `super_keeper`, `arctic_cool`, `compare_curves`;
- zet hij de bewaarde taal terug zodra de Schoolwijs-storage er is, of anders de taal van de speler;
- volgt hij de voorkeuren van de leerling voor geluid en minder animatie.

Hij praat met het spel enkel via zijn eigen UI: de missielijst, de taalknoppen en de geluidsknop. Op zichzelf geopend
(`open index.html` of een webserver) doet de adapter niets en werkt het spel zoals in woutervanranst/newtons-tea-lab.

## Bijwerken vanuit woutervanranst/newtons-tea-lab
Kopieer de bestanden van de nieuwe versie over de root (niet over `schoolwijs/`) en zet de scriptregel in
`index.html` terug. Komt het spel met andere missies, pas dan `MISSIONS` in `adapter.js` en de milestones in
`schoolwijs.json` samen aan.
