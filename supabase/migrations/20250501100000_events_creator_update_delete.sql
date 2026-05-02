-- Mise à jour / suppression d’événements réservées au créateur (RLS).
-- Les participations sont supprimées en cascade (FK events → participations).

drop policy if exists "events_update_creator" on public.events;
create policy "events_update_creator"
  on public.events for update
  to authenticated
  using (creator_id = auth.uid ())
  with check (creator_id = auth.uid ());

drop policy if exists "events_delete_creator" on public.events;
create policy "events_delete_creator"
  on public.events for delete
  to authenticated
  using (creator_id = auth.uid ());
