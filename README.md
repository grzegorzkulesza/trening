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

Aplikacja pamięta, że miał dziś otwarty trening: po powrocie do 15 minut pokazuje tę samą tablicę, później od razu ekran Wynik (Wstecz prowadzi do tablicy).

Dlatego na ekranie zrobionego treningu jest jeden przycisk Cool-down (bez listy ćwiczeń, bez przycisku na Starcie), także gdy ocena trenera jeszcze trwa albo nie ma sieci.

## Trener

`js/coach.js`: jeden trener (Claude) do ocen, tygodnia i szybkich zmian. Dostaje metodę, całą historię z notatkami, własny zeszyt i plan, i decyduje sam. Gdy odpowiada źle, nie dopisuj reguły na jeden przypadek: sprawdź, czego nie wie albo czego nie wolno mu zmienić. Zmiany w planie pokazuje jako „było → jest”, a pod oceną można mu odpisać: rozmowa zostaje przy treningu i trafia do historii, którą czyta. Aplikacja pilnuje tylko tego, czy odpowiedź da się pokazać i założyć na sztangę.

## Waga i talia

`js/health.js`: raz w miesiącu Start pyta o wagę i talię, dopóki ich nie wpisze. Ten sam ekran jest w Progresie, z historią odczytów. Są tylko zapisywane, w telefonie i w arkuszu (zakładka „Pomiary” czyta je z `Plan!A1`). Aplikacja nic z nich nie rysuje ani nie ocenia, taka była decyzja Grzegorza. Waga służy jeszcze do liczenia punktów siły. Do repo nie trafiają żadne jego wyniki zdrowotne, także w testach i opisach zmian. W tym samym pliku są trendy testów dla trenera.

## Historia i rekordy

W kalendarzu pełne pole to dzień z treningiem. Czas biegnie w dół: Historia otwiera się na dole, na bieżącym miesiącu, a starsze są nad nim. Rok to dwanaście małych kalendarzy, lata to poziome paski. Modalności to jeden pasek równy 100%: dzień liczy się raz, po równo między modalności, które w nim były. Rekordy są w Progresie: `allRecords()` łączy BTWB z aplikacją i zostawia lepszy wynik. Historia i plik z BTWB zostają w telefonie.
