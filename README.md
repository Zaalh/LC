# Long COVID Research Network

Een interactieve kennisgraaf-visualisatie van het Long COVID onderzoeksecosysteem. De applicatie brengt onderzoekers, instellingen, patiëntenadvocaatgroepen, symptomen, biomedische mechanismen, behandelingen en databronnen samen in één dynamisch netwerk — verrijkt met live data uit publieke bronnen.

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/gilgameshqqi-4767s-projects/v0-network-preview)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/q5Ve3Xt3KYm)

---

## Wat doet deze applicatie?

De Long COVID Research Network app visualiseert een kennisgraaf van het Long COVID ecosysteem. Het netwerk toont hoe onderzoekers, medische instellingen, patiëntengroepen, symptomen, biomedische mechanismen en behandelingen met elkaar verbonden zijn.

Bij elke paginabezoek:
1. Wordt de statische graaf geladen en gevalideerd
2. Worden duplicaten automatisch opgeruimd
3. Wordt live data opgehaald van de CDC Post-COVID API
4. Wordt een autonome discovery-run uitgevoerd die zoekt naar nieuwe klinische trials (ClinicalTrials.gov), nieuwe symptomen (CDC), nieuwe biomarkers en instellingen
5. Worden nieuwe nodes en edges gemaand met de bestaande graaf
6. Wordt een SHA-256 commitment hash gegenereerd over de volledige graaf als bewijs van integriteit

---

## Architectuur

```
app/page.tsx                  (Server Component)
  ├── lib/initial-graph-data.ts     Statische graafdata (~100+ nodes, ~200+ edges)
  ├── lib/graph-validator.ts        Validatie en deduplicatie
  ├── lib/data-discovery.ts         Autonome discovery + merge logica
  ├── lib/data-sources.ts           13 externe databronnen (metadata)
  └── components/network-client.tsx (Client Component, state management)
        ├── components/network-sidebar.tsx   Filters, live feed, stats
        └── components/network-graph.tsx     Canvas-gebaseerde visualisatie

app/api/longcovid-network/route.ts  JSON API endpoint (GET)
```

### Data flow

```
Statische graaf (initial-graph-data.ts)
  ↓ validateGraphData() + deduplicateNodes/Edges()
  ↓ fetch CDC Post-COVID API → cdcMetadata
  ↓ discoverNewLongCovidData()
      ├─ ClinicalTrials.gov API  → nieuwe behandelingen
      ├─ CDC Conditions API      → nieuwe symptomen
      ├─ Vaste instellingen      → UC San Diego, Cornell, Columbia LC Centers
      ├─ Biomarkers              → TNF-α, IL-6, D-Dimer, CRP, ESR
      └─ Advocacy groepen        → Long COVID SOS, NL, UK
  ↓ mergeGraphData() → deduplicatie op ID en handtekening
  ↓ generateCommitmentHash() → SHA-256
  ↓ NetworkClient (client-side rendering)
```

---

## Graaf-structuur

### Node-lagen

| Laag | Kleur | Beschrijving |
|------|-------|--------------|
| `medical` | Cyaan `#06b6d4` | Onderzoekers en medische experts |
| `institutions` | Amber `#f59e0b` | Onderzoeksinstellingen en ziekenhuizen |
| `government` | Violet `#8b5cf6` | Overheidsinstanties (CDC, NIH, WHO) |
| `patients` | Paars `#a78bfa` | Patiëntengroepen |
| `advocacy` | Roze `#ec4899` | Advocacy organisaties |
| `symptoms` | Rood `#f43f5e` | Gerapporteerde symptomen |
| `research` | Groen `#10b981` | Onderzoeksgebieden en biomarkers |
| `treatments` | Blauw `#3b82f6` | Therapeutische aanpakken |
| `mechanisms` | Paars `#a855f7` | Biomedische mechanismen |
| `media` | Grijs `#6b7280` | Media en commentatoren |
| `data-source` | Geel `#eab308` | Datasets, cohorten, studies |
| `comorbidities` | Teal `#14b8a6` | Comorbiditeiten (ME/CFS, EDS, …) |

### Biomedische mechanismen

De zes centrale mechanisme-nodes vormen de kern van het netwerk:

