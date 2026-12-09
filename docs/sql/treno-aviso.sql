ALTER TABLE public.seasonal_theme ADD COLUMN IF NOT EXISTS invitation boolean NOT NULL DEFAULT false;
NOTIFY pgrst,'reload schema';
