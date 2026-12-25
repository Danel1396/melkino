-- Atomically validate a password-reset OTP and update the legacy password.
-- The row lock prevents parallel requests from reusing the same OTP or bypassing attempt limits.
create or replace function public.amlakan_complete_password_reset(
  p_username text,
  p_phone text,
  p_otp_hash text,
  p_password_hash text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  v_otp_hash text;
  v_expires_at timestamptz;
  v_attempts integer;
  v_updated integer;
begin
  select c.id, c.otp_hash, c.expires_at, c.attempts
    into v_id, v_otp_hash, v_expires_at, v_attempts
  from public.password_reset_codes as c
  where c.username = p_username
    and c.phone = p_phone
    and c.consumed_at is null
  order by c.created_at desc, c.id desc
  limit 1
  for update;

  if not found or v_attempts >= 5 then
    return false;
  end if;

  update public.password_reset_codes
    set attempts = attempts + 1
  where id = v_id;

  if v_expires_at <= now() or v_otp_hash <> p_otp_hash then
    return false;
  end if;

  update public.profiles
    set password = p_password_hash
  where username = p_username
    and phone = p_phone;

  get diagnostics v_updated = row_count;
  if v_updated = 0 then
    return false;
  end if;

  update public.password_reset_codes
    set consumed_at = now()
  where id = v_id
    and consumed_at is null;

  return found;
end;
$$;

revoke all on function public.amlakan_complete_password_reset(text, text, text, text) from public, anon, authenticated;
grant execute on function public.amlakan_complete_password_reset(text, text, text, text) to service_role;
