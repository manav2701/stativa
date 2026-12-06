-- Stativa schema. Safe to run more than once. Run with: npm run db:migrate

create table if not exists users (
  id             uuid primary key default gen_random_uuid(),
  email          text not null,
  first_name     text not null,
  website        text not null,
  business_type  text not null,
  password_hash  text not null,
  trial_ends_at  timestamptz not null default (now() + interval '7 days'),
  created_at     timestamptz not null default now()
);

create unique index if not exists users_email_lower on users (lower(email));

create table if not exists sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references users(id) on delete cascade,
  token_hash  text not null unique,
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);

create index if not exists sessions_user on sessions (user_id);

create table if not exists auth_attempts (
  id          bigserial primary key,
  key         text not null,
  created_at  timestamptz not null default now()
);

create index if not exists auth_attempts_key_time on auth_attempts (key, created_at desc);

create table if not exists widgets (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null unique references users(id) on delete cascade,
  public_key       text not null unique,
  title            text not null default '',
  subtitle         text not null default '',
  accent           text not null default '#15803d',
  primary_label    text not null default '',
  primary_url      text not null default '',
  secondary_label  text not null default '',
  secondary_url    text not null default '',
  video_url        text,
  poster_url       text,
  side             text not null default 'left' check (side in ('left', 'right')),
  enabled          boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists review_pages (
  user_id        uuid primary key references users(id) on delete cascade,
  slug           text not null unique,
  business_name  text not null default '',
  google_url     text not null default '',
  trustpilot_url text not null default '',
  facebook_url   text not null default '',
  booking_url    text not null default '',
  phone          text not null default '',
  updated_at     timestamptz not null default now()
);

create table if not exists events (
  id          bigserial primary key,
  widget_id   uuid not null references widgets(id) on delete cascade,
  type        text not null check (type in ('view', 'play', 'complete', 'primary', 'secondary')),
  page_url    text not null default '',
  created_at  timestamptz not null default now()
);

create index if not exists events_widget_time on events (widget_id, created_at desc);

create table if not exists password_resets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references users(id) on delete cascade,
  token_hash  text not null unique,
  expires_at  timestamptz not null,
  used_at     timestamptz,
  created_at  timestamptz not null default now()
);

create index if not exists password_resets_user on password_resets (user_id);
