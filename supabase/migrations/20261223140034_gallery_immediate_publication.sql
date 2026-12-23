-- Publish new paintings immediately while retaining admin-only hiding and owner-only removal.
alter table art_gallery.paintings alter column status set default 'approved';
alter table art_gallery.paintings alter column approved_at set default now();
alter policy gallery_submit on art_gallery.paintings
 with check (owner_id=(select auth.uid()) and status='approved' and approved_at is not null);
-- Publish submissions that were awaiting moderation. Previously hidden paintings remain hidden.
update art_gallery.paintings set status='approved', approved_at=now() where status='pending';