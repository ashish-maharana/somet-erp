insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'erp-files',
  'erp-files',
  false,
  52428800,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/heic',
    'application/pdf',
    'application/dwg',
    'application/octet-stream'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "erp authenticated upload files" on storage.objects;
drop policy if exists "erp authenticated read files" on storage.objects;
drop policy if exists "erp authenticated update files" on storage.objects;

create policy "erp authenticated upload files"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'erp-files');

create policy "erp authenticated read files"
on storage.objects
for select
to authenticated
using (bucket_id = 'erp-files');

create policy "erp authenticated update files"
on storage.objects
for update
to authenticated
using (bucket_id = 'erp-files')
with check (bucket_id = 'erp-files');
