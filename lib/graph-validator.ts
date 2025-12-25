// Graph validation utilities
export interface ValidationResult {
  isValid: boolean
  duplicateEdges: string[]
  duplicateNodes: string[]
  orphanedEdges: string[]
  warnings: string[]
}

export function validateGraphData(nodes: any[], edges: any[]): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    duplicateEdges: [],
    duplicateNodes: [],
    orphanedEdges: [],
    warnings: [],
  }

  // Check for duplicate nodes
  const nodeIds = new Set<string>()
  nodes.forEach((node) => {
    if (nodeIds.has(node.id)) {
      result.duplicateNodes.push(node.id)
      result.isValid = false
    }
    nodeIds.add(node.id)
  })

  // Check for duplicate edges (same source, target, and relation)
  const edgeSignatures = new Set<string>()
  const edgeIds = new Set<string>()

  edges.forEach((edge) => {
    // Check duplicate IDs
    if (edgeIds.has(edge.id)) {
      result.duplicateEdges.push(edge.id)
      result.isValid = false
    }
    edgeIds.add(edge.id)

    // Check duplicate connections (same source, target, relation)
    const signature = `${edge.source}→${edge.target}:${edge.relation}`
    if (edgeSignatures.has(signature)) {
      result.duplicateEdges.push(`${edge.id} (duplicate connection: ${signature})`)
      result.isValid = false
    }
    edgeSignatures.add(signature)

    // Check for orphaned edges (nodes that don't exist)
    if (!nodeIds.has(edge.source)) {
      result.orphanedEdges.push(`${edge.id}: source '${edge.source}' not found`)
      result.warnings.push(`Edge ${edge.id} references non-existent source: ${edge.source}`)
    }
    if (!nodeIds.has(edge.target)) {
      result.orphanedEdges.push(`${edge.id}: target '${edge.target}' not found`)
      result.warnings.push(`Edge ${edge.id} references non-existent target: ${edge.target}`)
    }
  })

  return result
}

export function deduplicateEdges(edges: any[]): { cleaned: any[]; removed: number } {
  const seen = new Set<string>()
  const seenIds = new Set<string>()
  const cleaned: any[] = []
  let removed = 0

  edges.forEach((edge) => {
    const signature = `${edge.source}→${edge.target}:${edge.relation}`

    // Keep if both ID and signature are unique
    if (!seenIds.has(edge.id) && !seen.has(signature)) {
      cleaned.push(edge)
      seenIds.add(edge.id)
      seen.add(signature)
    } else {
      removed++
      console.log(`[v0] Removed duplicate edge: ${edge.id} (${signature})`)
    }
  })

  return { cleaned, removed }
}

export function deduplicateNodes(nodes: any[]): { cleaned: any[]; removed: number } {
  const seen = new Set<string>()
  const cleaned: any[] = []
  let removed = 0

  nodes.forEach((node) => {
    if (!seen.has(node.id)) {
      cleaned.push(node)
      seen.add(node.id)
    } else {
      removed++
      console.log(`[v0] Removed duplicate node: ${node.id}`)
    }
  })

  return { cleaned, removed }
}
