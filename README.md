# Trening na dziś

Statyczny PWA bez builda. Otwiera się `index.html`, który ładuje po kolei (wspólny zakres globalny):

- `css/styles.css`: style
- `js/core.js`: helpery, sprzęt i ciężary, ćwiczenia, plan
- `js/state-block.js`: stan i blok 4 tygodni (Linchpin)
- `js/session.js`: sesje, plan vs wykonane (Rx / Modified), wyniki
- `js/storage.js`: zapis w telefonie
- `js/sync-coach.js`: synchronizacja z arkuszem Google, Claude (reguły, prompt, zmiany planu)
- `js/views.js`: ekrany (dzień, notatka, podsumowanie)
- `js/progress.js`: poziomy, progres
- `js/ui.js`: skala wysiłku, arkusze, render, akcje, zdarzenia
- `js/boot.js`: start, blokada ekranu, sprawdzanie nowej wersji

Kolejność skryptów w `index.html` ma znaczenie. Wersja jest w `index.html` (`APP_VERSION` oraz `?v=` przy każdym pliku): przy wydaniu zmień ją wszędzie jednakowo, bo po niej aplikacja rozpoznaje, że jest nowa.

## Przebieg dnia, którego nie wolno zepsuć

1. Rano w garażu: otwiera dzisiejszy trening i przepisuje Warm-up i Workout na tablicę.
2. Trenuje bez telefonu, zaraz potem zapisuje wynik (czasem ze zdjęciem PM5).
3. Sprząta, a potem robi Cool-down z telefonem, bo potrzebuje minutnika.

Dlatego na ekranie zrobionego treningu jest jeden przycisk Cool-down (bez listy ćwiczeń, bez przycisku na Starcie), także gdy ocena trenera jeszcze trwa albo nie ma sieci.

## Trener

`js/coach.js`: jeden trener (Claude) do ocen, tygodnia i szybkich zmian. Dostaje metodę, całą historię z notatkami, własny zeszyt i plan, i decyduje sam. Gdy odpowiada źle, nie dopisuj reguły na jeden przypadek: sprawdź, czego nie wie albo czego nie wolno mu zmienić. Aplikacja pilnuje tylko tego, czy odpowiedź da się pokazać i założyć na sztangę.

## Trendy

`js/health.js`: pomiary (waga, noce po min. 7 h snu, energia, talia, ciśnienie) i trendy. Wszystko liczy się na nowo z surowych wyników. Trend to mediana nachyleń, od 3 pomiarów i tylko powyżej progu `min`. Pomiary są w profilu, czyli w telefonie i arkuszu Grzegorza. Do repo nie trafiają żadne jego wyniki zdrowotne, także w testach i opisach zmian.
