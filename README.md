# Angielski

Fiszki z angielskiego dla dzieci (klasy 1–3): https://paduszynski.github.io/angielski/

Moduły:
- **Fiszki**: obrazek, słówko i wymowa (synteza mowy en-GB). Trzy tryby: zdjęcie → słówko, słówko → zdjęcie, posłuchaj i zgadnij. Błędne fiszki wracają w tej samej rundzie, postęp zapisuje się w przeglądarce.

Gwiazdki: „Umiem!” (po odwróceniu karty) i skończona runda dodają ★ do wspólnej skarbonki (`skarbonka.js`, kopia z [naukagry](https://paduszynski.github.io/naukagry/)). W stopce „📊 Podsumowanie dla rodzica”: co dziecko robiło danego dnia i w ostatnich 7 dniach, plus zapis i wczytanie kopii postępów z pliku; pigułka w nagłówku i „Gry ★” w menu prowadzą do gier.

Tematy (wybór w ustawieniach, każdy temat ma swoje słówka i swoje „Moje słówka”), ułożone jak w podręcznikach do klas 1–3:
Zwierzęta (na farmie, małe zwierzątka), Szkoła, Kolory, Liczby (1–10, 11–20), Rodzina, Części ciała, Ubrania, Jedzenie (owoce i warzywa, na talerzu), Zabawki, Pogoda (pogoda, pory roku), Jaki? Jaka? (przeciwieństwa, uczucia) oraz I am, you are (czasownik *to be* z zaimkami osobowymi).

Nowe słówko = wpis w `WORDS` w `index.html` (temat z `CATS`; `id`, gdy słowo się powtarza albo ma spację) + obrazek 640×480 w `img/<id>.webp` + ścieżka w `sw.js`.
Zwierzęta to zdjęcia z Wikimedia Commons (autor w `CREDITS`). Reszta to ilustracje z [Noto Emoji 3D](https://github.com/googlefonts/noto-emoji) (Apache 2.0), składane skryptem `tools/make-pics.cjs` (wpis w `PICS`, potem `NODE_PATH=<katalog z playwright> node tools/make-pics.cjs <id>`; `CHROME=<ścieżka>` wskazuje Chromium, jeśli Playwright nie ma swojego).

Cała strona to jeden plik `index.html` (GitHub Pages z gałęzi `master`). Autorzy i licencje zdjęć oraz ilustracji są w stopce strony.
