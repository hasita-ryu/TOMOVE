-- TOMOVE: run once in the SQL Editor of a new Supabase project.
-- RLS is enabled for every public table. Do not paste a service_role key in the frontend.
begin;
create schema if not exists tomove_private;
revoke all on schema tomove_private from public,anon;
grant usage on schema tomove_private to authenticated;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 name text not null check (char_length(btrim(name)) between 1 and 32),
 username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
 created_at timestamptz not null default now()
);
create table public.friendships (
 id uuid primary key default gen_random_uuid(),
 requester uuid not null references public.profiles(id) on delete cascade,
 addressee uuid not null references public.profiles(id) on delete cascade,
 status text not null default 'pending' check (status in ('pending','accepted')),
 created_at timestamptz not null default now(),
 check(requester <> addressee)
);
create unique index friendship_unique_pair on public.friendships (least(requester,addressee), greatest(requester,addressee));
create index friendship_requester_idx on public.friendships(requester);
create index friendship_addressee_idx on public.friendships(addressee);
create table public.workouts (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references public.profiles(id) on delete cascade,
 workout_date date not null,
 duration_seconds integer not null check (duration_seconds > 0),
 measured_seconds integer not null check (measured_seconds > 0 and measured_seconds >= duration_seconds),
 parts text[] not null check (cardinality(parts) between 1 and 7 and parts <@ array['胸','背中','肩','腕','腹筋','脚','その他']::text[]),
 exercises text not null default '' check(char_length(exercises)<=200),
 memo text not null default '' check(char_length(memo)<=1000),
 created_at timestamptz not null default now()
);
create index workouts_owner_date_idx on public.workouts(owner_id,workout_date);
create table public.likes (
 workout_id uuid not null references public.workouts(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(workout_id,user_id)
);
create index likes_user_idx on public.likes(user_id);
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.workouts enable row level security;
alter table public.likes enable row level security;
-- RLS helper only compares the calling user's own relationships.
create function tomove_private.is_friend(other uuid) returns boolean
 language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.friendships f
 where f.status='accepted' and ((f.requester=(select auth.uid()) and f.addressee=other) or (f.addressee=(select auth.uid()) and f.requester=other)));
$$;
revoke all on function tomove_private.is_friend(uuid) from public;
grant execute on function tomove_private.is_friend(uuid) to authenticated;
create function tomove_private.has_relationship(other uuid) returns boolean
 language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.friendships f
 where (f.requester=(select auth.uid()) and f.addressee=other) or (f.addressee=(select auth.uid()) and f.requester=other));
$$;
revoke all on function tomove_private.has_relationship(uuid) from public;
grant execute on function tomove_private.has_relationship(uuid) to authenticated;
create policy "own or related profiles" on public.profiles for select to authenticated using (id=(select auth.uid()) or tomove_private.has_relationship(id));
create policy "insert own profile" on public.profiles for insert to authenticated with check (id=(select auth.uid()));
create policy "update own profile" on public.profiles for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));
create policy "friendship participants only" on public.friendships for select to authenticated using ((select auth.uid()) in (requester,addressee));
create policy "owner reads workout details" on public.workouts for select to authenticated using (owner_id=(select auth.uid()));
create policy "owner inserts workout" on public.workouts for insert to authenticated with check (owner_id=(select auth.uid()));
create policy "owner updates workout" on public.workouts for update to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
create policy "owner deletes workout" on public.workouts for delete to authenticated using (owner_id=(select auth.uid()));
create policy "visible workout likes" on public.likes for select to authenticated using (exists(select 1 from public.workouts w where w.id=workout_id));
create policy "friend adds own like" on public.likes for insert to authenticated with check (user_id=(select auth.uid()) and exists(select 1 from public.workouts w where w.id=workout_id and w.owner_id<>(select auth.uid()) and tomove_private.is_friend(w.owner_id)));
create policy "own like deletion" on public.likes for delete to authenticated using (user_id=(select auth.uid()));
-- Explicit column privileges prevent changes to measured_seconds, owner IDs, etc.
revoke all on public.profiles,public.friendships,public.workouts,public.likes from anon,authenticated;
grant select on public.profiles,public.friendships,public.workouts,public.likes to authenticated;
grant insert(id,name,username) on public.profiles to authenticated;
grant update(name,username) on public.profiles to authenticated;
grant insert(owner_id,workout_date,duration_seconds,measured_seconds,parts,exercises,memo) on public.workouts to authenticated;
-- The automatically recorded date and measured time cannot be edited.
grant update(duration_seconds,parts,exercises,memo) on public.workouts to authenticated;
grant delete on public.workouts to authenticated;
grant insert(workout_id,user_id),delete on public.likes to authenticated;
-- Exact user ID search only; doesn't expose records or emails.
create function tomove_private.find_user_by_id(query_id text)
 returns table(id uuid,name text,username text)
 language sql stable security definer set search_path = '' as $$
 select p.id,p.name,p.username from public.profiles p
 where (select auth.uid()) is not null and exists(select 1 from public.profiles me where me.id=(select auth.uid())) and p.username=lower(btrim(query_id)) limit 1;
