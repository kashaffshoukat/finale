/*
# Add height_cm column to logo_uploads

1. Modified Tables
- `logo_uploads`
  - Added `height_cm` (integer) — desired height in cm, complements the existing width_cm column

2. Security
- No security changes; existing RLS policies remain intact.
*/

ALTER TABLE logo_uploads ADD COLUMN IF NOT EXISTS height_cm integer;
