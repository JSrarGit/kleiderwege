# Kleiderwege

Kleiderwege ist ein statischer Prototyp zur Registrierung von Kleiderspenden. Er bildet die persönliche Übergabe an der Geschäftsstelle und die Abholung im Einzugsgebiet ab.

## Lokal starten

Öffne ein Terminal in diesem Ordner und starte den lokalen HTTP-Server mit Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Rufe im Browser `http://127.0.0.1:8000/` auf. Zum Beenden des Servers drücke `Ctrl+C`. Die Projektdateien enthalten alle zur Darstellung benötigten Assets. Die verlinkten Lageberichte öffnen sich auf den Websites der jeweiligen Organisationen.

## Testfälle nachvollziehen

Verwende ausschließlich Testdaten. Beide erfolgreichen Registrierungen zeigen die ausgewählte Kleidung, das Krisengebiet, die Übergabeart, den Ort und den Zeitpunkt in der Zeitzone der Geschäftsstelle.

1. Wähle **Übergabe an der Geschäftsstelle** und sende zunächst mit leeren Auswahllisten ab. Beide Felder zeigen eine Meldung und der Fokus liegt auf **Kleidungsart**. Wähle dann **Winterkleidung** und **Ukraine**. Die Bestätigung nennt `Fadenweg 12, 04210 Musterstadt`.
2. Starte eine weitere Spende und wähle **Abholung**, **Kinderkleidung** und **Gazastreifen**. Verwende `Probeweg`, `7a`, `04317` und `Musterstadt` für Straße, Hausnummer, PLZ und Ort.
3. Leere vor dem Absenden nur **Straße**. Das Feld zeigt „Gib die Straße ein.“ und erhält den Fokus. Die Bestätigung bleibt ausgeblendet. Trage `Probeweg` wieder ein und wiederhole den Versuch mit den übrigen Adressfeldern einzeln. Prüfe je Feld auch eine Eingabe aus Leerzeichen. Stelle den gültigen Wert jeweils wieder her.
4. Ersetze die PLZ nacheinander durch `0431`, `043178` und `04A17`. Bei jedem Absenden erscheint der Hinweis auf fünf Ziffern. Mit `05317` erscheint der Hinweis auf das Einzugsgebiet `04`. Mit `04317` erscheint die Bestätigung mit `Probeweg 7a, 04317 Musterstadt`.
5. Starte eine weitere Registrierung mit **Abholung**, **Erwachsenenkleidung**, **Gazastreifen** und derselben Adresse. Wechsle zur **Übergabe an der Geschäftsstelle**. Die Auswahllisten behalten ihre Werte. Beim Zurückwechseln ist die Adresse leer. Ein direkter Aufruf von `http://127.0.0.1:8000/#bestaetigung` in einem neuen Tab öffnet das Formular.

Wechsle im Gerätemodus des Browsers zwischen Smartphone, Tablet und Desktop. Auf dem Smartphone stehen die Auswahlkarten untereinander, in der Tabletansicht nebeneinander. Auf dem Desktop stehen auch Formular und Ablaufhinweise nebeneinander. Verdopple in einer schmalen Smartphone-Ansicht testweise die Grundschrift, indem du am `html`-Element `font-size: 200%` setzt. Prüfe den Umbruch auf der Startseite, bei einer PLZ-Meldung und in der Bestätigung. Ein Neuladen stellt die ursprüngliche Schriftgröße wieder her.

## Projektdateien

- `index.html` enthält Formular, Navigation und Bestätigungsansicht.
- `assets/daten.js` enthält die fiktive Geschäftsstellenanschrift, die Auswahllisten und die datierten Quellen der Zielgebiete.
- `assets/kleiderwege.js` steuert Anzeige, Validierung und Bestätigung.
- `assets/kleiderwege.css` ergänzt die responsive Gestaltung.
- `vendor/` enthält Bootstrap 5.3.8 (CSS) und dessen MIT-Lizenz. [Bootstrap](https://getbootstrap.com/docs/5.3/getting-started/download/)

## Gestaltungsreferenzen

Die Auswahlflächen und die Rückmeldung am PLZ-Feld orientieren sich an Apples Hinweisen zu Bedienelementen und Dateneingabe. [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) · [Entering data](https://developer.apple.com/design/human-interface-guidelines/entering-data)
