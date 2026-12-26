-- Limits everyone to 2 votes per club. Run once on a project that already has 010_delete_club.sql.

begin;

-- The app counts too (VOTES_EACH in src/components/VotePage.tsx); this makes sure of it, whatever
-- app someone uses. The lock makes two votes sent at the same moment wait for each other.
create function limit_votes() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.club_id::text || new.user_id::text, 0));
  if (select count(*) from public.votes v join public.channels c on c.id = v.channel_id
      where v.club_id = new.club_id and v.user_id = new.user_id and c.kind = 'book') >= 2 then
    raise exception 'you''ve used both your votes. take one back to change your mind.';
  end if;
  return new;
end;
$$;
revoke execute on function limit_votes() from public, anon;

create trigger votes_limit before insert on votes for each row execute function limit_votes();

commit;
