# Angielski

Fiszki z angielskiego dla dzieci (klasy 1–4): https://paduszynski.github.io/angielski/

Moduły:
- **Fiszki**: obrazek, słówko i wymowa (synteza mowy en-GB). Tryby: obrazek → słówko, **ABCD** (obrazek i 4 słówka do wyboru, każde z przyciskiem odsłuchu; złe odpowiedzi z tego samego tematu), słówko → obrazek, posłuchaj i zgadnij, **Napisz** (obrazek i polskie słowo → wpisz po angielsku, sprawdza pisownię i pokazuje błędne litery) i **Dyktando** (posłuchaj i napisz). Błędne fiszki wracają w tej samej rundzie, postęp zapisuje się w przeglądarce.
- **Gramatyka**: zdania z luką i 2–3 odpowiedziami, pogrupowane (Być, mieć, umieć · A / an i liczba mnoga · Zaimki wskazujące · Czyje to?), ze ściągą z regułą: am/is/are, have/has got, can/can't, there is/are, a/an, liczba mnoga, this/these/that/those (z obrazkiem blisko/daleko), What is this?, my/your/his/her…, 's, Whose…? (`GRAMMAR` w `index.html`).
- **Czasy**: ten sam quiz dla czasów: Present Simple, do/does, Present Continuous, Simple czy Continuous?, was/were, Past Simple (-ed, nieregularne, did/didn't), going to i „Który czas?”, pogrupowane na teraźniejszy, przeszły i przyszły (`TENSES` w `index.html`).

Gwiazdki: „Umiem!” (po odwróceniu karty) i skończona runda dodają ★ do wspólnej skarbonki (`skarbonka.js`, kopia z [naukagry](https://paduszynski.github.io/naukagry/)). W stopce „📊 Podsumowanie dla rodzica”: co dziecko robiło danego dnia i w ostatnich 7 dniach, plus zapis i wczytanie kopii postępów z pliku; pigułka w nagłówku i „Gry ★” w menu prowadzą do gier.

Tematy (wybór w menu ☰ pod „Fiszki”, każdy temat ma swoje słówka i swoje „Moje słówka”), ułożone jak w podręcznikach:
- **Klasy 1–3**: Zwierzęta (na farmie, małe zwierzątka), Szkoła, Kolory, Liczby (1–10, 11–20), Rodzina, Części ciała, Ubrania, Jedzenie (owoce i warzywa, na talerzu), Zabawki, Pogoda (pogoda, pory roku), Jaki? Jaka? (przeciwieństwa, uczucia) oraz I am, you are (czasownik *to be* z zaimkami osobowymi).
- **Klasa 4**: Dom, Mój dzień, Dni/miesiące/godziny, Przedmioty szkolne, Sport i hobby, Zawody, Miasto i transport, Wygląd i charakter, Zdrowie, Dzikie zwierzęta, Liczby do 100.

Nowe słówko = wpis w `WORDS` w `index.html` (temat z `CATS`; `id`, gdy słowo się powtarza albo ma spację) + obrazek 640×480 w `img/<id>.webp` + ścieżka w `sw.js`.
Zwierzęta to zdjęcia z Wikimedia Commons (autor w `CREDITS`). Reszta to ilustracje z [Noto Emoji 3D](https://github.com/googlefonts/noto-emoji) (Apache 2.0), składane skryptem `tools/make-pics.cjs` (wpis w `PICS`, potem `NODE_PATH=<katalog z playwright> node tools/make-pics.cjs <id>`; `CHROME=<ścieżka>` wskazuje Chromium, jeśli Playwright nie ma swojego).

Cała strona to jeden plik `index.html` (GitHub Pages z gałęzi `master`). Autorzy i licencje zdjęć oraz ilustracji są w stopce strony.
