-- Milestone 4, part 1: a profile for every member.
--
-- Supabase keeps sign-in accounts in its own table, auth.users, which the app can't read.
-- So we keep the public parts (display name) in our own table, linked 1-to-1 by the same id.

create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  created_at   timestamptz not null default now()
);

alter table profiles enable row level security;

-- `to authenticated` = only signed-in members. auth.uid() = the ID of whoever is making the request.
create policy "Members can read profiles"
  on profiles for select to authenticated
  using (true);

create policy "Members can update their own profile"
  on profiles for update to authenticated
  using (id = auth.uid())          -- which rows you may touch
  with check (id = auth.uid());    -- what the row must look like afterwards

-- A trigger: whenever someone signs up (a row is added to auth.users), automatically
-- create their profile. The display name starts as the part of their email before the @;
-- they can change it later.
-- `security definer` lets this function write to profiles even though the new user
-- isn't signed in yet at that moment.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
