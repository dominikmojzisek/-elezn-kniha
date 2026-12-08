# Železná kniha

Tréninkový deník a plány na posilování. Statická webová aplikace bez serveru a bez databáze:
běží na GitHub Pages a data ukládá jako dva JSON soubory do tvého cloudového úložiště.

V jedné složce jsou dva soubory (výchozí `/ZeleznaKniha`):

- `app.json` je deník klienta (tréninky, nastavení, příznak „právě cvičí“). Zapisuje ho jen klient.
- `plans.json` jsou plány a seznam změn od trenéra. Zapisuje klient i trenér.

Klient složku nasdílí trenérovi ve svém úložišti. Trenér je ve složce host.

Domácí cvičení: v záložce Cviky přepni na **Doma**, zadej vybavení (jednoručky, obouruční činka, polohovací lavice, stojan, kettlebell, gumy,
hrazda, TRX, běžecký pás a další) a nabízejí se jen cviky, které s ním zvládneš. Generátor umí domácí rozpisy a volitelně přidá běžecký pás
(rozcvička, chůze do kopce po tréninku, nebo samostatný den). Plán si pamatuje, jestli je pro posilovnu nebo domů.

Vývoj zátěže: v Deníku je u každého cviku graf (nejvyšší váha, odhad maxima, objem, opakování), změna za 4 týdny a přehled všech cviků.
Aplikace doporučuje váhu na příští trénink metodou dvojité progrese: nejdřív přidáváš opakování v rozsahu z plánu, po dosažení horní
hranice ve všech sériích se váha zvedne (jednoručky po 1 až 2 kg, ostatní po 1 / 2,5 / 5 kg podle zátěže). Dvakrát pod rozsahem nebo tři
tréninky bez posunu znamenají ubrat 10 %. Doporučení se předvyplní do tréninku; váha zadaná trenérem má přednost.

Více posiloven a účtů:

- **Posilovny:** v záložce Cviky (tlačítko Posilovny) nebo v Plánech přidáš další posilovnu. Každá má vlastní název, seznam strojů a závaží.
  Při přidání vybereš, s čím začít (všechny stroje, jen volné váhy, nic, nebo kopie jiné posilovny). Plán je vždy pro konkrétní místo
  (posilovna nebo doma), generátor i nabídka cviků pak počítají jen s tím, co tam je. Smazáním posilovny se její plány přesunou do výchozí.
- **Účty:** v Připojení tlačítko Účty. Každý účet má vlastní úložiště, Dropbox App key, složku, roli i přihlášení a vlastní místní data.
  Přepnutí stránku znovu načte. Hodí se pro dva Dropboxy s různými App key, nebo pro trenéra, který sleduje víc klientů (účet na klienta).
  Hlavní účet používá původní klíče v prohlížeči, takže stávající data zůstávají. Dropbox pro každý účet vyžaduje stejnou Redirect URI
  (adresu aplikace) v nastavení příslušné Dropbox aplikace.

Další funkce:

- **Záloha:** v Připojení tlačítko Zálohovat vše (jeden soubor s deníkem, plány, vlastními cviky a nastavením) a Obnovit ze zálohy.
  Bez připojeného cloudu aplikace po pěti trénincích připomene zálohu.
- **Moje závaží** (Plány nebo Cviky): osa, kotouče, jednoručky, kettlebelly a krok strojů zvlášť pro posilovnu a domov.
  Doporučené váhy se zaokrouhlují na to, co máš. Hodnoty se oddělují mezerou, desetinná čárka je povolená.
- **Kotouče a rozcvičení:** u cviků s obouruční činkou trénink ukáže, co naložit na každou stranu, a u prvního cviku partie
  navrhne rozcvičovací série (50, 70 a 85 % pracovní váhy).
- **Pocit a poznámka:** po tréninku zvolíš pocit (lehké až na hraně) a můžeš připsat poznámku. Po tréninku na hraně se váha nezvedá,
  po lehkém se zvedne dřív.
- **Supersérie:** v editoru plánu spojíš cvik s následujícím. Pauza se pak spustí až po posledním cviku skupiny.
- **Zvuk na konci pauzy:** tři pípnutí, jde vypnout v tréninku. Na iPhonu hraje jen s vypnutým tichým režimem a s aplikací na popředí.
- **Rekordy:** upozornění při překonání nejvyšší váhy a seznam posledních rekordů v Deníku.
- **Týdenní přehled:** série za 7 dní podle partií s porovnáním proti předchozímu týdnu.
- **Vlastní cviky:** v záložce Cviky tlačítko + Vlastní cvik. Ukládají se do nastavení, vidí je i trenér.
- **Kopie plánu a dne.**
- **Komentář trenéra k tréninku:** trenér ho píše v reportu u odcvičeného tréninku, ukládá se do `plans.json`.
  Klient ho uvidí v hlášení na úvodní obrazovce a v Deníku u daného tréninku.

