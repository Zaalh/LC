# Long COVID Research Network Visualization

Een interactieve visualisatie tool voor het ontdekken en verkennen van het Long COVID onderzoeksnetwerk.

## Overzicht

Deze applicatie biedt een visuele weergave van het Long COVID onderzoeksnetwerk, inclusief:

- Interactieve netwerkgraaf met onderzoekers, publicaties en organisaties
- Automatische data discovery via externe API's (OpenAlex, CrossRef, etc.)
- Real-time filtering en zoekfunctionaliteit
- Donkere/lichte modus ondersteuning
- Responsive design voor desktop en mobiel

## Technologie Stack

- **Framework**: Next.js 14.2.35 met React 18
- **Database**: Supabase (PostgreSQL met Row Level Security)
- **Styling**: Tailwind CSS met shadcn/ui componenten
- **Graaf Visualisatie**: Force-directed graph layout
- **Data Sources**:
  - OpenAlex API voor academische papers
  - CrossRef API voor publicatie metadata
  - Semantic Scholar voor citaties
  - ORCID voor onderzoeker profielen
  - Europe PMC voor biomedische literatuur

## WHO Data Integration

Het netwerk bevat officieel WHO-materiaal over post-COVID-19 condition:

### WHO Global Clinical Platform for COVID-19
- **URL**: https://www.who.int/teams/health-care-readiness/post-covid-19-condition
- **Type**: Cohort & Registry
- **Beschrijving**: Internationaal klinisch dataplatform dat COVID-19 en post-COVID-19 conditions volgt in 40+ landen

### WHO Post COVID-19 Condition Factsheet
- **URL**: https://www.who.int/news-room/fact-sheets/detail/post-covid-19-condition-(long-covid)
- **Type**: Clinical Review
- **Beschrijving**: Officiële WHO klinische definitie, prevalentieschatting (~6% van geinfecteerden), en management richtlijnen

### WHO Post-COVID-19 Condition Definition (2021)
- **URL**: https://www.who.int/publications/i/item/WHO-2019-nCoV-Post_COVID-19_condition-Clinical_case_definition-2021.1
- **Type**: Guideline
- **Beschrijving**: Officiële clinical case definition voor post-COVID-19 condition

Deze WHO-bronnen zijn gekoppeld aan:
- Symptom clusters (Fatigue/PEM, Neurocognitive, Autonomic, Respiratory)
- Comorbidities (ME/CFS, POTS)
- Andere nationale surveillance bronnen (CDC, RIVM)

## RIVM Data Integration

Het netwerk bevat Nederlandse RIVM-data over COVID-19 en post-COVID:

### RIVM SARS-CoV-2 Surveillance (Weekly)
- **URL**: https://www.rivm.nl/coronavirus-covid-19/actueel
- **Type**: Cohort & Registry
- **Beschrijving**: Wekelijkse surveillance data met incidentie, ziekenhuisopnames en varianten in Nederland

### RIVM Post-COVID Monitoring NL
- **URL**: https://www.rivm.nl/coronavirus-covid-19/long-covid
- **Type**: Clinical Review
- **Beschrijving**: Nederlandse nationale monitoring van post-COVID condities, symptomen en zorggebruik

### RIVM/Nivel Long COVID Study
- **URL**: https://www.rivm.nl/long-covid
- **Type**: Cohort & Registry
- **Beschrijving**: Nederlands cohortonderzoek dat Long COVID symptomen en impact over tijd volgt

Deze RIVM-bronnen zijn gekoppeld aan:
- Alle 4 symptom clusters (Fatigue/PEM, Neurocognitive, Autonomic, Respiratory)
- Comorbidities (ME/CFS, POTS)
- WHO Global Clinical Platform (contributes-data-to relatie)
- WHO Post-COVID-19 Condition Definition (aligned-with relatie)
- CDC Post-COVID datasets (related relatie)
- Netherlands Population Context node

## Deployment

### Environment Variables

Kopieer `.env.example` naar `.env` en vul de volgende variabelen in:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

Deze krijg je van je Supabase project dashboard.

### Netlify Deployment

1. Connect je repository met Netlify
2. Configureer environment variables in Netlify dashboard
3. Deploy wordt automatisch getriggerd bij elke push

De `netlify.toml` is al geconfigureerd met de juiste build instellingen.

### Lokale Development

1. Clone de repository
2. Installeer dependencies: `npm install`
3. Configureer `.env` met je Supabase credentials
4. Start development server: `npm run dev`

### Functionaliteiten

1. **Netwerk Visualisatie**
   - Interactief force-directed graph
   - Zoom en pan ondersteuning
   - Klik op nodes voor details

2. **Data Discovery**
   - Automatische import van Long COVID onderzoek
   - Real-time zoeken naar nieuwe papers
   - Validatie van nodes en relaties

3. **Filtering & Zoeken**
   - Filter op node type (persoon, paper, organisatie)
   - Zoek binnen het netwerk
   - Expandeer nodes voor meer connecties

4. **Sidebar Navigatie**
   - Bekijk node details
   - Volg connecties
   - Export functionaliteit

## Project Structuur

```
├── app/
│   ├── api/longcovid-network/    # API endpoint voor data discovery
│   ├── layout.tsx                 # Root layout met theme provider
│   └── page.tsx                   # Hoofdpagina met netwerk client
├── components/
│   ├── network-client.tsx         # Client-side netwerk container
│   ├── network-graph.tsx          # Force-directed graph visualisatie
│   ├── network-sidebar.tsx        # Zijpaneel met filters en details
│   └── types.ts                   # TypeScript type definities
├── lib/
│   ├── data-discovery.ts          # External API integratie
│   ├── data-sources.ts            # Data source configuratie
│   ├── graph-validator.ts         # Node en edge validatie
│   └── initial-graph-data.ts      # Initiële dataset
└── public/                        # Statische assets
```

## Gebruik

### Netwerk Verkennen

1. Open de applicatie in bolt.new
2. Het netwerk laadt automatisch met initiële data
3. Klik en sleep om te navigeren
4. Scroll om in/uit te zoomen
5. Klik op nodes voor details

### Data Uitbreiden

1. Gebruik de search bar om te zoeken
2. Klik "Discover New Data" voor automatische expansie
3. Filter resultaten op type
4. Validatie voorkomt duplicaten automatisch

### Theme Wisselen

Klik op het theme toggle icoon (rechts boven) om te schakelen tussen licht en donker.

## API Endpoints

- `GET /api/longcovid-network` - Haalt Long COVID onderzoeksdata op
  - Query params: `query`, `maxResults`, `sources`

## Development

### Lokale Wijzigingen

Alle wijzigingen die je maakt in bolt.new worden automatisch herladen dankzij hot module replacement.

### Build Command

```bash
npm run build
```

### Code Stijl

Het project gebruikt:
- TypeScript voor type safety
- Tailwind CSS voor styling
- ESLint voor code kwaliteit

## Licentie

Dit project is gebouwd voor onderzoeks- en educatieve doeleinden.
