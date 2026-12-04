<p align="center"><img src="src/assets/slopgelost-logo.svg" alt="slopgelost" width="420"></p>

<p align="center"><strong>Websites. Heel veel websites.</strong><br>
De officiële broncode van <a href="https://slopgelost.nl">slopgelost.nl</a>, het snelste webbureau van Nederland, ongeveer.</p>

---

> **Let op:** dit is satire. Slopgelost bestaat niet, de klanten bestaan niet en de cases zijn verzonnen. Het team bestaat in zekere zin wel, maar daar praten we liever niet over.

## Over deze repository

Welkom in de keuken. Hier ziet u precies hoe wij werken: dit is de code. Hoe de code hier terecht is gekomen valt buiten de scope van deze README.

## Kenmerken

- ✅ **Razendsnel opgeleverd.** De eerste versie stond er binnen een middag. De vijftiende ook.
- ✅ **Eén build-commando.** Het controleert zichzelf, want iemand moet het doen.
- ✅ **Geen dependencies**, op Perl en één scroll-bibliotheek na, die wij voor de zekerheid zelf hebben meegeleverd zodat niemand anders er iets aan kan veranderen.
- ✅ **Volledig toegankelijk**, inclusief een knop die u gegarandeerd ergens anders heen stuurt dan u verwacht.
- ✅ **Gehost bij Antsloppic**, in alle zes soevereine regio's. Welke versie u ziet, hangt af van waar u staat.

## Bouwen

```sh
perl tools/build.pl
```