- **Immune dysregulation** — afwijkende immuunactivering en cytokinedysbalans
- **Autoimmunity** — auto-antilichamen tegen eigen weefsels
- **Dysautonomia / POTS** — autonome disfunctie en posturaal orthostatisch tachycardiesyndroom
- **Microclots / endotheelschade** — microtrombose en vasculaire ontsteking
- **MCAS / histamineproblemen** — mestcelactiveringssyndromen
- **Hypermobiliteit / hEDS / HSD** — bindweefselproblematiek

### Edge-relaties

Edges beschrijven de aard van de verbinding:

| Relatie | Betekenis |
|---------|-----------|
| `collaboration` | Samenwerkingsverband |
| `cites` | Wetenschappelijke citatie |
| `shares-mechanism` | Gedeeld biologisch mechanisme |
| `caused-by` | Oorzakelijk verband |
| `targets` | Behandeling richt zich op mechanisme |
| `studies` | Instelling bestudeert onderwerp |
| `documented-in` | Bevindingen gedocumenteerd in dataset |
| `funding` | Financieringsrelatie |
| `affiliation` | Institutionele affiliatie |
| `research` | Onderzoeksrelatie |
| `indicates` | Biomarker-indicatie |
| `correlates` | Statistische correlatie |
| `overlaps` | Overlappende symptomen / mechanismen |
| `defines` | Richtlijn definieert conditie |
| `recommends` | Klinische aanbeveling |
| `evaluated-in` | Interventie geëvalueerd in trial |
| `contains` | Cluster bevat symptomen |

Elke edge kan optioneel een `evidenceLevel` bevatten:

| Niveau | Betekenis |
|--------|-----------|
| `rct` | Gerandomiseerde gecontroleerde trial |
| `cohort` | Cohortonderzoek |
| `ehr` | Elektronisch patiëntendossieranalyse |
| `observational-small` | Klein observationeel onderzoek |
| `patient-report` | Patiëntrapportage |
| `expert-opinion` | Expertopinie |

---

## Onderzoekers en instellingen in het netwerk

### Medische experts (selectie)

