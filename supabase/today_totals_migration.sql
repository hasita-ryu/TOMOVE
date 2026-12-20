-- For existing databases with the privacy migration already applied.
-- Idempotent: adds the current-day aggregate without changing any access policies.
begin;
-- Current day only, Japan time. No arbitrary dates or detail records are exposed.
create or replace function public.get_friend_training_today()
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
revoke all on function public.get_friend_training_today() from public,anon;
grant execute on function public.get_friend_training_today() to authenticated;
commit;
