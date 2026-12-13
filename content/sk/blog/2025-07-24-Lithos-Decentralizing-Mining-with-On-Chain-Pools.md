---
title: 'Lithos: Decentralizácia ťažby s on-chain poolmi'
date: 2025-07-24T14:20:00.000Z
slug: Lithos-Decentralizing-Mining-with-On-Chain-Pools
author: Ergo Platform
blogPhoto: /img/uploads/lithos_3a4c5e9c7b.jpg
tags:
  - Ecosystem
  - Mining
---
Lithos je nový protokol navrhnutý na prepracovanie fungovania ťažobných poolov presunutím ich na on-chain, čo dáva ťažiarom plnú kontrolu a eliminuje potrebu centralizovaných operátorov poolov. Na rozdiel od väčšiny predchádzajúcich pokusov o decentralizovanú ťažbu je Lithos navrhnutý tak, aby bol efektívny, škálovateľný a bezpečný.

---

## Čo je Lithos?

Lithos je protokol decentralizovaného ťažobného poolu, ktorý spája ťažiarov priamo so smart kontraktmi na Ergo. Tieto kontrakty spravujú všetko—predloženie práce, riadenie obtiažnosti a platby—bez závislosti na centralizovaných serveroch alebo správcov.

Protokol používa **Stratum** na pripojenie ťažobného hardvéru k klientovi Lithos, ale všetka kľúčová logika beží on-chain. Ťaziari predkladajú prácu smart kontraktom a dostávajú platby priamo na základe nového formátu kryptografického dôkazu.

Je navrhnutý tak, aby bol **blockchain agnostický**, čo znamená, že by mohol podporovať ťažobné pooly pre akýkoľvek proof-of-work reťazec v budúcnosti. Výpočty práce a ukladanie prebieha na Ergo pomocou smart kontraktov ErgoScript, zatiaľ čo overenie platieb pre iné reťazce by vyžadovalo ľahké mosty.

Počiatočný výskum už prebieha na rozšírenie podpory Lithos pre Bitcoin prostredníctvom interoperabilného dizajnu.

---

## Ako to funguje

Lithos kombinuje dve kľúčové myšlienky: **Non-Interactive Share Proofs (NISPs)** a **kolateralizované ťažobné pooly**, implementované prostredníctvom Layer 2 smart kontraktov (konkrétne optimistického rollupu) na Ergo.

### NISPs: Dôkaz bez interakcie

Non-Interactive Share Proofs umožňujú ťažiarom predkladať dôkaz o práci bez potreby interakcie so serverom. Každý ťažiar si vyberá svoju vlastnú obtiažnosť, ktorá určuje, ako často dostáva platby a aké veľké sú tieto platby.

Smart kontrakty overujú tieto dôkazy a vydávajú platby, bez potreby centralizovanej koordinácie.

### Kolateralizované pooly

Ťažobné pooly na Lithos sú zabezpečené kolaterálom. Ťaziari a ne-ťažiarovia môžu stakovať ERG alebo LITHOS tokeny na kolateralizáciu poolu. To umožňuje:

* Lokálnu produkciu blokov s plným výberom transakcií
* Odolnosť voči cenzúre
* On-chain vynucovanie spravodlivosti platieb
* Nativný DeFi mechanizmus pôžičiek medzi tvorcami poolov a stakerami

---

## Výhody pre ťažiarov

* **Plná kontrola nad blokmi**: Ťaziari vyberajú transakcie, zbierajú demurrage a MEV.
* **Spravodlivé platby**: Smart kontrakty spravujú všetky odmeny transparentne.
* **Žiadne riziko operátora poolu**: Neexistuje centralizovaná strana, ktorá by mohla podvádzať alebo oneskoriť platby.
* **Lokálny klient**: Ťažiar Lithos beží lokálne, aby sa predišlo latencii alebo zastaraným podielom.
* **Nastaviteľná obtiažnosť**: Ťaziari môžu prispôsobiť obtiažnosť svojich podielov, aby zodpovedala ich hardvéru a preferenciám rizika.

---

## Obtiažnosť a platby

Protokol zavádza jedinečný model platieb:

* **Vyššia obtiažnosť** = menej, ale väčších platieb
* **Nižšia obtiažnosť** = častejšie, ale menších platieb

Testovanie v reálnom svete ukazuje, že celkové odmeny zostávajú proporcionálne k hashrate, ale ťažiar môže zvoliť, ako stabilné alebo volatilné sú jeho výnosy.

---

## LITHOS Token

Protokol bude obsahovať natívny token:

* **Získaný** ťažiarom ako odmena za používanie decentralizovaných poolov.
* **Požadovaný** na kolateralizáciu poolu, spájajúci ťažiarov a veriteľov.
* **Používaný** na prevenciu spamu, podvodu a na pomoc s rollup sekvenovaním.

Viac informácií bude zverejnených v nadchádzajúcej whitepaper.

---

## Najnovšie vývojové aktualizácie

* Konečné zmluvy o dôkaze podvodu sú v revízii
* Implementácia prenájmu úložiska bola vylepšená na prevenciu útokov na úrovni blokov
* Zmluva o obtiažnosti sa buduje na prevenciu manipulácie po ťažbe
* Testovanie zmluvy o rollupe a opravy stratum sú v priebehu
* Kódová základňa bude sprístupnená verejnosti pred spustením testnetu
* Výskum prebieha na integrácii Bitcoinu

Spustenie testnetu sa blíži, čaká sa na konečnú integráciu rollupu a stabilitu stratum.

---

## Čo je ďalej

Roadmap Lithos je úzko spojená s vydaním Sigma 6.0 na Ergo mainnete, čo je predpoklad pre spustenie Lithos.

Do tej doby pokračuje práca na prvom verejnom testnete. Konečná fáza zahŕňa:

* Dokončenie a testovanie zmlúv o rollupe a dôkaze podvodu
* Finalizácia integrácie stratum klienta
* Uvoľnenie verejnej kódovej základne na posúdenie
* Pokračovanie vo vývoji emisie, konfigurácie a kolateralizačných zmlúv
* Plánovanie integrácie BTC pre širšiu kompatibilitu protokolu
* Finalizácia whitepaperu, ktorý popisuje dizajn systému a mechaniku tokenov

Akonáhle budú tieto míľniky dosiahnuté a Sigma 6.0 bude aktivovaná na mainnete, Lithos bude pripravený na spustenie.

---

## Zdroje

* GitHub: [github.com/Lithos-Protocol](https://github.com/Lithos-Protocol)
* Telegram: [@LITHOS\_Protocol](https://t.me/LITHOS_Protocol)
* YouTube: [ErgoHack Lithos Demo](https://www.youtube.com/watch?v=oCvNSxSff4k&feature=youtu.be)
