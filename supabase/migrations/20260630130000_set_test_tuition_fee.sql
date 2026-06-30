-- Test tuition fee for all seeded programmes.
-- Amounts are stored in kobo, so 1000000 = NGN 10,000.
update public.programmes
set tuition_fee = 1000000
where slug in (
  'pgd-technology-management',
  'professional-master-technology-management',
  'professional-mtech-nanoscience-nanotechnology'
);
