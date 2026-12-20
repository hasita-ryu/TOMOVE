-- Only for databases where the ORIGINAL schema.sql has already been executed.
begin;
drop policy if exists "owner and accepted friends read workouts" on public.workouts;
drop policy if exists "owner reads workout details" on public.workouts;
create policy "owner reads workout details" on public.workouts for select to authenticated using (owner_id=(select auth.uid()));
-- Friends receive aggregate totals for the current calendar week/month (Japan time).
-- No date-by-date or individual workout data is returned, and no arbitrary date range is accepted.
create or replace function public.get_friend_training_totals()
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
revoke all on function public.get_friend_training_totals() from public,anon;
grant execute on function public.get_friend_training_totals() to authenticated;
commit;