$$;
create function tomove_private.send_friend_request(other_id uuid)
 returns void language plpgsql security definer set search_path = '' as $$
 declare caller uuid := auth.uid();
 begin
  if caller is null or caller=other_id or not exists(select 1 from public.profiles where id=caller) then raise exception 'Invalid request'; end if;
  insert into public.friendships(requester,addressee,status) values(caller,other_id,'pending') on conflict do nothing;
 end;
$$;
create function tomove_private.accept_friend_request(request_id uuid)
 returns void language plpgsql security definer set search_path = '' as $$
 begin
  update public.friendships set status='accepted' where id=request_id and addressee=auth.uid() and status='pending';
  if not found then raise exception 'Request not found'; end if;
 end;
$$;
create function tomove_private.remove_friendship(request_id uuid)
 returns void language plpgsql security definer set search_path = '' as $$
 begin
  delete from public.friendships where id=request_id and auth.uid() in (requester,addressee);
  if not found then raise exception 'Request not found'; end if;
 end;
$$;
create function tomove_private.delete_my_account()
 returns void language plpgsql security definer set search_path = '' as $$
 declare caller uuid := auth.uid();
 begin
  if caller is null then raise exception 'Authentication required'; end if;
  delete from auth.users where id=caller;
 end;
$$;
revoke all on function tomove_private.find_user_by_id(text),tomove_private.send_friend_request(uuid),tomove_private.accept_friend_request(uuid),tomove_private.remove_friendship(uuid),tomove_private.delete_my_account() from public,anon;
grant execute on function tomove_private.find_user_by_id(text),tomove_private.send_friend_request(uuid),tomove_private.accept_friend_request(uuid),tomove_private.remove_friendship(uuid),tomove_private.delete_my_account() to authenticated;
-- Friends receive aggregate totals for the current calendar week/month (Japan time).
-- No date-by-date or individual workout data is returned, and no arbitrary date range is accepted.
create or replace function tomove_private.get_friend_training_totals()
 returns table(user_id uuid,week_seconds bigint,week_days bigint,month_seconds bigint,month_days bigint)
 language sql stable security definer set search_path = '' as $$
 with day_bound as (
  select (now() at time zone 'Asia/Tokyo')::date as current_day
 ), bounds as (
  select current_day, date_trunc('week',current_day::timestamp)::date as week_start,
    date_trunc('month',current_day::timestamp)::date as month_start from day_bound
 ), friends as (
  select case when f.requester=(select auth.uid()) then f.addressee else f.requester end as friend_id
  from public.friendships f
  where (select auth.uid()) is not null and f.status='accepted'
    and (select auth.uid()) in (f.requester,f.addressee)
 )
 select f.friend_id,
  coalesce(sum(w.duration_seconds) filter(where w.workout_date>=b.week_start),0)::bigint,
  count(distinct w.workout_date) filter(where w.workout_date>=b.week_start)::bigint,
  coalesce(sum(w.duration_seconds) filter(where w.workout_date>=b.month_start),0)::bigint,
  count(distinct w.workout_date) filter(where w.workout_date>=b.month_start)::bigint
 from friends f cross join bounds b
 left join public.workouts w on w.owner_id=f.friend_id
   and w.workout_date between least(b.week_start,b.month_start) and b.current_day
 group by f.friend_id;
 $$;
