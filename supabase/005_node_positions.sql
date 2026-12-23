-- Milestone 6, step 6b: each member's own canvas layout.
--
-- One row = "for THIS member, THIS box sits at x, y".
-- A box with no row just uses its automatic spot.
--
-- node_id has no `references`: it can be a channel or a block, and a foreign key can only
-- point at one table. Deleting a block leaves its row behind, which is harmless.

create table node_positions (
	user_id uuid not null default auth.uid() references profiles(id) on delete cascade,
    node_id uuid not null,
    x double precision not null,
    y double precision not null,
    primary key (user_id, node_id)
);

alter table node_positions enable row level security;

create policy "Members can do anything, but only with their own rows"
	on node_positions for all to authenticated
    using (user_id = auth.uid())
    with check (user_id = auth.uid());