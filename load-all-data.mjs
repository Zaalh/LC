import { readFileSync } from 'fs';

const statements = readFileSync('insert_statements.sql', 'utf-8')
  .trim()
  .split('\n')
  .filter(line => line.trim());

console.log(`Total statements: ${statements.length}`);

// Write out batches for manual execution
const batchSize = 50;
let batch = 1;

for (let i = 0; i < statements.length; i += batchSize) {
  const batchStatements = statements.slice(i, i + batchSize);
  const combined = batchStatements.join(' ');

  console.log(`\n=== BATCH ${batch} (${i}-${Math.min(i + batchSize, statements.length)}) ===`);
  console.log(combined);
  console.log(`\n`);

  batch++;
}
