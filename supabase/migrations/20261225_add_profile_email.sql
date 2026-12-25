-- Add an optional email address to each Amlakan profile.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email text;

-- Keep non-empty email addresses unique, ignoring letter case.
CREATE UNIQUE INDEX IF NOT EXISTS profiles_email_lower_unique
  ON public.profiles (lower(email))
  WHERE email IS NOT NULL AND email <> '';