- **Dr. Akiko Iwasaki** (Yale) — immunoloog, virale persistentie
- **Dr. David Putrino** (Mt. Sinai) — revalidatiegeneeskunde
- **Dr. Amy Proal** (PolyBio) — microbioom en infectieziekte
- **Dr. Resia Pretorius** (Stellenbosch) — microclots en bloedstolling
- **Dr. Avindra Nath** (NIH) — neurologische manifestaties
- **Dr. David Systrom** (Brigham & Women's) — inspanningsintolerantie / CPET
- **Dr. Michael Peluso** (UCSF) — virale reservoirs
- **Dr. Lucinda Bateman** — ME/CFS en Long COVID comorbiditeit

### Instellingen (selectie)

- Mount Sinai Long COVID Center
- NIH RECOVER Initiative
- Yale Medicine
- UCSF Long COVID Clinic
- CDC Post-COVID Conditions Program
- WHO Post-COVID Task Force
- Johns Hopkins COVID Long Study

---

## Databronnen

De applicatie integreert 13 externe wetenschappelijke databronnen:

### Social media
| Bron | Beschrijving |
|------|--------------|
| #longcovid Twitter deep-learning (1.35M posts) | Deep learning analyse van 1,35 miljoen #longcovid tweets — symptoompatronen en sentiment |
| Long COVID Twitter Network Analysis | Sociale netwerkanalyse van Long COVID discussies op Twitter |

### Cohorten & registers
| Bron | Beschrijving |
|------|--------------|
| NIH RECOVER Longitudinal Cohort | Nationaal onderzoek dat Long COVID symptomen en uitkomsten volgt bij duizenden patiënten |
| CDC Post-COVID Conditions Dataset | CDC-surveillancedata over post-COVID condities per demografie en geografie |
| US Post-COVID Conditions Survey (Data.gov) | Publieke enquêtedata over symptomen ≥3 maanden na COVID |
| RIVM Long COVID Study / Nivel | Nederlands cohort dat Long COVID symptomen en impact volgt in de tijd |
| N3C EHR-based Long COVID Analysis | EHR-analyse van Long COVID trajecten uit de NIH N3C enclave |
| Johns Hopkins COVID Long Study | Longitudinale studie van Long COVID patiënten bij Johns Hopkins |

### Omics & genetica
| Bron | Beschrijving |
|------|--------------|
| Multi-omics Long COVID Dataset (EGA) | Transcriptomics, proteomics en metabolomics data |
| GWAS of Long COVID (Nature Genetics) | Genoomwijd associatieonderzoek naar genetische risicofactoren voor Long COVID |

### Klinische reviews
| Bron | Beschrijving |
|------|--------------|
| Nature Reviews Microbiology – Long COVID Mechanisms | Uitgebreide review van Long COVID mechanismen, bevindingen en aanbevelingen |
| WHO Long COVID Fact Sheet | WHO klinische definitie en overzicht van post-COVID conditie |
| CDC Clinical Overview of Long COVID | CDC klinische richtlijnen voor zorgverleners over Long COVID |

---

## Autonome discovery

Bij elke server-side render voert de applicatie een autonome discovery-cyclus uit:

### Bronnen die worden bevraagd

1. **ClinicalTrials.gov API v2** — Ophalen van de 10 meest recent bijgewerkte Long COVID studies. Unieke interventienamen worden geëxtraheerd en als behandelingsnodes toegevoegd aan de graaf, verbonden met het virale persistentiemechanisme.

2. **CDC Post-COVID Conditions API** — Ophalen van maximaal 200 records. Unieke symptomindicatoren worden als symptoomnodes toegevoegd, verbonden met het immuundysregulatimechanisme.

3. **Vaste nieuwe instellingen** — UC San Diego Long COVID Center, Cornell Long COVID Clinic, Columbia Post-COVID Care — verbonden met NIH RECOVER en kernmechanismen.

4. **Biomarkers** — TNF-α, IL-6, D-Dimer, CRP, ESR — verbonden met mechanismen en bestaande onderzoekers.

5. **Advocacy groepen** — Long COVID SOS (US), Long COVID Nederland, Long COVID Support UK — verbonden met Body Politic en kernsymptomen.

### Merge-logica

De merge-functie filtert duplicaten op twee niveaus:
- Duplicate node-ID's worden overgeslagen
- Duplicate edge-handtekeningen (`source→target:relation`) worden overgeslagen

Na de merge volgt een extra deduplicatieronde via `deduplicateNodes()` en `deduplicateEdges()`.

### Commitment hash

Na elke discovery-cyclus wordt een SHA-256 hash gegenereerd over de volledige graaf (nodes, edges, tijdstempel). Deze hash is zichtbaar in de sidebar onder "Evidence Authentication" en maakt manipulatie van het netwerk detecteerbaar.

---

## UI en interactie

### NetworkGraph (Canvas)

De graaf wordt gerenderd op een HTML5 Canvas met een force-directed simulatie:

- **Repulsiekracht** — nodes stoten elkaar af (inversekwadraat, kracht 1500)
- **Clusteraantrekking** — nodes worden naar hun clustercentrum getrokken
- **Spring-krachten** — verbonden nodes worden naar een optimale afstand (120px) getrokken
- **Demping** — snelheidsdemping van 0,85 per frame
- **300 simulatiestappen** bij initialisatie, daarna stilstaand (tenzij gesleept)

**Muisinteracties:**
- Hover over een node — visuele highlight met gloed, verbonden nodes worden groter
- Klik op een node — selecteer de node (toon details in sidebar)
- Sleep een geselecteerde node — herpositioneer handmatig
- Klik op lege ruimte — deselecteer

**Knoppen (rechtsbovenhoek van de canvas):**
- **Focus: ON/OFF** — toon alleen de geselecteerde node en zijn 2-hop buren
- **Clear Selection** — deselecteer huidige node (verschijnt alleen bij selectie)

**Centertekst** — toont het aantal nodes en verbindingen in het huidige gefilterde netwerk.

**Legenda** (linksonder in de canvas) — kleuren per nodetype.

### NetworkSidebar

De zijbalk (340px breed) bevat:

1. **Selected Node** — details van de geselecteerde node: label, laag, evidencesamenvatting, aantal bronnen, en gesorteerde lijst van directe verbindingen met relatietype, evidenceniveau en gewicht.

2. **Auto-Discovery Active** — wordt getoond wanneer discovery nieuwe nodes heeft gevonden. Toont: aantal nieuwe nodes, aantal nieuwe verbindingen, gebruikte databronnen, tijdstip van laatste update.

3. **Network Layers** — checkboxes om lagen aan/uit te zetten. Standaard aan: symptoms, research, mechanisms, treatments, media, data, data-source. Optioneel: patients, medical, government, advocacy, institutions, comorbidities.

4. **Data Sources** — filteren op type (social media, cohorten, omics, klinische reviews) + lijst met directe links naar alle externe bronnen.

5. **Live Feed** — real-time stroom van de laatste 10 ontdekkingen uit de autonome discovery, met type-indicatoren en tijdstempel.

6. **Live Data Stream** — CDC Post-COVID statistieken: aantal records, indicatoren, demografieën, meest recente periode.

7. **Live Indicators** — netwerkoverzicht met totaal aantal nodes en verbindingen, waarvan visible, plus discovery-delta's.

8. **Evidence Authentication** — SHA-256 commitment hash van de volledige graaf.

### API endpoint

`GET /api/longcovid-network` — levert de volledige verrijkte graaf als JSON:

```json
{
  "nodes": [
    {
      "id": "iwasaki",
      "label": "Dr. Akiko Iwasaki (Yale)",
      "type": "medical",
      "group": "Medical Experts",
      "metadata": { "stance": "researcher", "cluster": "Medical Experts", "layer": "medical", "sources": [] }
    }
  ],
  "edges": [
    {
      "source": "iwasaki",
      "target": "mech_immune_dysreg",
      "relation": "studies",
      "weight": 1
    }
  ],
  "metadata": {
    "totalNodes": 120,
    "totalEdges": 250,
    "lastUpdated": "2026-04-23T12:00:00.000Z",
    "dataSources": ["NIH RECOVER", "CDC Post-COVID Conditions", "..."]
  }
}
```

---

## Technische stack

| Onderdeel | Technologie |
|-----------|-------------|
| Framework | Next.js 16 (App Router, Server Components) |
| Taal | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| UI primitieven | Radix UI |
| Visualisatie | HTML5 Canvas (geen externe grafiek-bibliotheek) |
| Iconset | Lucide React |
| Deployment | Vercel |
| Revalidatie | ISR — elke 3600 seconden |

---

## Projectstructuur

```
├── app/
│   ├── layout.tsx                  Root layout (dark theme)
│   ├── page.tsx                    Server Component — data fetching & discovery
│   ├── globals.css                 Globale stijlen
│   └── api/
│       └── longcovid-network/
│           └── route.ts            REST API endpoint (GET)
│
├── components/
│   ├── types.ts                    Gedeelde TypeScript typen (Node, Edge, GraphData, …)
│   ├── network-client.tsx          Client Component — state & compositie
│   ├── network-graph.tsx           Canvas force-directed graaf
│   ├── network-sidebar.tsx         Sidebar met filters, feed en stats
│   └── theme-provider.tsx          Next-themes wrapper
│
├── lib/
│   ├── initial-graph-data.ts       Statische graafdata (nodes + edges)
│   ├── data-sources.ts             Metadata van 13 externe databronnen
│   ├── data-discovery.ts           Autonome discovery + merge + hash
│   ├── graph-validator.ts          Validatie en deduplicatie utilities
│   └── utils.ts                    Tailwind cn() helper
│
└── public/
    └── icon.svg                    App-icoon
```

---

## Lokale ontwikkeling

```bash
# Dependencies installeren
npm install

# Development server starten
npm run dev

# Typecheck uitvoeren
npx tsc --noEmit

# Productie build maken
npm run build
```

De applicatie draait op `http://localhost:3000`.

> **Let op:** de autonome discovery doet externe HTTP-verzoeken naar ClinicalTrials.gov en data.cdc.gov bij het laden van de pagina. Bij een trage verbinding kan de eerste load enkele seconden duren.

---

## Deployment

De applicatie is geconfigureerd voor deployment op Vercel via automatische GitHub-integratie. Elke push naar de `main` branch triggert een nieuwe deployment.

Live omgeving: **[https://vercel.com/gilgameshqqi-4767s-projects/v0-network-preview](https://vercel.com/gilgameshqqi-4767s-projects/v0-network-preview)**
