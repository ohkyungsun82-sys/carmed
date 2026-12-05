create extension if not exists pgcrypto;

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 40),
  invite_code text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.room_members (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  nickname text not null,
  content text not null check (char_length(btrim(content)) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index messages_room_created_idx on public.messages(room_id, created_at);

alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.messages enable row level security;

create policy "Room members can view their rooms"
  on public.rooms for select to authenticated
  using (exists (
    select 1 from public.room_members
    where room_members.room_id = rooms.id and room_members.user_id = auth.uid()
  ));

create policy "Users can view their own room memberships"
  on public.room_members for select to authenticated
  using (user_id = auth.uid());

create policy "Room members can read messages"
  on public.messages for select to authenticated
  using (exists (
    select 1 from public.room_members
    where room_members.room_id = messages.room_id and room_members.user_id = auth.uid()
  ));

create policy "Room members can send messages as themselves"
  on public.messages for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.room_members
      where room_members.room_id = messages.room_id and room_members.user_id = auth.uid()
    )
  );

grant select on public.rooms, public.room_members to authenticated;
grant select, insert on public.messages to authenticated;

create or replace function public.set_message_profile()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  profile jsonb;
  account_email text;
begin
  select raw_user_meta_data, email
    into profile, account_email
    from auth.users
    where id = new.user_id;

  new.name := coalesce(nullif(btrim(profile ->> 'name'), ''), nullif(split_part(coalesce(account_email, ''), '@', 1), ''), '친구');
  new.nickname := coalesce(nullif(btrim(profile ->> 'nickname'), ''), new.name);
  return new;
end;
$$;

revoke all on function public.set_message_profile() from public;

create trigger set_message_profile_before_insert
  before insert on public.messages
  for each row execute function public.set_message_profile();

create or replace function public.create_room(room_name text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  new_room_id uuid;
begin
  if auth.uid() is null then
    raise exception '로그인한 사용자만 방을 만들 수 있어요.';
  end if;
  if char_length(btrim(room_name)) not between 2 and 40 then
    raise exception '방 이름은 2~40자로 입력해 주세요.';
  end if;

  insert into public.rooms (name, invite_code, created_by)
  values (
    btrim(room_name),
    upper(substr(encode(gen_random_bytes(8), 'hex'), 1, 16)),
    auth.uid()
  )
  returning id into new_room_id;

  insert into public.room_members (room_id, user_id)
  values (new_room_id, auth.uid());

  return new_room_id;
end;
$$;

create or replace function public.join_room_by_code(join_code text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  target_room_id uuid;
begin
  if auth.uid() is null then
    raise exception '로그인한 사용자만 방에 참여할 수 있어요.';
  end if;

  select id into target_room_id
  from public.rooms
  where invite_code = upper(btrim(join_code));

  if target_room_id is null then
    raise exception '초대 코드가 올바르지 않아요.';
  end if;

  insert into public.room_members (room_id, user_id)
  values (target_room_id, auth.uid())
  on conflict (room_id, user_id) do nothing;

  return target_room_id;
end;
$$;

revoke all on function public.create_room(text) from public;
revoke all on function public.join_room_by_code(text) from public;
grant execute on function public.create_room(text) to authenticated;
grant execute on function public.join_room_by_code(text) to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.messages;
exception
  when duplicate_object then null;
end;
$$;
