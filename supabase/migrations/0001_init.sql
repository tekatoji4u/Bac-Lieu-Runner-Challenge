-- Bạc Liêu Runner Challenge: lược đồ cơ sở dữ liệu
-- Mọi truy cập dữ liệu đi qua server Next.js bằng service role key.
-- RLS được bật và không có policy nào, nên khóa anon/publishable không đọc được gì.

create table public.departments (
  id serial primary key,
  name text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.app_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique check (username ~ '^[a-z0-9._]{3,32}$'),
  password_hash text not null,
  full_name text not null,
  department_id int references public.departments(id) on delete set null,
  target_km numeric(7,2) not null check (target_km > 0),
  role text not null default 'user' check (role in ('user', 'admin')),
  is_active boolean not null default true,
  strava_athlete_id bigint unique,
  strava_athlete_name text,
  strava_access_token text,
  strava_refresh_token text,
  strava_expires_at bigint,
  strava_last_sync_at timestamptz,
  created_at timestamptz not null default now()
);

-- Một chương trình duy nhất (id = 1), quản trị viên chỉnh sửa
create table public.program (
  id int primary key default 1 check (id = 1),
  name text not null default 'Bạc Liêu Runner Challenge',
  start_date date not null default current_date,
  end_date date not null default (current_date + 30),
  target_options numeric[] not null default '{30,50,100,150,200}',
  registration_open boolean not null default true,
  min_distance_km numeric not null default 1,
  min_pace_sec int not null default 240,   -- nhanh hơn 4:00/km bị loại
  max_pace_sec int not null default 900,   -- chậm hơn 15:00/km bị loại
  allow_manual boolean not null default false,
  pace_rank_min_km numeric not null default 10, -- tối thiểu km để vào BXH pace
  cert_org text not null default 'CƠ QUAN ...',
  cert_title text not null default 'GIẤY CHỨNG NHẬN',
  cert_body text not null default 'Đã hoàn thành xuất sắc thử thách chạy bộ',
  cert_signer_name text not null default '',
  cert_signer_title text not null default 'BAN TỔ CHỨC',
  cert_location text not null default 'Bạc Liêu',
  updated_at timestamptz not null default now()
);
insert into public.program (id) values (1);

create table public.activities (
  id bigint primary key,                    -- id hoạt động trên Strava
  user_id uuid not null references public.app_users(id) on delete cascade,
  name text,
  sport_type text not null,
  start_date timestamptz not null,
  start_date_local timestamp not null,
  distance_m numeric not null,
  moving_time_s int not null,
  elapsed_time_s int not null,
  manual boolean not null default false,
  flagged boolean not null default false,
  review text check (review in ('approved', 'rejected')),
  review_note text,
  synced_at timestamptz not null default now()
);
create index activities_user_start_idx on public.activities (user_id, start_date_local);

alter table public.departments enable row level security;
alter table public.app_users enable row level security;
alter table public.program enable row level security;
alter table public.activities enable row level security;
