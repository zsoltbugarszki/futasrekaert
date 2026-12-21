# futasrekaert
## Futások rögzítése

Futás után a futók a "Futás rögzítése" Google Űrlapot töltik ki (kód + km, a poszt linkje opcionális). A válaszok a táblázat "Form Responses 2" lapjára gyűlnek.
- A kód a "Form Responses 1" I oszlopában van (RF-002-től, sorszám alapú, ezért a válaszsorokat soha ne töröld). RF-001 a kezdeményező.
- A "Publikus" lap E–G oszlopai (done, km, paid) a kód alapján számolnak; csak az 1 km vagy hosszabb futások számítanak. A kódok és e-mailek nincsenek közzétéve.
- Befizetést a "Befizetések" lapon rögzít a kampánycsapat (kód, összeg, dátum).

## Futásnaptár

A "Futás rögzítése" űrlap "Melyik napon futottál" kérdése dátum (ha üres, a beküldés napja számít). A "Form Responses 2" G oszlopa napra (yyyy-mm-dd) alakítja, a "Publikus" I–K oszlopai napi összesítést adnak (nap, futások száma, km), ebből rajzolja az oldal a naptárat.

## Látogatásszámláló

Az index.html minden betöltéskor egy sort küld a "Látogatás" Google Űrlapnak (válaszok: "Form Responses 3" lap, egy oszlop: "gep" vagy "telefon"). A saját eszközön a `?nocount=1` cím kikapcsolja, `?nocount=0` visszakapcsolja. Nem megbízható analitika (botok és újratöltések is számítanak), csak durva szám.
