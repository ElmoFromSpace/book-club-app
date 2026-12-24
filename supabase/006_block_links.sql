-- Milestone 6, step 6d: links between blocks.
--
-- One row = "this block leads to that block, and this member drew the link".
-- Any member can link any two blocks, including other people's.
--
-- There's no update policy on purpose: links are only added or removed, and with Row Level
-- Security on, anything without a policy is refused.

create table block_links (
	from_block uuid not null references blocks(id) on delete cascade,
    to_block uuid not null references blocks(id) on delete cascade,
    created_by uuid not null default auth.uid() references profiles(id) on delete cascade,
    primary key (from_block, to_block),
    check (from_block <> to_block)
);

alter table block_links enable row level security;

create policy "Members can see every link"
	on block_links for select to authenticated
    using (true);
    
create policy "Members can link any two blocks, but only under their own name"
	on block_links for insert to authenticated
    with check (created_by = auth.uid());
    
create policy "Members can remove a link only if they drew it"
	on block_links for delete to authenticated
    using (created_by = auth.uid());