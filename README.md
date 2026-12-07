# Cashflow parťák

Doprovodná aplikace k deskové hře Cashflow: každý hráč má v telefonu svůj finanční výkaz, bankéř vidí všechny karty, místnosti drží hry a statistiky. Čeština a angličtina.

Nemá žádné závislosti: stačí Node.js 22.13 nebo novější (databáze SQLite je vestavěná v Node.js).

## Spuštění na serveru přes Docker (doporučeno)

1. Zkopíruj celou složku `cashflow-app` na server.
2. Pokud na serveru není Docker, nainstaluj ho: `curl -fsSL https://get.docker.com | sh`
3. Ve složce spusť:

   ```
   docker compose up -d --build
   ```

4. Aplikace běží na portu 3000 (`http://adresa-serveru:3000`). Data jsou ve složce `data/` vedle aplikace, zálohuj ji.

Aktualizace: nahraj nové soubory a znovu spusť `docker compose up -d --build`.

## Spuštění bez Dockeru

```
node --version        # musí být 22.13 nebo vyšší
npm test              # kontrola herní logiky
npm start             # spustí server na portu 3000
```

Proměnné prostředí: `PORT` (výchozí 3000), `DB_PATH` (výchozí `./data/cashflow.db`), `COOKIE_SECURE=1` za HTTPS.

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
5. Hráč, který koupí sen nebo dosáhne cíle +50 000 $, automaticky vyhrává. Bankéř může hru pozastavit, pokračovat nebo ukončit ručně.
