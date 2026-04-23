export type DataSourceType = "social-media" | "cohort-registry" | "omics-genetics" | "clinical-review"

export type EvidenceLevel = "cohort" | "ehr" | "rct" | "observational-small" | "patient-report" | "expert-opinion"

export type TrialStatus = "ongoing" | "completed" | "planned" | "recruiting"

export interface DataSource {
  id: string
  label: string
  type: DataSourceType
  url: string
  description: string
}

export interface Node {
  id: string
  label: string
  cluster: string
  layer: string
  emoji?: string
  stance?:
    | "pro-vaccine"
    | "anti-vaccine"
    | "researcher"
    | "treatment"
    | "policy"
    | "research-funding"
    | "advocacy"
    | "research"
    | "mechanism"
    | "symptom"
    | "neutral"
    | "data-point"
    | "experimental"
    | "condition"
    | "cluster" // Added for symptom clusters
    | "guideline" // Added for guidelines/definitions
    | "intervention" // Added for trial interventions
    | "trial-registry" // Added for trial meta-nodes
  mechanisms?: Mechanism[]
  sources?: string[]
  dataSourceType?: DataSourceType
  evidenceSummary?: string
  sourceCount?: number
  primarySources?: string[]
  trialStatus?: TrialStatus
  organizationName?: string
  year?: number
  guidelineUrl?: string
  x?: number
  y?: number
  vx?: number
  vy?: number
}

export type Mechanism =
  | "immune-dysregulation"
  | "autoimmunity"
  | "dysautonomia-pots"
  | "microclots-endothelial"
  | "mcas-histamine"
  | "mcas"
  | "hypermobility-heds-hsd"

export interface Edge {
  id: string
  source: string
  target: string
  relation:
    | "collaboration"
    | "affiliation"
    | "research"
    | "funding"
    | "engagement"
    | "related"
    | "coverage"
    | "targets"
    | "manages"
    | "reply"
    | "retweet"
    | "mention"
    | "follow"
    | "caused-by"
    | "prevalence"
    | "reported-by"
    | "leadership"
    | "shares-mechanism"
    | "cites"
    | "documented-in"
    | "derived-from"
    | "causes"
    | "affects"
    | "part-of-cluster"
    | "targets-mechanism"
    | "evaluated-in"
    | "overlaps"
    | "relates-to"
    | "studies"
    | "treats"
    | "contributes-to"
    | "indicates"
    | "correlates"
    | "reports"
    | "documented-in"
    | "contains"
    | "tested-in"
    | "prevents"
    | "documents"
    | "collaborates-with"
    | "defines"
    | "recommends"
    | "conducted-by"
    | "registers"
    | "managed-by"
  evidenceLevel?: EvidenceLevel
  weight?: number
  trialStatus?: TrialStatus
}

export interface GraphData {
  nodes: Node[]
  edges: Edge[]
}

export interface CDCRecord {
  indicator?: string
  group?: string
  state?: string
  subgroup?: string
  phase?: string
  time_period?: string
  time_period_label?: string
  value?: string | number
  lowci?: string | number
  highci?: string | number
  confidence_interval?: string
  quartile_range?: string
}

export interface CovidStats {
  actuals?: {
    cases?: number
    deaths?: number
    hospitalBeds?: {
      currentUsageCovid?: number
      currentUsageTotal?: number
      capacity?: number
    }
    icuBeds?: {
      currentUsageCovid?: number
      currentUsageTotal?: number
      capacity?: number
    }
  }
  metrics?: {
    caseDensity?: number
    testPositivityRatio?: number
    infectionRate?: number
  }
  lastUpdatedDate?: string
}

export interface CDCMetadata {
  totalRecords: number
  indicators: number
  states: number
  groups: number
  latestPeriod: string
  lastUpdated: string
}

export interface DiscoveryMetadata {
  newNodesCount: number
  newEdgesCount: number
  lastDiscovery: string
  sources: string[]
  liveFeed?: LiveFeedItem[]
  commitmentHash?: string
}

export interface LiveFeedItem {
  id: string
  timestamp: string
  source: string
  type: "treatment" | "symptom" | "research" | "biomarker" | "advocacy"
  title: string
  description: string
  relatedNodeIds: string[]
  url?: string
}

export interface LiveFeedMetadata {
  totalItems: number
  lastUpdate: string
  updateFrequency: string
  commitmentHash: string
  sources: Array<{ name: string; status: "live" | "cached" | "error" }>
}
