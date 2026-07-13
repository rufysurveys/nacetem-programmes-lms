alter table public.profiles
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists phone_country_code text not null default '+234',
  add column if not exists phone_number text,
  add column if not exists timezone text not null default 'Africa/Lagos',
  add column if not exists notification_preference text not null default 'important';

update public.profiles
set
  first_name = nullif(split_part(trim(coalesce(full_name, '')), ' ', 1), ''),
  last_name = nullif(
    trim(regexp_replace(trim(coalesce(full_name, '')), '^\S+\s*', '')),
    ''
  )
where first_name is null
  and full_name is not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_phone_country_code_format'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_phone_country_code_format
      check (phone_country_code ~ '^\+[0-9]{1,4}$');
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_timezone_not_blank'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_timezone_not_blank
      check (length(trim(timezone)) > 0);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_notification_preference_allowed'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_notification_preference_allowed
      check (notification_preference in ('important', 'all', 'none'));
  end if;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'Users can update own profile settings'
  ) then
    create policy "Users can update own profile settings"
    on public.profiles
    for update
    to authenticated
    using (auth.uid() = id)
    with check (auth.uid() = id and role = public.current_user_role());
  end if;
end;
$$;

create or replace function public.update_own_profile_settings(
  p_first_name text,
  p_last_name text,
  p_phone_country_code text,
  p_phone_number text,
  p_timezone text,
  p_notification_preference text
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_profile public.profiles;
begin
  if auth.uid() is null then
    raise exception 'Authentication required.';
  end if;

  update public.profiles
  set
    first_name = nullif(trim(p_first_name), ''),
    last_name = nullif(trim(p_last_name), ''),
    full_name = nullif(trim(concat_ws(' ', nullif(trim(p_first_name), ''), nullif(trim(p_last_name), ''))), ''),
    phone_country_code = p_phone_country_code,
    phone_number = nullif(trim(p_phone_number), ''),
    timezone = p_timezone,
    notification_preference = p_notification_preference
  where id = auth.uid()
  returning * into updated_profile;

  if updated_profile.id is null then
    raise exception 'Profile not found.';
  end if;

  return updated_profile;
end;
$$;

revoke all on function public.update_own_profile_settings(text, text, text, text, text, text) from public;
grant execute on function public.update_own_profile_settings(text, text, text, text, text, text) to authenticated;