Funkce: 142 cviků (z toho 108 použitelných doma), filtr podle vybavení klubu, generátor plánů, vlastní plány,
záznam skutečných vah a opakování, časovač pauz, graf pokroku, trenér s přístupem do sdílené složky a úpravy plánu
(jen když klient necvičí, každá změna je označená a klient ji potvrdí).

## 1. Nasazení na GitHub Pages

1. Vytvoř repozitář a nahraj do něj obsah této složky (větev `main`).
2. V repozitáři otevři **Settings → Pages** a jako zdroj zvol **GitHub Actions**.
3. Workflow `.github/workflows/pages.yml` stránku nasadí po každém pushi.
   Adresa bude `https://TVOJE-JMENO.github.io/NAZEV-REPOZITARE/`.

Lokálně: `python3 -m http.server 8000` a otevři `http://localhost:8000`. Žádný build není potřeba.

## 2. Úložiště

V aplikaci otevři **Připojení** (tlačítko na záložce Dnes) a vyber úložiště.

### Dropbox (doporučeno)

1. Na https://www.dropbox.com/developers/apps zvol **Create app → Scoped access → Full Dropbox**.
   Full Dropbox je nutný, aby šlo číst sdílenou složku mezi dvěma účty.
2. Na záložce **Permissions** zapni `files.content.read` a `files.content.write` a ulož.
3. Na záložce **Settings** přidej **Redirect URI** přesně v tomto tvaru: adresa tvé stránky včetně lomítka na konci,
   např. `https://TVOJE-JMENO.github.io/NAZEV-REPOZITARE/`. Stejnou adresu ukáže dialog Připojení.
4. Zkopíruj **App key** do `config.js` (`dropboxAppKey`) nebo ho zadej přímo v dialogu Připojení.
5. V dialogu Připojení zvol Dropbox a klikni na **Uložit a připojit**. Přihlásíš se v Dropboxu a vrátíš se do aplikace.

Soubory se vytvoří samy ve složce `/ZeleznaKniha`. Název složky jde změnit v dialogu Připojení.

### Nextcloud / WebDAV

- Adresa WebDAV: `https://tvuj-cloud.cz/remote.php/dav/files/TVOJE-JMENO`
- Uživatel a **aplikační heslo** (Nastavení → Zabezpečení → Zařízení a relace).
- Z prohlížeče to funguje jen když server posílá CORS hlavičky pro adresu tvé stránky. Příklad pro Apache:

```
Header always set Access-Control-Allow-Origin "https://TVOJE-JMENO.github.io"
Header always set Access-Control-Allow-Methods "GET, PUT, MKCOL, OPTIONS"
Header always set Access-Control-Allow-Headers "Authorization, Content-Type, If-Match, If-None-Match, Depth"
Header always set Access-Control-Expose-Headers "ETag"
```

  Server musí také odpovídat na OPTIONS bez přihlášení. Bez těchto hlaviček prohlížeč požadavky zablokuje.
  Pokud server ETag nevystaví, aplikace si poradí porovnáním obsahu, jen s menší ochranou proti souběžným zápisům.

### iCloud a ruční režim

iCloud Drive nemá veřejné rozhraní, které by šlo použít z webové stránky, takže přímé připojení není možné.
V režimu **Ručně** zůstávají data v prohlížeči a přenášíš je souborem:

- Zálohu deníku uložíš tlačítkem **Export deníku** a soubor dáš do iCloud Drive (přes Soubory / sdílení).
- Mezi klientem a trenérem se posílají `app.json` (deník, trenér ho jen čte) a `plans.json` (plány, **Export plánů** / **Import plánů**), třeba přes sdílenou složku iCloudu nebo zprávou.
- V ručním režimu nelze hlídat, že klient právě cvičí. Úpravy plánu před tréninkem musí trenér s klientem domluvit.

## Mobil, offline a displej

- Aplikace je PWA. Na iPhonu: Safari, Sdílet, Přidat na plochu. Na Androidu: Chrome, menu, Nainstalovat aplikaci.
- Po prvním načtení se všechny soubory uloží do mezipaměti (`sw.js`), takže se aplikace otevře i bez signálu.
  Synchronizace s cloudem pak proběhne, až je zase připojení. Nová verze se stáhne na pozadí a načte se při dalším otevření.
  Soubory se berou primárně ze sítě a z mezipaměti jen bez signálu, takže se stará verze nezasekne. Aktuální verzi najdeš
  v Připojení (řádek Verze aplikace). Při změně `sw.js` se číslo `VERSION` v něm zvyšuje ručně.
- Při tréninku drží aplikace displej rozsvícený (Screen Wake Lock). Jde vypnout tlačítkem „Displej zůstane zapnutý“.
  Na starších verzích iOS v aplikaci z plochy tato funkce nemusí fungovat.
- Přihlášení k Dropboxu na iPhonu proveď přímo v aplikaci z plochy. Safari a aplikace z plochy mají oddělené úložiště.

## 3. Trenér

1. Klient ve svém Dropboxu (nebo Nextcloudu) nasdílí složku `ZeleznaKniha` trenérovi s právem úprav.
   Trenér uvidí deník i plány, žádné zapínání sdílení v aplikaci není.
