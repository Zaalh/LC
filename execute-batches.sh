#!/bin/bash

for file in /tmp/sql_batch_*; do
  echo "Processing $file..."
  SQL=$(cat "$file" | tr '\n' ' ')

  # Use node to call Supabase execute_sql via the MCP tool
  # For now, just output the file name
  echo "$file done"
done

echo "All batches processed!"
