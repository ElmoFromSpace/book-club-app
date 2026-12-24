-- Invite-only sign-up: no account without a valid invite code.
--
-- How it works: the sign-up form sends the code along with the email and password. Supabase
-- adds a row to auth.users, which fires the handle_new_user trigger from 002_profiles.sql.
-- If the code is wrong, the trigger raises an error, and Postgres cancels the whole thing:
-- no profile, and no account either (a transaction: all of it happens, or none of it).
--
-- DON'T PUT A REAL CODE IN THIS FILE. It goes to the public GitHub repo.
--
-- Row Level Security with NO policies: nobody can read the codes through the app. The trigger
-- still can, because `security definer` runs it with its owner's permissions.

create table invite_codes (
  code text primary key,
  created_at timestamptz not null default now()
);

alter table public.invite_codes enable row level security;

-- `create or replace` swaps in a new version of the function. The trigger that calls it
-- stays as it is.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.invite_codes where code = new.raw_user_meta_data ->> 'invite_code') then
    raise exception 'invalid invite code...';
  end if;

  insert into public.profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$;
