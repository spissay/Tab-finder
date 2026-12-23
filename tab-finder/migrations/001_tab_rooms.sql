create table if not exists tab_rooms (
  id text primary key,
  connect_key_hash text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists tab_snapshots (
  room_id text not null references tab_rooms (id) on delete cascade,
  browser_key text not null,
  browser_name text not null,
  updated_at timestamptz not null default now(),
  tabs jsonb not null,
  primary key (room_id, browser_key)
);

create index if not exists tab_rooms_updated_at_idx on tab_rooms (updated_at);
