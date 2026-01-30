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

  // ULF Metadata
  idx?: number                   // idx: Ob(𝓒) ↔ ℤ₇ ∈ {0,1,2,3,4,5,6}
  ulf_category?: string          // {𝕆,𝕂,ℙ,𝔹,𝕀,𝕄,𝕋}
  ulf_layer?: string             // {𝒮,𝒞,𝒱,𝒯,ℒ,𝒢,𝒜}
  n1?: number                    // Tensor coordinate
  n2?: number
  n3?: number
  n4?: number
  is_phi?: boolean               // Φ (state) vs Ψ (phase)
  lock_state?: string            // phi_lock | psi_lock | unlocked
  depth?: number                 // depth(n) = 4 - n
  nesting?: number               // {ⁿ|Φ⟩} level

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
    | "part-of-cluster" // Added for symptom → cluster edges
    | "targets-mechanism" // Added for intervention → mechanism edges
    | "evaluated-in" // Added for intervention → trial edges
  evidenceLevel?: EvidenceLevel
  weight?: number

  // ULF Metadata
  phi_berry?: number             // φ_Berry(Ψ,Φ) Berry phase
  hom_strength?: number          // ||Hom(Ψ,Φ)||²
  idx_distance?: number          // |idx(Ψ)-idx(Φ)|
  tensor_notation?: string       // |Φⁱ⟩⟨Ψʲ|
  operator?: string              // {ι,⟠,φ,lock,ℱ}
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

export type ClusterSpreadSettings = Record<string, number>
