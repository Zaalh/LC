import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { config } from 'dotenv'

config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function load() {
  const edgesText = readFileSync('/tmp/edges.sql', 'utf-8').trim()
  const edges = []

  const regex = /INSERT INTO network_edges \(id, source, target, relation\) VALUES \('([^']+)', '([^']+)', '([^']+)', '([^']+)'\);/g
  let match

  while ((match = regex.exec(edgesText)) !== null) {
    edges.push({
      id: match[1],
      source: match[2],
      target: match[3],
      relation: match[4]
    })
  }

  console.log(`Loading ${edges.length} edges...`)

  for (let i = 0; i < edges.length; i += 100) {
    const batch = edges.slice(i, Math.min(i + 100, edges.length))

    const { error } = await supabase
      .from('network_edges')
      .upsert(batch, { onConflict: 'id', ignoreDuplicates: true })

    if (error) {
      console.error(`Batch ${Math.floor(i/100) + 1} error:`, error.message)
    }

    console.log(`  ${Math.min(i + 100, edges.length)}/${edges.length}`)
  }

  const { count } = await supabase.from('network_edges').select('*', { count: 'exact', head: true })
  console.log(`\n✅ Done! Total edges: ${count}`)
}

load().catch(console.error)
