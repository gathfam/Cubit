-- =============================================================
-- Hardening dari review 2026-12-03 (lihat docs/plans/08-review-fixes-high-medium.md)
-- Jalankan manual via Supabase SQL Editor (belum ada Supabase CLI lokal).
-- Idempotent: aman dijalankan ulang.
-- =============================================================

-- ---------- Storage: batas ukuran & tipe file di sisi server ----------
-- Sebelumnya batas 2 MB dan PNG/JPEG/WebP hanya dicek di browser, sehingga
-- user yang login bisa mengunggah file apa pun langsung lewat Storage API.
update storage.buckets
set
  file_size_limit = 2097152, -- 2 MB
  allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp']
where id in ('avatars', 'bento-images');

-- ---------- bento_items.content: harus objek, ukuran dibatasi ----------
-- Lapis kedua di belakang sanitizeBentoItem (src/lib/bento/sanitize.ts).
alter table public.bento_items
  drop constraint if exists bento_items_content_is_object;
alter table public.bento_items
  add constraint bento_items_content_is_object
  check (jsonb_typeof(content) = 'object');

alter table public.bento_items
  drop constraint if exists bento_items_content_size;
alter table public.bento_items
  add constraint bento_items_content_size
  check (pg_column_size(content) <= 16384);
