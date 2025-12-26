import { initialGraphData } from './lib/initial-graph-data.ts'

// Generate INSERT statements for nodes
console.log('-- Nodes')
initialGraphData.nodes.forEach(node => {
  const emoji = node.emoji ? `'${node.emoji.replace(/'/g, "''")}'` : 'NULL'
  const label = node.label.replace(/'/g, "''")
  const cluster = node.cluster.replace(/'/g, "''")

  console.log(`INSERT INTO network_nodes (id, label, cluster, layer, stance, emoji, source) VALUES ('${node.id}', '${label}', '${cluster}', '${node.layer}', '${node.stance}', ${emoji}, 'initial');`)
})

console.log('\n-- Edges')
initialGraphData.edges.forEach(edge => {
  const relation = edge.relation.replace(/'/g, "''")
  console.log(`INSERT INTO network_edges (id, source, target, relation) VALUES ('${edge.id}', '${edge.source}', '${edge.target}', '${relation}');`)
})
