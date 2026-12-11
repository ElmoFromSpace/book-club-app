-- Row Level Security (RLS): the database checks every request against these rules.
-- With RLS on and no rules, the app's anon key can see NOTHING. Each policy opens one door.
--
-- TEMPORARY (Milestone 3): anyone with the app can READ everything, and nobody can write.
-- Milestone 4 replaces this with "only signed-in members can read, and you can only edit your own blocks".

alter table channels       enable row level security;
alter table blocks         enable row level security;
alter table block_channels enable row level security;

create policy "Anyone can read channels"       on channels       for select using (true);
create policy "Anyone can read blocks"         on blocks         for select using (true);
create policy "Anyone can read block_channels" on block_channels for select using (true);
