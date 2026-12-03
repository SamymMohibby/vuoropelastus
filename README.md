# Vuoropelastus

Vuoropelastus on suomenkielinen selainpohjainen minidemo siivoustyönjohtajalle. Se näyttää, miten saman päivän poissaolon käynnit voi järjestää uudelleen ja miten ehdotettu sijainen vaikuttaa muihin avoimiin käynteihin, siirtymiin ja työmäärään.

Kaikki nimet, kohteet ja aikataulut ovat kuvitteellisia. Sovellus ei muodosta yhteyttä yritysjärjestelmiin, lähetä ilmoituksia eikä sisällä oikeaa tunnistautumista. Demokirjautuminen ja asiakkaan hyväksyntä ovat käyttöliittymän simulaatioita.

## Käynnistys

Tarvitset Node.js-version 22.12 tai uudemman (esimerkiksi Node 22 LTS) ja npm:n.

```bash
npm ci
npm run dev
```

Avaa terminaalissa näkyvä paikallinen osoite. Valitse oletuksena oleva **Elli Tammi · Työnjohtaja** ja paina **Jatka demoon**.

```bash
npm test              # sääntöjen ja käyttöliittymän testit
npm run build         # TypeScript-tarkistus ja tuotantokoonti
npm run format:check  # koodin muotoilun tarkistus
```

## Kokeile työnkulkua

1. Tiistaina 8.12.2026 kello 07.12 Sannalla on kolme käyntiä: Aava, Kide ja Valo. Kajo on jo valmiiksi ilman tekijää.
2. Valitse **Kirjaa poissaolo**. Kaikki Sannan käynnit siirtyvät yhdellä kumottavalla toiminnolla **Ilman tekijää** -riville.
3. Aava valitaan automaattisesti. Leo ehtii kohteeseen kello 9.50. Vertailu näyttää saapumisen, lisäsiirtymän, työmäärän ja vaikutuksen muihin avoimiin käynteihin. Avaa **Miksi tämä suositus?** nähdäksesi sääntöjen järjestyksen. Valitse Mira nähdäksesi, että hän saapuisi kello 10.20; ristiriita estää vahvistuksen.
4. Vahvista Leo Aavaan. Avaa Kide ja valitse Mira. Hänen asiakaskohtainen pääsyhyväksyntänsä puuttuu tässä kuvitteellisessa tilanteessa. **Kirjaa asiakkaan hyväksyntä** mahdollistaa valinnan vahvistamisen, jos muutkin ehdot täyttyvät.
5. Seuraa avointen käyntien määrää ja työntekijöiden arvioitua työmäärää. Kun Sannan kaikki kolme käyntiä on vahvistettu, avautuu onnistumisilmoitus. Se kertoo myös muista mahdollisesti avoimista käynneistä, kuten Kajosta. Yhteenveto näyttää käyntien tekijät. **Kumoa** peruu viimeisimmän aikataulumuutoksen. Erillinen hyväksyntä säilyy kumoamisen jälkeen; **Palauta demo** palauttaa myös sen alkutilaan.

Aikataulun **Päivän tilanne** näyttää kaikkien avoimien käyntien määrän, vahvistettujen käyntien ja niiden välisten siirtymien työmäärän sekä lisäsiirtymät. Työmäärä näytetään myös työntekijöittäin. Ennen poissaolon kirjaamista siirtymiä verrataan kaikkien alkuperäisiin reitteihin; poissaolon jälkeen vertailussa ovat paikalla olevien työntekijöiden alkuperäiset reitit. Näin poissaolevan Sannan alkuperäisen reitin poistuminen ei näytä säästetyltä matka-ajalta. Esikatselut eivät muuta näitä lukuja, mutta vahvistus ja kumoaminen muuttavat. Jos tarvittava matka-aika puuttuu, kyseistä lukua ei arvata.

Aloitussivun **Näin kokeilet demoa** tarjoaa lyhyen ohjeen myös arvioijalle. Ohjaimia voi käyttää näppäimistöllä: siirry Tab-näppäimellä ja valitse Enterillä tai välilyönnillä.

## Päätössäännöt

- Käynnin on mahduttava työntekijän työvuoroon. Käynnit ja niiden väliset matkat eivät saa mennä päällekkäin.
- Kajon käynti edellyttää erityisosaamista, joka on demossa vain Leolla. Asiakkaan on hyväksyttävä valitun työntekijän pääsy.
- Tuntematon matka-aika estää vahvistamisen; sitä ei tulkita nollaksi.
- Mahdollisista sijaisista suositaan ensin valintaa, joka ei poista toisen avoimen käynnin viimeistä mahdollista tekijää. Seuraavaksi vertaillaan päivän ennustettua työmäärää ja lopuksi lisämatkan pituutta.
- Työmäärään lasketaan vahvistettujen käyntien kesto ja matkat niiden välillä. Matkoja päivän ensimmäiseen kohteeseen ja viimeisestä kohteesta, taukoja tai muuta työtä ei mallinneta.
- Esikatselu ei muuta tallennettua aikataulua. Asiakkaan hyväksyntä on erillinen demokirjaus, jota aikataulun kumoaminen ei peru.

## Tekninen toteutus ja rajaukset

Sovellus on toteutettu Reactilla, TypeScriptillä ja Vitellä. Päätössäännöt ovat tiedostossa `src/scheduling.ts`, käyttöliittymä on jaettu komponentteihin ja kuvitteellinen aineisto on tiedostossa `src/demoData.ts`.

`npm test` tarkistaa sääntöjä sekä käyttöliittymän poissaolo-, esikatselu-, hyväksyntä-, vahvistus-, kumoamis- ja palautuspolun jsdom-ympäristössä. Mukana on myös testi Aavan ja Kide-käynnin järjestämisestä molemmissa järjestyksissä. Lisäksi tuotantokoonti ja Prettier-muotoilu voidaan tarkistaa yllä olevilla komennoilla.

Tila on selaimen muistissa ja palautuu sivun uudelleenlatauksella. Kirjautuminen ja käyttöoikeudet ovat vain demoa varten, eivät tietoturvaraja. Sovellus vertailee yhtä avointa käyntiä kerrallaan eikä optimoi koko päivän yhteistä suunnitelmaa. Asiakkaan hyväksynnän kirjaaminen ei ota yhteyttä asiakkaaseen. Saavutettavuutta ja todellisia työehtoja ei ole kattavasti validoitu.
