# Cashflow parťák

Doprovodná aplikace k deskové hře Cashflow: každý hráč má v telefonu svůj finanční výkaz, bankéř vidí všechny karty, místnosti drží hry a statistiky. Čeština a angličtina.

Stačí Node.js 22.13 nebo novější (databáze SQLite je vestavěná v Node.js). Jediná knihovna je `@anthropic-ai/sdk` pro čtení karet z fotky.

## Spuštění na serveru přes Docker (doporučeno)

1. Zkopíruj celou složku `cashflow-app` na server.
2. Pokud na serveru není Docker, nainstaluj ho: `curl -fsSL https://get.docker.com | sh`
3. Ve složce spusť:

   ```
   docker compose up -d --build
   ```

4. Aplikace běží na portu 3000 (`http://adresa-serveru:3000`). Data jsou ve složce `data/` vedle aplikace, zálohuj ji.

Aktualizace: nahraj nové soubory a znovu spusť `docker compose up -d --build`.

## Hotový Docker obraz z GitHubu (GitHub Packages)

Po každém pushi do `main` GitHub Actions sestaví obraz a zveřejní ho jako balíček `ghcr.io/fraycor-git/cashflow-app` (amd64 i arm64). Na serveru pak nemusíš nic sestavovat:

```
docker login ghcr.io -u fraycor-git     # heslo: Personal Access Token s právem read:packages (repo je privátní)
docker pull ghcr.io/fraycor-git/cashflow-app:latest
docker run -d --name cashflow --restart unless-stopped -p 3000:3000 -v $PWD/data:/data \
  -e COOKIE_SECURE=1 -e ANTHROPIC_API_KEY=sk-ant-... ghcr.io/fraycor-git/cashflow-app:latest
```

V `docker-compose.yml` jde místo `build: .` použít `image: ghcr.io/fraycor-git/cashflow-app:latest` a aktualizovat příkazem `docker compose pull && docker compose up -d`. Konkrétní verzi drží tag `sha-…` nebo `v1.0.0` (po `git tag v1.0.0`). Pokud má být balíček veřejný, změň viditelnost na stránce balíčku v GitHubu (Package settings).

## Zabezpečení

- Hesla: scrypt s náhodnou solí, relace v `HttpOnly` cookie `SameSite=Lax` (za HTTPS i `Secure` a HSTS, nastav `COOKIE_SECURE=1`).
- Omezení pokusů: přihlášení (10 na e-mail / 15 min), vstup do místnosti kódem, čtení karet a registrace.
- Hlavičky: CSP, `nosniff`, zákaz vkládání do rámců; změny dat jen ze stejného originu.
- Hráč vidí cizí výkaz jen jako souhrn, celé karty vidí jen bankéř hry; výplatu posílá jen bankéř.
- Aplikace je doprovod ke hře: hráč si může zapsat vlastní události (např. peníze navíc), takže spoléhá na férovost u stolu a kontrolu bankéře.
- Registrace je otevřená každému, kdo zná adresu serveru. Nechceš-li to, dej server za VPN nebo ho nech jen v domácí síti.

## Spuštění bez Dockeru

```
node --version        # musí být 22.13 nebo vyšší
npm ci --omit=dev     # nainstaluje knihovnu pro čtení fotek
npm test              # kontrola herní logiky
npm start             # spustí server na portu 3000
```

Proměnné prostředí: `PORT` (výchozí 3000), `DB_PATH` (výchozí `./data/cashflow.db`), `COOKIE_SECURE=1` za HTTPS.

## Čtení karet z fotky (volitelné)

Tlačítko „📷 Vyfotit kartu“ v okně Koupit pošle fotku karty Claudovi a ten vyplní políčka (cena, záloha, hypotéka, jednotky, cash flow). Potřebuje API klíč:

1. Na https://console.anthropic.com si založ účet, nabij kredit a vytvoř API klíč.
2. Vedle `docker-compose.yml` vytvoř soubor `.env` s řádkem `ANTHROPIC_API_KEY=sk-ant-...`
3. `docker compose up -d --build`

Bez klíče aplikace funguje normálně, jen tlačítko pro fotku není vidět. Jedna fotka stojí zhruba pár centů.

## HTTPS (potřeba pro instalaci do telefonu)

Telefony dovolí aplikaci „přidat na plochu“ jako aplikaci jen přes HTTPS. Nejjednodušší je Caddy, který certifikát zařídí sám. Když máš doménu (např. `cashflow.tvoje-domena.cz`) nasměrovanou na server, stačí soubor `Caddyfile`:

```
cashflow.tvoje-domena.cz {
    reverse_proxy localhost:3000
}
```

a pak v `docker-compose.yml` nastav `COOKIE_SECURE: "1"`.

## Jak se hraje

1. Každý se zaregistruje e-mailem a heslem a vyplní profil.
2. Jeden založí místnost a pošle ostatním kód nebo odkaz.
3. V místnosti „Nová hra“: vybere se bankéř (může i hrát), hráči a povolání (nebo náhodně).
4. Během hry každý zapisuje ve svém telefonu, co se stalo na desce. Výkaz se přepočítá sám, chyby jde vrátit tlačítkem „Vrátit poslední krok“.
5. Výplatu posílá hráčům jen bankéř (dlaždice Výplata u karty hráče).
6. Společný nákup: v okně Koupit zaškrtni „Koupit společně“ a zadej procenta hráčů (součet 100 %). Záloha, hypotéka i cash flow se rozpočítají, každý vidí svůj podíl v aktivech. Prodej společné věci rozdělí peníze stejně.
7. Bytové domy: zadej počet jednotek, při prodeji pak cenu za jednotku (např. 64 × 23 000 $).
8. Profilová fotka: v profilu tlačítko „Vyfotit nebo vybrat z galerie“; fotku vidí jen hráči ze společných místností.
9. Akcie: zadává se počet, cena za kus a dividenda na akcii za měsíc (pasivní příjem = počet × dividenda).
10. Bankrot (podle pravidel): když na výplatu nejsou peníze, hráč prodává aktiva bance za polovinu zálohy a splácí dluhy, dokud nemá kladné cash flow; půjčky během bankrotu nejdou.
11. Rychlodráha: charita za $100 000, nákup podniku, který už někdo vlastní, s poplatkem $50 000 za mentoring.
12. Majitel místnosti ji může smazat, každý člen si ji může archivovat do profilu.
13. Hráč, který koupí sen nebo dosáhne cíle +50 000 $, automaticky vyhrává. Bankéř může hru pozastavit, pokračovat nebo ukončit ručně.