2. Trenér otevře stejnou adresu aplikace, v **Připojení** zvolí roli **Trenér**, připojí své úložiště a zadá cestu ke sdílené
   složce (obvykle se mu objeví v kořeni úložiště pod stejným názvem).
3. Trenér vidí report z deníku a upravuje plány. Změna se uloží hned a označí se u cviku štítkem „Změna“.
4. Klient dostane v aplikaci hlášení „Trenér změnil plán“ se seznamem a potvrdí ho tlačítkem **Rozumím**.
5. Když klient trénuje, trenér plán měnit nemůže (příznak v `app.json`). Po dokončení tréninku se zámek uvolní.
   Trenér má v souboru `app.json` právo zápisu, ale aplikace do něj nezapisuje.

## 4. Co je dobré vědět

- Soubory nemají push, aplikace kontroluje změny každých 15 s (trenér) a 30 s (klient) a při návratu na stránku.
- Souběžné zápisy hlídá revize souboru. Při kolizi se zápis zopakuje, kdo při kolizi prohrál, dostane upozornění a plán se načte znovu.
- Přihlašovací token Dropboxu (refresh token) a heslo k WebDAV jsou uložené v prohlížeči. Používej jen své zařízení
  a u Nextcloudu aplikační heslo, které jde kdykoli zrušit.
- Data jsou čitelný JSON, takže jde zálohovat a prohlížet i bez aplikace.

## 5. Stav testování

Logika (ukládání se souběžnými zápisy, sdílení složky, úpravy trenéra, označení změn, zámek při tréninku) je ověřená simulací
nad ručním úložištěm. Připojení k Dropboxu a Nextcloudu nebylo zkoušeno proti skutečným službám,
protože k tomu jsou potřeba tvoje klíče a server. Při prvním zapojení sleduj konzoli prohlížeče
(chyby 401, 403 nebo CORS prozradí špatný klíč, oprávnění nebo hlavičky serveru).

## Struktura

```
index.html        stránka včetně stylů (CSS je vložené přímo v ní)
config.js, manifest.webmanifest, icon.svg, sw.js
js/data.js        databáze cviků a šablony rozpisů
js/equipment.js   vybavení klubu a závislosti cviků
js/storage.js     úložiště: Dropbox, WebDAV, ruční režim
js/core.js        stav, ukládání, generátor plánů, průběh tréninku
js/views-*.js     obrazovky (Dnes, Plány, Cviky, Deník)
js/extras.js      závaží, kotouče, zvuk, rekordy, týdenní přehled, vlastní cviky, kopie, záloha
  coach.js       sdílená složka, trenérský pohled, změny
js/settings.js    Připojení, export a import
js/events.js      události a start aplikace
```

## Typy cviků, poznámky, statistiky a obrázky (2026-12-06)
- **Typy cviků**: váha × opakování, vlastní váha (+ přídavná zátěž), asistovaný stroj (méně = lépe), výdrž na čas, kardio (minuty + km), vzdálenost (kg + metry), guma (barva + opakování). Typ se určí automaticky, u vlastního cviku se volí v dialogu. Doporučení a grafy se typu přizpůsobí.
- **Poznámky**: tužka u každé série a tlačítko „Poznámka ke cviku“. Poznámka z minula se ukáže v dalším tréninku, v deníku ji vidí i trenér.
- **Rekordy podle opakování**: tabulka v Deníku pod grafem cviku (nejtěžší váha pro daný počet opakování a odhad maxima).
- **Statistiky**: tréninky za týden, průměrná délka, objem a série za 12 týdnů, týdny v řadě.
- **Jak na to**: obrázky a český postup u cviků (knihovna, trénink, editor plánu). Obrázky jsou z Free Exercise DB (public domain), načítají se z GitHubu a service worker je ukládá pro offline.
- Nový stroj **Air bike** (kardio), ve VALT zaškrtnutý.

## Další cviky a nastavení lavice (2026-12-06)
- 51 nových cviků z Free Exercise DB (celkem 195), všechny s obrázky a českým postupem. Nové stroje: veslovací trenažér, rotoped, eliptický trenažér, schodový trenažér, bojová lana. V posilovnách se ručně zaškrtaným vybavením jsou nové stroje nezaškrtnuté.
- Kardio v generátoru umí i jiné stroje než pás.
- U cviků s lavicí se ukazuje úhel opěradla (obrázek + popis) v Jak na to, v tréninku, v knihovně a v editoru plánu.

## Časovač výdrže a zvuk (2026-12-06)
- U cviků na čas je tlačítko „▶ Časovač“: 3 s příprava, odpočet cílového času, pípání na posledních 3 s, na konci se série sama zapíše a spustí se pauza. „Hotovo“ zapíše skutečně odcvičený čas.
- Zvuk: výchozí pípání se mixuje s hudbou z jiných aplikací, v tichém režimu iPhonu ale mlčí. Volba „Pípat i v tichém režimu (zastaví hudbu)“ pípá i v tichém režimu, iPhone ale přitom zastaví hudbu. Pauza dopípá i na jiné záložce aplikace.
