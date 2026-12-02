-- Runner tự nộp kết quả (ảnh chụp + link), BTC duyệt. Không cần Strava API.

create sequence public.manual_activity_id_seq start with 9000000000000000;

alter table public.activities
  alter column id set default nextval('public.manual_activity_id_seq'),
  add column source text not null default 'strava' check (source in ('strava', 'manual')),
  add column evidence_url text,
  add column photo_path text,
  add column submitted_at timestamptz;

-- Một link hoạt động chỉ được nộp một lần
create unique index activities_evidence_url_key on public.activities (evidence_url) where evidence_url is not null;

-- true: bài nộp chỉ được tính sau khi BTC duyệt. false: tính ngay, BTC có thể loại sau.
alter table public.program add column require_approval boolean not null default false;

-- Kho ảnh minh chứng (riêng tư, chỉ server đọc bằng signed URL)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('evidence', 'evidence', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
