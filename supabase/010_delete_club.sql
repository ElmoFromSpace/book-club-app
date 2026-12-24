-- Lets the owner of a club delete it. Run once on a project that already has 009_clubs.sql.

begin;

-- Delete a club you started, and everything in it: channels, blocks, notes, hours and votes go
-- with it (on delete cascade). There's no undo, so it asks for the club's name as well.
create function delete_club(club uuid, confirm_name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.owns_club(club) then raise exception 'only the club''s owner can do that'; end if;
  if not exists (select 1 from public.clubs
    where id = club and lower(btrim(name)) = lower(btrim(confirm_name))) then
    raise exception 'that isn''t the club''s name';
  end if;
  -- Canvas layouts aren't tied to the club by a foreign key, so they're cleared by hand.
  delete from public.node_positions where node_id in (
    select id from public.channels where club_id = club
    union all select id from public.blocks where club_id = club);
  delete from public.clubs where id = club;
end;
$$;

revoke execute on function delete_club(uuid, text) from public, anon;
grant execute on function delete_club(uuid, text) to authenticated;

commit;
