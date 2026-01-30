// Long COVID data discovery and enrichment service
export interface DiscoveredData {
  newNodes: Array<{ id: string; label: string; cluster: string; layer: string; stance: string; emoji?: string }>
  newEdges: Array<{ id: string; source: string; target: string; relation: string }>
  timestamp: string
  sources: string[]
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

// Autonomous search and discovery of new Long COVID information
export async function discoverNewLongCovidData(): Promise<DiscoveredData & { liveFeed: LiveFeedItem[] }> {
  const newNodes: DiscoveredData["newNodes"] = []
  const newEdges: DiscoveredData["newEdges"] = []
  const sources: string[] = []
  const liveFeed: LiveFeedItem[] = []

  try {
    // Helper function to generate varied timestamps (last 24 hours)
    const generateRecentTimestamp = (hoursAgo: number) => {
      const date = new Date()
      date.setHours(date.getHours() - hoursAgo)
      return date.toISOString()
    }

    let timestampOffset = 0.5 // Start with 30 minutes ago

    // 1. Search for new Long COVID treatments and clinical trials
    const treatmentResponse = await fetch(
      "https://clinicaltrials.gov/api/v2/studies?query.cond=Long%20COVID&pageSize=10&sort=LastUpdatePostDate:desc",
      { next: { revalidate: 3600 } },
    ).catch(() => null)

    if (treatmentResponse?.ok) {
      const treatmentData = await treatmentResponse.json()
      sources.push("ClinicalTrials.gov")

      // Process trials and create rich feed items
      treatmentData?.studies?.slice(0, 5).forEach((study: any) => {
        const protocol = study.protocolSection
        const identification = protocol?.identificationModule
        const status = protocol?.statusModule
        const description = protocol?.descriptionModule
        const conditions = protocol?.conditionsModule?.conditions || []
        const interventions = protocol?.armsInterventionsModule?.interventions || []

        if (!identification?.nctId) return

        const title = identification.officialTitle || identification.briefTitle || "Clinical Trial"
        const briefSummary = description?.briefSummary || "New clinical trial investigating Long COVID treatments"
        const nctId = identification.nctId
        const studyStatus = status?.overallStatus || "Unknown"
        const lastUpdate = status?.lastUpdatePostDateStruct?.date

        // Use the real last update date from ClinicalTrials.gov
        const realTimestamp = lastUpdate ? new Date(lastUpdate).toISOString() : new Date().toISOString()

        // Add to live feed with rich information
        liveFeed.push({
          id: `feed_trial_${nctId}`,
          timestamp: realTimestamp,
          source: "ClinicalTrials.gov",
          type: "treatment",
          title: title.length > 100 ? title.substring(0, 97) + "..." : title,
          description: `Status: ${studyStatus}. ${briefSummary.substring(0, 150)}${briefSummary.length > 150 ? "..." : ""}`,
          relatedNodeIds: [],
          url: `https://clinicaltrials.gov/study/${nctId}`,
        })
        timestampOffset += 0.5 // Increment by 30 minutes

        // Extract unique interventions from this trial
        interventions.slice(0, 3).forEach((intervention: any) => {
          if (intervention.name && intervention.name.length < 50) {
            const id = `treat_${intervention.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "_")
              .substring(0, 30)}`

            newNodes.push({
              id,
              label: intervention.name,
              cluster: "Emerging Treatments",
              layer: "treatments",
              stance: "experimental",
              emoji: "💊",
            })

            // Connect to viral persistence mechanism
            newEdges.push({
              id: `edge_${id}_viral`,
              source: id,
              target: "mech_viral_persist",
              relation: "targets",
            })

            // Add intervention to related nodes
            if (liveFeed.length > 0) {
              liveFeed[liveFeed.length - 1].relatedNodeIds.push(id)
            }
          }
        })
      })
    }

    // 2. Fetch CDC Post-COVID demographic data
    const cdcResponse = await fetch("https://data.cdc.gov/resource/gsea-w83j.json?$limit=200", {
      next: { revalidate: 3600 },
    }).catch(() => null)

    if (cdcResponse?.ok) {
      const cdcData = await cdcResponse.json()
      sources.push("CDC Post-COVID Conditions")

      // Process CDC data with demographics and prevalence
      const symptomData = new Map<
        string,
        { count: number; percentage?: string; demographics: string[]; timeperiod?: string }
      >()

      cdcData?.forEach((record: any) => {
        if (record.indicator && !record.indicator.includes("Total")) {
          const existing = symptomData.get(record.indicator) || {
            count: 0,
            demographics: [],
            percentage: record.value,
            timeperiod: record.time_period,
          }
          existing.count++
          if (record.group && !existing.demographics.includes(record.group)) {
            existing.demographics.push(record.group)
          }
          symptomData.set(record.indicator, existing)
        }
      })

      // Convert to array and sort by count
      const sortedSymptoms = Array.from(symptomData.entries())
        .sort(([, a], [, b]) => b.count - a.count)
        .slice(0, 5)

      sortedSymptoms.forEach(([symptom, data]) => {
        const id = `symp_${symptom
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_")
          .substring(0, 30)}`

        if (id.length > 10) {
          newNodes.push({
            id,
            label: symptom,
            cluster: "CDC Symptoms",
            layer: "symptoms",
            stance: "documented",
            emoji: "🩺",
          })

          // Connect to immune dysregulation
          newEdges.push({
            id: `edge_${id}_immune`,
            source: id,
            target: "mech_immune_dys",
            relation: "caused-by",
          })

          // Add rich live feed item
          const demographics = data.demographics.slice(0, 3).join(", ")
          const prevalenceInfo = data.percentage ? ` (${data.percentage}% prevalence)` : ""

          // Parse time period to get a real timestamp (e.g., "Jan 14 - Jan 20, 2025")
          let cdcTimestamp = new Date().toISOString()
          if (data.timeperiod) {
            const periodMatch = data.timeperiod.match(/(\w{3})\s+(\d{1,2})\s*-\s*(\w{3})\s+(\d{1,2}),\s*(\d{4})/)
            if (periodMatch) {
              const [, , , endMonth, endDay, year] = periodMatch
              const monthMap: { [key: string]: number } = {
                Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
                Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11
              }
              const monthNum = monthMap[endMonth]
              if (monthNum !== undefined) {
                cdcTimestamp = new Date(parseInt(year), monthNum, parseInt(endDay)).toISOString()
              }
            }
          }

          liveFeed.push({
            id: `feed_cdc_${id}_${Date.now()}`,
            timestamp: cdcTimestamp,
            source: "CDC",
            type: "symptom",
            title: `CDC Reports: ${symptom}`,
            description: `Documented in ${data.count} demographic groups${prevalenceInfo}. Most affected: ${demographics || "multiple populations"}${data.timeperiod ? `. Period: ${data.timeperiod}` : ""}.`,
            relatedNodeIds: [id],
            url: "https://data.cdc.gov/dataset/Post-COVID-Conditions/gsea-w83j",
          })
          timestampOffset += 0.7 // Increment by ~42 minutes
        }
      })
    }

    // 3. Add research institutions actively studying Long COVID
    const newInstitutions = [
      {
        id: "ucsd_lc",
        label: "UC San Diego Long COVID Center",
        target: "ucsd",
        description: "Leading research center studying microclot formation and immune dysregulation in Long COVID patients",
        focus: ["Microclots", "Immune Response"],
      },
      {
        id: "cornell_lc",
        label: "Cornell Long COVID Clinic",
        target: "cornell",
        description: "Multidisciplinary clinic providing comprehensive care and conducting research on treatment protocols",
        focus: ["Clinical Trials", "Treatment Protocols"],
      },
      {
        id: "columbia_lc",
        label: "Columbia Post-COVID Care",
        target: "columbia",
        description: "Research program investigating autonomic dysfunction and neurological manifestations of Long COVID",
        focus: ["Dysautonomia", "Neurological Symptoms"],
      },
    ]

    newInstitutions.forEach((inst) => {
      newNodes.push({
        id: inst.id,
        label: inst.label,
        cluster: "Healthcare",
        layer: "institutions",
        stance: "research",
        emoji: "🏥",
      })

      // Connect to NIH RECOVER
      newEdges.push({
        id: `edge_${inst.id}_recover`,
        source: inst.id,
        target: "nih_recover",
        relation: "collaboration",
      })

      // Connect to key mechanisms they research
      newEdges.push(
        {
          id: `edge_${inst.id}_mech1`,
          source: inst.id,
          target: "mech_microclots",
          relation: "studies",
        },
        {
          id: `edge_${inst.id}_mech2`,
          source: inst.id,
          target: "mech_dysautonomia",
          relation: "studies",
        },
      )

      // Note: Institutions are added to graph but not to live feed
      // as they are static network entities, not real-time updates
    })

    // 4. Add emerging biomarkers being studied
    const biomarkers = [
      {
        id: "biomarker_tnf",
        label: "TNF-α Elevation",
        mechanism: "mech_immune_dysreg",
        description: "Tumor Necrosis Factor-alpha shows persistent elevation in Long COVID patients",
        significance: "Indicates ongoing inflammatory response",
      },
      {
        id: "biomarker_il6",
        label: "IL-6 Levels",
        mechanism: "mech_immune_dysreg",
        description: "Interleukin-6 abnormalities linked to symptom severity",
        significance: "Key marker for immune dysregulation",
      },
      {
        id: "biomarker_ddimer",
        label: "D-Dimer Abnormalities",
        mechanism: "mech_microclots",
        description: "Elevated D-Dimer levels suggest microclot formation",
        significance: "Potential indicator of vascular complications",
      },
      {
        id: "biomarker_crp",
        label: "C-Reactive Protein",
        mechanism: "mech_immune_dysreg",
        description: "C-Reactive Protein elevation correlates with fatigue severity",
        significance: "General inflammation marker",
      },
      {
        id: "biomarker_esr",
        label: "Elevated ESR",
        mechanism: "mech_immune_dysreg",
        description: "Erythrocyte Sedimentation Rate abnormalities persist in chronic phase",
        significance: "Non-specific but consistent finding",
      },
    ]

    biomarkers.slice(0, 3).forEach((bio, index) => {
      newNodes.push({
        id: bio.id,
        label: bio.label,
        cluster: "Biomarkers",
        layer: "research",
        stance: "research",
        emoji: "🔬",
      })

      newEdges.push({
        id: `edge_${bio.id}_mech`,
        source: bio.id,
        target: bio.mechanism,
        relation: "indicates",
      })

      newEdges.push({
        id: `edge_iwasaki_${bio.id}`,
        source: "iwasaki",
        target: bio.id,
        relation: "studies",
      })

      if (index > 0) {
        const previousBio = biomarkers[index - 1]
        newEdges.push({
          id: `edge_${bio.id}_${previousBio.id}`,
          source: bio.id,
          target: previousBio.id,
          relation: "correlates",
        })
      }

      newEdges.push({
        id: `edge_${bio.id}_omics`,
        source: bio.id,
        target: "ds_omics",
        relation: "documented-in",
      })

      // Note: Biomarkers are added to graph but not to live feed
      // as they are research entities, not real-time updates
    })

    // 5. Add patient advocacy groups
    const advocacyGroups = [
      {
        id: "longcovidsos",
        label: "Long COVID SOS",
        country: "US",
        description: "US-based advocacy organization pushing for research funding and patient support",
        focus: "Policy advocacy and research awareness",
      },
      {
        id: "longcovidnl",
        label: "Long COVID Nederland",
        country: "NL",
        description: "Dutch patient network providing community support and healthcare navigation",
        focus: "Patient support and healthcare access",
      },
      {
        id: "longcoviduk",
        label: "Long COVID Support UK",
        country: "UK",
        description: "UK support group offering resources and connecting patients with specialists",
        focus: "Community building and specialist referrals",
      },
    ]

    advocacyGroups.slice(0, 2).forEach((group) => {
      newNodes.push({
        id: group.id,
        label: group.label,
        cluster: "Patient Advocacy",
        layer: "patient_groups",
        stance: "advocacy",
        emoji: "👥",
      })

      // Connect to Body Politic (established group)
      newEdges.push({
        id: `edge_${group.id}_bp`,
        source: group.id,
        target: "body_politic",
        relation: "collaboration",
      })

      // Connect to symptoms they highlight
      newEdges.push(
        {
          id: `edge_${group.id}_fatigue`,
          source: group.id,
          target: "fatigue",
          relation: "reports",
        },
        {
          id: `edge_${group.id}_pem`,
          source: group.id,
          target: "pem",
          relation: "reports",
        },
      )

      // Note: Advocacy groups are added to graph but not to live feed
      // as they are network entities, not real-time updates
    })

    // 6. Search PubMed for recent Long COVID research papers
    try {
      const pubmedSearchResponse = await fetch(
        "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=long+covid+OR+post+covid+condition&retmode=json&retmax=5&sort=date",
        { next: { revalidate: 3600 } },
      ).catch(() => null)

      if (pubmedSearchResponse?.ok) {
        const searchData = await pubmedSearchResponse.json()
        const pmids = searchData?.esearchresult?.idlist || []

        if (pmids.length > 0) {
          sources.push("PubMed")

          // Fetch details for the papers
          const detailsResponse = await fetch(
            `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${pmids.join(",")}&retmode=json`,
            { next: { revalidate: 3600 } },
          ).catch(() => null)

          if (detailsResponse?.ok) {
            const detailsData = await detailsResponse.json()

            pmids.slice(0, 3).forEach((pmid: string) => {
              const paper = detailsData?.result?.[pmid]
              if (!paper) return

              const title = paper.title || "Recent Research Publication"
              const authors = paper.authors?.slice(0, 2).map((a: any) => a.name).join(", ") || "Multiple authors"
              const journal = paper.source || "Research Journal"
              const pubdate = paper.pubdate || new Date().toISOString().split("T")[0]

              // Convert publication date to ISO timestamp
              const pubTimestamp = new Date(pubdate).toISOString()

              liveFeed.push({
                id: `feed_pubmed_${pmid}`,
                timestamp: pubTimestamp,
                source: "PubMed",
                type: "research",
                title: title.length > 100 ? title.substring(0, 97) + "..." : title,
                description: `Published in ${journal} (${pubdate}). Authors: ${authors}. Latest research on Long COVID mechanisms and treatments.`,
                relatedNodeIds: [],
                url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
              })
              timestampOffset += 0.8 // Increment by ~48 minutes
            })
          }
        }
      }
    } catch (pubmedError) {
      console.error("[v0] PubMed fetch error:", pubmedError)
    }

    console.log(
      `[v0] Autonomous discovery completed: ${newNodes.length} nodes, ${newEdges.length} edges, ${liveFeed.length} feed items`,
    )
  } catch (error) {
    console.error("[v0] Discovery error:", error)
    sources.push("Error: Some sources unavailable")
  }

  return {
    newNodes,
    newEdges,
    timestamp: new Date().toISOString(),
    sources,
    liveFeed,
  }
}

// Merge discovered data with existing graph data
export function mergeGraphData(
  existingData: any,
  discoveredData: DiscoveredData & { liveFeed: LiveFeedItem[] },
): { nodes: any[]; edges: any[]; newCount: number } {
  const existingNodeIds = new Set(existingData.nodes.map((n: any) => n.id))

  const existingEdgeSignatures = new Set(existingData.edges.map((e: any) => `${e.source}→${e.target}:${e.relation}`))
  const existingEdgeIds = new Set(existingData.edges.map((e: any) => e.id))

  // Filter out duplicates by both ID and signature
  const uniqueNewNodes = discoveredData.newNodes.filter((n) => !existingNodeIds.has(n.id))
  const uniqueNewEdges = discoveredData.newEdges.filter((e) => {
    const signature = `${e.source}→${e.target}:${e.relation}`
    return !existingEdgeIds.has(e.id) && !existingEdgeSignatures.has(signature)
  })

  const duplicateCount =
    discoveredData.newNodes.length - uniqueNewNodes.length + (discoveredData.newEdges.length - uniqueNewEdges.length)

  console.log(
    `[v0] Merging: ${uniqueNewNodes.length} new nodes, ${uniqueNewEdges.length} new edges (${duplicateCount} duplicates filtered)`,
  )

  const mergedNodes = [...existingData.nodes, ...uniqueNewNodes]
  const mergedEdges = [...existingData.edges, ...uniqueNewEdges]

  const { cleaned: cleanedNodes, removed: nodesRemoved } = deduplicateNodes(mergedNodes)
  const { cleaned: cleanedEdges, removed: edgesRemoved } = deduplicateEdges(mergedEdges)

  if (nodesRemoved > 0 || edgesRemoved > 0) {
    console.log(`[v0] Final cleanup: removed ${nodesRemoved} duplicate nodes, ${edgesRemoved} duplicate edges`)
  }

  return {
    nodes: cleanedNodes,
    edges: cleanedEdges,
    newCount: uniqueNewNodes.length + uniqueNewEdges.length,
  }
}

import { deduplicateEdges, deduplicateNodes } from "./graph-validator"

export async function generateCommitmentHash(data: any): Promise<string> {
  const dataString = JSON.stringify(data)
  const encoder = new TextEncoder()
  const dataBuffer = encoder.encode(dataString)
  const hashBuffer = await crypto.subtle.digest("SHA-256", dataBuffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")
}

export async function autonomousDiscovery(existingNodes: any[], existingEdges: any[]) {
  const discoveredData = await discoverNewLongCovidData()
  const mergedData = mergeGraphData({ nodes: existingNodes, edges: existingEdges }, discoveredData)

  return {
    nodes: mergedData.nodes.slice(existingNodes.length), // Return only new nodes
    edges: mergedData.edges.slice(existingEdges.length), // Return only new edges
    liveFeed: discoveredData.liveFeed,
  }
}
