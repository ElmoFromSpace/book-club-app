-- Creating channels in the app: any member can make one, and only its maker can change it.
--
-- Remember who made each channel. `set null`: if a member's account is deleted, their channels
-- stay for the club, just without a maker.
alter table channels
    add column created_by uuid references profiles(id) on delete set null default auth.uid();



-- The channels that already exist were made by the club's first member (you).
update channels
set created_by = (select id from profiles order by created_at limit 1)
where created_by is null;

-- Deleting only works on empty channels. Otherwise a block that was only in that channel
-- would end up in no channel at all, and nobody could find it.
create policy "Any member can create a channel under their name"
    on channels for insert to authenticated
    with check(created_by = auth.uid());

create policy "Members can only edit channels they made"
    on channels for update to authenticated
    using (created_by = auth.uid())
    with check(created_by = auth.uid());

create policy "Members can delete only empty channels they made"
    on channels for delete to authenticated
    using(created_by = auth.uid() and not exists (select 1 from block_channels where block_channels.channel_id = channels.id));

