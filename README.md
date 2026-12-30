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

## Waga, talia i trendy

`js/health.js`: miesięczna pętla. Od pierwszej niedzieli miesiąca Start pyta o wagę i talię, dopóki ich nie wpisze. Trener podsumowuje miesiąc i daje trzy małe zmiany do wyboru; za miesiąc pierwsze pytanie brzmi, czy się udało, a pomiar pokazuje, czy zadziałało. Procent tłuszczu to szacunek RFM z talii i wzrostu; w Progresie jest na jednym wykresie z poziomem. Waga jest tylko tutaj, w Ustawieniach został wzrost. Trendy testów i ćwiczeń czyta trener. Trend to mediana nachyleń, od 3 pomiarów i tylko powyżej progu `min`. Dane są w profilu, czyli w telefonie i arkuszu Grzegorza. Do repo nie trafiają żadne jego wyniki zdrowotne, także w testach i opisach zmian. Snu, energii i ciśnienia celowo nie zbieramy: nic by z nich nie wynikało dla planu.

## Historia i rekordy

Kalendarz używa znaków z paska tygodnia (biała data i kwadrat = trening) i dorysowuje starsze miesiące przy przewijaniu. Rok i lata to słupki, a pod nimi te same słupki osobno dla każdej modalności, bez kolorów. Rekordy są w Progresie: `allRecords()` łączy BTWB z aplikacją i zostawia lepszy wynik. Historia i plik z BTWB zostają w telefonie.
