---
title: 'Ergo Infrastructure DAO: Decentralizacja Kręgosłupa Ekosystemu Ergo'
date: 2025-08-13T08:00:00.000Z
slug: Ergo-Infrastructure-DAO-Decentralizing-the-Backbone-of-the-Ergo-Ecosystem
author: Ergo Platform
blogPhoto: /img/uploads/dao_4bb9b2ff23.jpg
tags:
  - DAOs
---
Misja Ergo zawsze była zakorzeniona w decentralizacji, nie tylko na warstwie konsensusu, ale w całym stosie. Z uruchomieniem **Ergo Infrastructure DAO (InfraDAO)** ta wizja rozszerza się na usługi i infrastrukturę, które codziennie zasilają ekosystem.

InfraDAO jest teraz oficjalnie aktywne na [Paideia](https://app.paideia.im/ergoinfradao), po udanym głosowaniu w sprawie zarządzania. To, co zaczęło się jako oddolna propozycja z grupy współpracowników **Sigmanauts**—na czele z ulubionym Sigmanautem wszystkich, **qx**, znanym z wystąpień na Ergo AMA i wszędzie indziej w ekosystemie—teraz przekształciło się w inicjatywę należącą do społeczności, która zmieni sposób, w jaki dostarczane i utrzymywane są usługi podstawowe.

---

## Czym jest Ergo Infrastructure DAO?

InfraDAO to zdecentralizowana, zarządzana przez rówieśników sieć dostawców infrastruktury odpowiedzialnych za utrzymanie kluczowych usług w ekosystemie Ergo. Obejmuje to:

* Pełne węzły i API
* Eksploratory blockchain
* Infrastruktura testnet i wydobycia
* Dokumentacja społeczności i lustra
* Narzędzia takie jak SigmaSpace, ErgoDocs i Sigmaverse
* Przyszłe hostowanie i zarządzanie ergoplatform.org

To DAO zmniejszy zależność od Ergo Foundation i zapewni, że infrastruktura będzie odporna na cenzurę, tolerancyjna na błędy i przejrzysto zarządzana.

---

## Dlaczego to ważne

Do tej pory wiele z infrastruktury Ergo, w tym publiczne punkty końcowe, eksploratory bloków i hostowana dokumentacja, było utrzymywane przez **Ergo Foundation**, a później przez **Developer DAO**. Chociaż ten model zapewniał wczesną stabilność i niezawodność, stworzył również centralne punkty zależności.

InfraDAO zmienia to, rozdzielając odpowiedzialności w globalnej, samodzielnie zarządzanej sieci współpracowników, którzy uruchamiają i utrzymują stos. Zapewnia:

* Bardziej odporne i geograficznie rozproszone usługi
* Długoterminową zrównoważoność bez zależności od Fundacji
* Kontrolę społeczności nad zarządzaniem i wdrażaniem
* Naprawdę zdecentralizowany model operacyjny, który odpowiada podstawowym zasadom Ergo

---

## Co już działa i zostało przeniesione

InfraDAO już poczyniło postępy. Trzy maszyny o wysokiej wydajności, równoważone obciążeniem w wielu punktach końcowych, są teraz aktywne i zsynchronizowane z użyciem szybszego zaplecza pamięci masowej **RocksDB**:

* [explorer-p2p.ergoplatform.com](https://explorer-p2p.ergoplatform.com)
* [graphql-p2p.ergoplatform.com](https://graphql-p2p.ergoplatform.com)
* [api-p2p.ergoplatform.com](https://api-p2p.ergoplatform.com)
* [node-p2p.ergoplatform.com](https://node-p2p.ergoplatform.com/panel) (kompatybilne z HTTPS dla portfeli)

Te punkty końcowe są **w pełni kompatybilne z portfelami mobilnymi i opartymi na przeglądarkach** i stanowią fundament dla zdecentralizowanego dostępu do sieci Ergo.

Możesz monitorować czas działania i dostępność węzłów za pośrednictwem publicznego panelu:
[Ergo Infrastructure DAO – Panel Statusu w Czasie Rzeczywistym](https://infra-p2p.ergoplatform.com/cgi-bin/dashboard.cgi)

---

## P2P, Równoważenie Obciążenia i Operatorzy Społecznościowi

Chociaż „P2P” odnosi się tutaj luźno do rozproszonej sieci, infrastruktura jest naprawdę zarządzana przez społeczność. Początkowe równoważenie obciążenia będzie obejmować maszyny obsługiwane przez:

* qx (trzy węzły)
* Jumei
* 2ndTL Mining
* Sheetoshi

Są one strategicznie rozmieszczone, aby wspierać globalne równoważenie obciążenia oparte na geolokalizacji. Więcej maszyn społecznościowych zostanie dodanych w miarę rozwoju DAO, tworząc w pełni zdecentralizowany i globalnie odporny kręgosłup.

Proces selekcji nowych uczestników będzie obejmował:

1. **Statyczny adres IP**
2. **Wystarczająca przepustowość przesyłania**
3. **Podstawowe zrozumienie infrastruktury** (lub umiejętność śledzenia instrukcji konfiguracji w wierszu poleceń)
4. **Adres do wysyłki** wstępnie skonfigurowanego węzła lub eksploratora (dostarczonego bezpłatnie)

---

## Od pomysłu do realizacji: Zbudowane przez społeczność

InfraDAO zaczęło się jako wewnętrzna inicjatywa wśród Sigmanauts. Uznając potrzebę decentralizacji infrastruktury, **qx** zaproponował utworzenie DAO i poprowadził jego wdrożenie.

W lipcu 2025 roku propozycja dotycząca **50,000 \$PAIDEIA** została pomyślnie przyjęta na Paideia. Te fundusze pokrywają koszty uruchomienia, takie jak przygotowanie maszyn, wysyłka i wprowadzenie współpracowników. Token DAO jest teraz aktywny, a zarządzanie jest w toku.

---

## Wymagania techniczne

**Wymagania sprzętowe i sieciowe:**
* Przepustowość przesyłania: 50 Mbps lub więcej
* Opóźnienie: \~100ms lub mniej do twojego lokalnego regionu
* IPv4: Statyczny lub długoterminowy dynamiczny IP
* Specyfikacje maszyny:
  * Ubuntu OS
  * 16GB RAM (32GB zalecane)
  * 1TB SSD
  * Umiejętności dostępu do Docker, tmux, SSH i edytowania konfiguracji

Te systemy są zoptymalizowane pod kątem wysokiej dostępności i obecnie obsługują ruch produkcyjny przez punkty końcowe z równoważeniem obciążenia.

---

## Nie tylko hosting: Przyszła ekspansja

Chociaż pierwsza faza InfraDAO koncentruje się na hostingu, rozwinie się, aby wspierać:

* Utrzymanie i monitorowanie infrastruktury
* Aktualizacje zależności i bezpieczeństwa
* Orkiestrację Dockera i wdrażanie oprogramowania
* Zarządzanie CMS dla ergoplatform.org
* Publikację i aktualizacje dokumentacji
* Usługi hostingowe takie jak SigmaSpace, ErgoDocs i Sigmaverse

To otwiera uczestnictwo dla administratorów systemów, programistów backendowych, utrzymujących treści i innych współpracowników poza operatorami węzłów.

---

## Aktualny status

* DAO aktywne na Paideia
* Pomyślnie przyjęta początkowa propozycja finansowania
* Token wyemitowany i głosowanie aktywne
* Pierwsza fala infrastruktury aktywna i operacyjna
* Publiczny panel monitorowania online
* Następnie: dodatkowi współpracownicy i globalna ekspansja

---

## Jak się zaangażować

Jeśli masz umiejętności techniczne i chcesz uruchamiać infrastrukturę, utrzymywać czas działania, aktualizować strony lub uczestniczyć w zarządzaniu DAO, teraz jest czas, aby się zaangażować.

→ Dołącz do DAO lub śledź propozycje tutaj:
[https://app.paideia.im/ergoinfradao](https://app.paideia.im/ergoinfradao)

→ Monitoruj status infrastruktury:
[https://infra-p2p.ergoplatform.com/cgi-bin/dashboard.cgi](https://infra-p2p.ergoplatform.com/cgi-bin/dashboard.cgi)

---

## Ostateczne myśli

Uruchomienie Ergo Infrastructure DAO to ważny krok w kierunku pełnej decentralizacji stosu, autonomii, kontroli społeczności i zrównoważoności misji napędzającego ekosystem blockchain.

Z zarządzaniem na łańcuchu, infrastrukturą należącą do społeczności i globalnymi współpracownikami już uruchamiającymi krytyczne usługi, Ergo pokazuje, jak wygląda prawdziwa decentralizacja.

Pomóż zbudować fundament. Zaangażuj się.
