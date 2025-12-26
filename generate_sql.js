const fs = require('fs');

// Read the TypeScript file
const tsContent = fs.readFileSync('./lib/initial-graph-data.ts', 'utf8');

// Extract nodes and edges using regex
const nodesMatch = tsContent.match(/nodes:\s*\[([\s\S]*?)\],\s*edges:/);
const edgesMatch = tsContent.match(/edges:\s*\[([\s\S]*?)\],\s*\}/);

const nodesString = nodesMatch ? nodesMatch[1] : '';
const edgesString = edgesMatch ? edgesMatch[1] : '';

// Function to escape single quotes
function escapeSql(str) {
  if (str === null || str === undefined) return 'NULL';
  return "'" + String(str).replace(/'/g, "''") + "'";
}

// Parse nodes
const nodeRegex = /\{\s*id:\s*"([^"]+)"[^}]*label:\s*"([^"]+)"[^}]*cluster:\s*"([^"]+)"[^}]*layer:\s*"([^"]+)"[^}]*stance:\s*"([^"]+)"[^}]*(emoji:\s*"([^"]+)")?/g;
let match;
const nodes = [];
while ((match = nodeRegex.exec(nodesString)) !== null) {
  nodes.push({
    id: match[1],
    label: match[2],
    cluster: match[3],
    layer: match[4],
    stance: match[5],
    emoji: match[7] || null
  });
}

// Parse edges
const edgeRegex = /\{\s*id:\s*"([^"]+)"[^}]*source:\s*"([^"]+)"[^}]*target:\s*"([^"]+)"[^}]*relation:\s*"([^"]+)"/g;
const edges = [];
while ((match = edgeRegex.exec(edgesString)) !== null) {
  edges.push({
    id: match[1],
    source: match[2],
    target: match[3],
    relation: match[4]
  });
}

// Generate SQL
let sql = '';

// Node INSERTs
for (const node of nodes) {
  const emojiValue = node.emoji ? escapeSql(node.emoji) : 'NULL';
  sql += `INSERT INTO network_nodes (id, label, cluster, layer, stance, emoji, source) VALUES (${escapeSql(node.id)}, ${escapeSql(node.label)}, ${escapeSql(node.cluster)}, ${escapeSql(node.layer)}, ${escapeSql(node.stance)}, ${emojiValue}, 'initial');\n`;
}

sql += '\n';

// Edge INSERTs
for (const edge of edges) {
  sql += `INSERT INTO network_edges (id, source, target, relation) VALUES (${escapeSql(edge.id)}, ${escapeSql(edge.source)}, ${escapeSql(edge.target)}, ${escapeSql(edge.relation)});\n`;
}

console.log(sql);
