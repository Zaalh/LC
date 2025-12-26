/*
  # Add data_source_type column to network_nodes

  1. Schema Changes
    - Add `data_source_type` column to `network_nodes` table
    - Valid values: 'social-media', 'cohort-registry', 'omics-genetics', 'clinical-review'

  2. Data Updates
    - Populate data_source_type for existing data-source layer nodes
*/

ALTER TABLE network_nodes 
ADD COLUMN IF NOT EXISTS data_source_type text;

UPDATE network_nodes SET data_source_type = 'social-media' 
WHERE id IN ('ds_twitter_longcovid', 'ds_twitter_network');

UPDATE network_nodes SET data_source_type = 'cohort-registry' 
WHERE id IN ('ds_nih_recover', 'ds_jhcls', 'ds_n3c_ehr', 'ds_rivm_longcovid', 'ds_datagov_postcovid');

UPDATE network_nodes SET data_source_type = 'omics-genetics' 
WHERE id IN ('ds_gwas_nature', 'ds_multiomics_ega');

UPDATE network_nodes SET data_source_type = 'clinical-review' 
WHERE id IN ('ds_cdc_clinical', 'ds_cdc_postcovid', 'ds_nature_review', 'ds_who_factsheet');
