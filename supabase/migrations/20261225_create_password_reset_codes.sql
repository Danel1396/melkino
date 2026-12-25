-- Secure password reset for Amlakan's legacy username/password accounts.
-- Only the Edge Function service role may read or write these records.
create table if not exists public.password_reset_codes (
  id bigint generated always as identity primary key,
  username text not null,
  phone text not null,
  otp_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0 check (attempts between 0 and 5),
  requester_ip_hash text,
  created_at timestamptz not null default now(),
  consumed_at timestamptz
);

create index if not exists password_reset_codes_phone_created_idx
  on public.password_reset_codes (phone, created_at desc);

create index if not exists password_reset_codes_ip_created_idx
  on public.password_reset_codes (requester_ip_hash, created_at desc);

alter table public.password_reset_codes enable row level security;
revoke all on public.password_reset_codes from anon, authenticated;