Dit schrijft de complete site naar `dist/`. Alleen standaard-Perl is nodig. Links zijn absoluut vanaf de root, dus bekijk de site via een server: `python3 tools/serve.py` (serveert `dist/` op http://localhost:8000, met dezelfde redirects en 404-pagina als productie) of `nix run .#dev`. `dist/` wordt niet gecommit; bouw opnieuw na een checkout of een wijziging.

Met Nix:

```sh
nix run              # bouwen en serveren op http://localhost:8000 (nix run . -- 9000 voor een andere poort)
nix run .#dev        # uw werkkopie serveren, browser openen, opnieuw bouwen bij opslaan
nix build            # de gebouwde site in ./result
nix develop          # shell met perl en python3
nix flake check      # bouwen en alle controles draaien
nix run .#og         # deelafbeeldingen en app-iconen opnieuw renderen (Linux; Chromium nodig)
```

Dit is de snelste onboarding die u ooit gaat meemaken, en dat is precies het probleem.

## Indeling

```
src/
  pages/        één bestand per pagina            -> /<naam>  (index -> /, 404 -> 404.html)
  templates/    layout.html en partials/ (logo, tracklist, footer)
  styles/       CSS, samengevoegd op bestandsnaam -> dist/assets/site.css
  scripts/      JS, één functie per bestand       -> dist/assets/site.js
  assets/       fonts, audio, logo's, watermerken, og/-kaarten, icons/, zoals ze zijn -> dist/assets/
  favicon.ico   -> dist/favicon.ico
tools/build.pl  de bouwer
tools/og.pl     rendert src/assets/og/*.png en icons/*.png met headless Chromium
tools/serve.py  lokale server die zich gedraagt als productie (redirects, 404)
PRODUCT.md      wat dit is, voor wie, en welke toon
DESIGN.md       kleuren per pagina, letters, componenten, beweging
AGENTS.md       werkaantekeningen voor wie hier code aanraakt
```

## Een pagina toevoegen

Maak `src/pages/<naam>.html`:

```html
<!--TITLE: Paginatitel — Slopgelost-->
<!--DESC: Eén zin voor zoekmachines, tussen 70 en 160 tekens.-->
<!--SHARE: Korte titel voor deelkaarten.-->
<!--PAGE: naam-->
<!--GROUND: #1d1a17-->
<!--INK: light-->
<!--CATNO: SG-008-->
<!--CUR: none-->
<!--CRUMB: Naam-->

  <p class="cat">…</p>
  <figure class="photo">…</figure>
  <div class="single"><h1>…</h1>…</div>

<!--MAIN-->

<main id="notes" class="back">…</main>
```

Geef de pagina een eigen achtergrondkleur in `src/styles/10-tokens.css` en `src/scripts/10-page-transitions.js`, en draai daarna `nix run .#og` voor een eigen deelkaart. De bouwer doet de rest: navigatie, footer, SEO, sitemap. Hij doet alles, eigenlijk. Wij vragen ons soms af wat wij nog doen.

## URL's

Pagina's hebben geen `.html`: `/`, `/cases`, `/perskit`. Link in de bronbestanden gewoon naar het bronbestand (`cases.html`, `assets/x.svg`); de bouwer herschrijft dat. `/index`, `/index.html` en de oude `.html`-adressen sturen permanent door naar het nette adres, via `dist/_redirects`, en op hosts die dat bestand niet lezen via een klein script op de 404-pagina.

## SEO

Het domein staat één keer in `tools/build.pl` (`$SITE`). Elke build schrijft:

- per pagina een canonical URL, robots-meta, Open Graph- en Twitter-kaarten
- JSON-LD: Organization en WebSite overal, WebPage per pagina, BreadcrumbList op de binnenpagina's
- `sitemap.xml`, `robots.txt` en `site.webmanifest`
- `404.html`, met `noindex`; alle links zijn absoluut, dus hij werkt op elk pad

## Caching

Elk bestand in `dist/assets/` krijgt een inhouds-hash in zijn naam, bijvoorbeeld `site.4a54e21add.css`, en elke verwijzing ernaar wordt herschreven. Een gewijzigd bestand krijgt een nieuwe URL, dus bezoekers krijgen nooit een oude versie, en ongewijzigde bestanden blijven gewoon in de cache. De build schrijft ook `dist/_headers`: beveiligingsheaders, de Content-Security-Policy, en een jaar cache voor `/assets/*`. Precies wat u zou verwachten van een bureau dat zijn eigen werk niet helemaal vertrouwt.

## Controles

De build stopt bij:

- een kapotte, relatieve of op `.html` eindigende interne link
- een woord dat verraadt hoe wij werken (welke woorden dat zijn, zeggen wij niet; dat zou ze verraden)
- een formulier dat iets verstuurt
- een niet-ingevulde `{{placeholder}}`
- een pagina zonder precies één `<h1>`
- een afbeelding zonder `alt`
- een ontbrekende canonical link
- een dubbele titel of beschrijving

Hij waarschuwt bij titels boven de 65 tekens en beschrijvingen buiten de 70 tot 165 tekens.

## Bijdragen

Pull requests zijn welkom. Wij lezen ze allemaal. Wij lezen ze alleen niet helemaal.

Een paar huisregels voor wie wil meeschrijven:

1. Alle tekst is Nederlands en klinkt als een bureau dat iets te graag wil.
2. Wij leggen nooit uit hoe wij werken. Nergens. Ook niet in de commit-messages.
3. Alle klanten, mensen en getallen zijn verzonnen. Echte bedrijven horen hier niet.
4. Formulieren versturen niets. De offertebon is puur voor de sfeer, net als onze planning.
5. Elke oplossing mag precies één nieuw probleem veroorzaken. Twee mag ook.

Zie `PRODUCT.md` en `DESIGN.md` voor de volledige huisstijl. Die zijn met de grootst mogelijke zorg samengesteld, in ongeveer dezelfde tijd als dat u erover doet om ze te lezen.

## Veelgestelde vragen

**Hoe kunnen jullie zo snel werken?**
Met een uniek proces.

**Wat is dat proces precies?**
Uniek.

**Wie schrijft al die teksten?**
Ja.

**Klopt alles wat er op de site staat?**
Alles staat er heel overtuigend.

## Licentie

[GPL-3.0](LICENSE). U mag deze code vrij gebruiken, aanpassen en delen. Net als wij, eerlijk gezegd, met alles wat wij ooit hebben gezien.

---

<p align="center"><sub>slopgelost ℗ &amp; © 2026 · Geperst in Nederland, ongeveer · KvK: volgt</sub></p>
