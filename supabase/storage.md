# Supabase Storage Setup

Create one private bucket for Phase 1 uploads:

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'joynet-uploads',
  'joynet-uploads',
  false,
  52428800,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'audio/webm', 'audio/mpeg', 'audio/wav', 'audio/mp4']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
```

Recommended storage policies for authenticated private use:

```sql
create policy "joynet uploads are readable by owner"
on storage.objects for select
using (bucket_id = 'joynet-uploads' and owner = auth.uid());

create policy "joynet uploads can be inserted by owner"
on storage.objects for insert
with check (bucket_id = 'joynet-uploads' and owner = auth.uid());

create policy "joynet uploads can be updated by owner"
on storage.objects for update
using (bucket_id = 'joynet-uploads' and owner = auth.uid())
with check (bucket_id = 'joynet-uploads' and owner = auth.uid());

create policy "joynet uploads can be deleted by owner"
on storage.objects for delete
using (bucket_id = 'joynet-uploads' and owner = auth.uid());
```

Use user-scoped paths later, for example:

```text
{user_id}/images/{item_id}.png
{user_id}/audio/{item_id}.webm
```
