ALTER TABLE public.seasonal_theme ADD COLUMN IF NOT EXISTS lia_christmas boolean NOT NULL DEFAULT true;
NOTIFY pgrst,'reload schema';
