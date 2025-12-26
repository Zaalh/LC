import type { DataSource } from "@/components/types"

export const dataSources: DataSource[] = [
  // Social Media Studies
  {
    id: "ds_twitter_longcovid",
    label: "#longcovid Twitter deep-learning (1.35M posts)",
    type: "social-media",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9494218/",
    description: "Deep learning analysis of 1.35M #longcovid tweets revealing symptom patterns and sentiment",
  },
  {
    id: "ds_twitter_network",
    label: "Long COVID Twitter Network Analysis",
    type: "social-media",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10915926/",
    description: "Social network analysis of Long COVID discourse on Twitter",
  },

  // Cohorts & Registries
  {
    id: "ds_nih_recover",
    label: "NIH RECOVER Longitudinal Cohort",
    type: "cohort-registry",
    url: "https://recovercovid.org",
    description: "National research initiative tracking Long COVID symptoms and outcomes in thousands of patients",
  },
  {
    id: "ds_cdc_postcovid",
    label: "CDC Post-COVID Conditions Dataset",
    type: "cohort-registry",
    url: "https://data.cdc.gov/National-Center-for-Health-Statistics/Post-COVID-Conditions/gsea-w83j",
    description: "CDC surveillance data on post-COVID conditions by demographics and geography",
  },
  {
    id: "ds_datagov_postcovid",
    label: "US Post-COVID Conditions Survey (Data.gov)",
    type: "cohort-registry",
    url: "https://data.gov",
    description: "Public survey data on symptoms lasting ≥3 months post-COVID with demographics and outcomes",
  },
  {
    id: "ds_rivm_longcovid",
    label: "RIVM Long COVID Study / Nivel",
    type: "cohort-registry",
    url: "https://www.rivm.nl/long-covid",
    description: "Dutch cohort tracking Long COVID symptoms and impact over time",
  },
  {
    id: "ds_rivm_surveillance",
    label: "RIVM SARS-CoV-2 Surveillance (Weekly)",
    type: "cohort-registry",
    url: "https://www.rivm.nl/coronavirus-covid-19/actueel",
    description: "Weekly SARS-CoV-2 surveillance data including incidence, hospitalizations, and variants in the Netherlands",
  },
  {
    id: "ds_rivm_postcovid",
    label: "RIVM Post-COVID Monitoring NL",
    type: "clinical-review",
    url: "https://www.rivm.nl/coronavirus-covid-19/long-covid",
    description: "Dutch national monitoring of post-COVID conditions, symptoms, and healthcare utilization",
  },
  {
    id: "ds_n3c_ehr",
    label: "N3C EHR-based Long COVID Analysis",
    type: "cohort-registry",
    url: "https://ncats.nih.gov/n3c",
    description: "Electronic health records analysis of Long COVID trajectories from NIH N3C enclave",
  },
  {
    id: "ds_jhcls",
    label: "Johns Hopkins COVID Long Study",
    type: "cohort-registry",
    url: "https://www.hopkinsmedicine.org/coronavirus/covid-long-study",
    description: "Johns Hopkins longitudinal study of Long COVID patients",
  },
  {
    id: "ds_who_gcp",
    label: "WHO Global Clinical Platform for COVID-19",
    type: "cohort-registry",
    url: "https://www.who.int/teams/health-care-readiness/post-covid-19-condition",
    description: "International clinical data platform tracking COVID-19 and post-COVID-19 conditions across 40+ countries",
  },

  // Omics & Genetics
  {
    id: "ds_multiomics_ega",
    label: "Multi-omics Long COVID Dataset (EGA)",
    type: "omics-genetics",
    url: "https://ega-archive.org",
    description: "Comprehensive multi-omics data including transcriptomics, proteomics, and metabolomics",
  },
  {
    id: "ds_gwas_nature",
    label: "GWAS of Long COVID (Nature Genetics)",
    type: "omics-genetics",
    url: "https://www.nature.com/articles/s41588-023-01316-0",
    description: "Genome-wide association study identifying genetic risk factors for Long COVID",
  },

  // Clinical Reviews
  {
    id: "ds_nature_review",
    label: "Nature Reviews Microbiology – Long COVID Mechanisms",
    type: "clinical-review",
    url: "https://www.nature.com/articles/s41579-022-00846-2",
    description: "Comprehensive review of Long COVID mechanisms, findings, and recommendations",
  },
  {
    id: "ds_who_factsheet",
    label: "WHO General COVID-19 Factsheet",
    type: "clinical-review",
    url: "https://www.who.int/news-room/fact-sheets/detail/coronavirus-disease-(covid-19)",
    description: "WHO overview of COVID-19 disease characteristics and management",
  },
  {
    id: "ds_who_pcc_factsheet",
    label: "WHO Post COVID-19 Condition Factsheet",
    type: "clinical-review",
    url: "https://www.who.int/news-room/fact-sheets/detail/post-covid-19-condition-(long-covid)",
    description: "WHO clinical definition, prevalence (~6%), and management of post-COVID-19 condition",
  },
  {
    id: "ds_cdc_clinical",
    label: "CDC Clinical Overview of Long COVID",
    type: "clinical-review",
    url: "https://www.cdc.gov/long-covid/hcp/clinical-overview/index.html",
    description: "CDC clinical guidance for healthcare providers on Long COVID",
  },
]