revoke all on function tomove_private.get_friend_training_totals() from public,anon;
grant execute on function tomove_private.get_friend_training_totals() to authenticated;
-- Current day only, Japan time. No arbitrary dates or detail records are exposed.
create or replace function tomove_private.get_friend_training_today()
 returns table(user_id uuid,today_date date,today_seconds bigint)
 language sql stable security definer set search_path = '' as $$
 with day_bound as (
  select (now() at time zone 'Asia/Tokyo')::date as current_day
 ), friends as (
  select case when f.requester=(select auth.uid()) then f.addressee else f.requester end as friend_id
  from public.friendships f
  where (select auth.uid()) is not null and f.status='accepted'
    and (select auth.uid()) in (f.requester,f.addressee)
 )
 select f.friend_id,b.current_day,
  coalesce(sum(w.duration_seconds),0)::bigint
 from friends f cross join day_bound b
 left join public.workouts w on w.owner_id=f.friend_id
   and w.workout_date=b.current_day
 group by f.friend_id,b.current_day;
 $$;
revoke all on function tomove_private.get_friend_training_today() from public,anon;
grant execute on function tomove_private.get_friend_training_today() to authenticated;
-- Only the invoker wrappers are exposed through PostgREST. Privileged implementations stay in the private schema.
create or replace function public.find_user_by_id(query_id text)
 returns table(id uuid,name text,username text) language sql stable security invoker set search_path = '' as $$
 select * from tomove_private.find_user_by_id(query_id);
$$;
revoke all on function public.find_user_by_id(text) from public,anon;
grant execute on function public.find_user_by_id(text) to authenticated;

create or replace function public.send_friend_request(other_id uuid)
 returns void language sql security invoker set search_path = '' as $$
 select tomove_private.send_friend_request(other_id);
$$;
revoke all on function public.send_friend_request(uuid) from public,anon;
grant execute on function public.send_friend_request(uuid) to authenticated;

create or replace function public.accept_friend_request(request_id uuid)
 returns void language sql security invoker set search_path = '' as $$
 select tomove_private.accept_friend_request(request_id);
$$;
revoke all on function public.accept_friend_request(uuid) from public,anon;
grant execute on function public.accept_friend_request(uuid) to authenticated;

create or replace function public.remove_friendship(request_id uuid)
 returns void language sql security invoker set search_path = '' as $$
 select tomove_private.remove_friendship(request_id);
$$;
revoke all on function public.remove_friendship(uuid) from public,anon;
grant execute on function public.remove_friendship(uuid) to authenticated;

create or replace function public.delete_my_account()
 returns void language sql security invoker set search_path = '' as $$
 select tomove_private.delete_my_account();
$$;
revoke all on function public.delete_my_account() from public,anon;
grant execute on function public.delete_my_account() to authenticated;

create or replace function public.get_friend_training_totals()
 returns table(user_id uuid,week_seconds bigint,week_days bigint,month_seconds bigint,month_days bigint) language sql stable security invoker set search_path = '' as $$
 select * from tomove_private.get_friend_training_totals();
$$;
revoke all on function public.get_friend_training_totals() from public,anon;
grant execute on function public.get_friend_training_totals() to authenticated;

create or replace function public.get_friend_training_today()
 returns table(user_id uuid,today_date date,today_seconds bigint) language sql stable security invoker set search_path = '' as $$
 select * from tomove_private.get_friend_training_today();
$$;
revoke all on function public.get_friend_training_today() from public,anon;
grant execute on function public.get_friend_training_today() to authenticated;

commit;
