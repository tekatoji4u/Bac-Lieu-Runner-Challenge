-- Kiểu mẫu giấy chứng nhận: classic | ring | bib | formal
alter table public.program add column cert_template text not null default 'classic';
