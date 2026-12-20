begin;
insert into auth.users(id,email) values ('77d63a68-9a3a-4e59-8ab7-e83af498ac01','tomove-rls-a@example.invalid'),('77d63a68-9a3a-4e59-8ab7-e83af498ac02','tomove-rls-b@example.invalid'),('77d63a68-9a3a-4e59-8ab7-e83af498ac03','tomove-rls-c@example.invalid');
set local role authenticated;
set local request.jwt.claim.sub = '77d63a68-9a3a-4e59-8ab7-e83af498ac01';
insert into public.profiles(id,name,username) values ('77d63a68-9a3a-4e59-8ab7-e83af498ac01','Fixture A','tomove_rls_a');
insert into public.workouts(owner_id,workout_date,duration_seconds,measured_seconds,parts,exercises,memo) values
('77d63a68-9a3a-4e59-8ab7-e83af498ac01',(now() at time zone 'Asia/Tokyo')::date,1200,1300,array['胸'],'private exercise','private memo'),
('77d63a68-9a3a-4e59-8ab7-e83af498ac01',(now() at time zone 'Asia/Tokyo')::date,1500,1600,array['背中'],'private exercise 2','private memo 2'),
('77d63a68-9a3a-4e59-8ab7-e83af498ac01',(now() at time zone 'Asia/Tokyo')::date-1,600,600,array['腕'],'',''),
('77d63a68-9a3a-4e59-8ab7-e83af498ac01',(now() at time zone 'Asia/Tokyo')::date+1,900,900,array['腕'],'','');
do $$ begin
  if (select count(*) from public.workouts)<>4 then raise exception 'owner workouts visibility'; end if;
  if (select count(*) from public.get_friend_training_today())<>0 then raise exception 'no friendship totals'; end if;
end $$;
set local request.jwt.claim.sub = '77d63a68-9a3a-4e59-8ab7-e83af498ac02';
insert into public.profiles(id,name,username) values ('77d63a68-9a3a-4e59-8ab7-e83af498ac02','Fixture B','tomove_rls_b');
do $$ begin
  if (select count(*) from public.workouts)<>0 then raise exception 'non-friend sees workouts'; end if;
  if (select count(*) from public.find_user_by_id('tomove_rls_a'))<>1 then raise exception 'exact user ID search'; end if;
  begin
    insert into public.workouts(owner_id,workout_date,duration_seconds,measured_seconds,parts) values ('77d63a68-9a3a-4e59-8ab7-e83af498ac01',current_date,1,1,array['胸']);
    raise exception 'forged owner insert permitted';
  exception when insufficient_privilege then null;
  end;
end $$;
select public.send_friend_request('77d63a68-9a3a-4e59-8ab7-e83af498ac01');
do $$ begin
  if (select count(*) from public.get_friend_training_today())<>0 then raise exception 'pending friendship totals leaked'; end if;
  if (select count(*) from public.get_friend_training_totals())<>0 then raise exception 'pending weekly totals leaked'; end if;
  begin
    perform public.accept_friend_request((select id from public.friendships where requester='77d63a68-9a3a-4e59-8ab7-e83af498ac02' and addressee='77d63a68-9a3a-4e59-8ab7-e83af498ac01'));
    raise exception 'sender accepted own request';
  exception when raise_exception then
    if sqlerrm<>'Request not found' then raise; end if;
  end;
end $$;
set local request.jwt.claim.sub = '77d63a68-9a3a-4e59-8ab7-e83af498ac01';
select public.accept_friend_request((select id from public.friendships where requester='77d63a68-9a3a-4e59-8ab7-e83af498ac02' and addressee='77d63a68-9a3a-4e59-8ab7-e83af498ac01'));
do $$ begin
  if not exists(select 1 from public.get_friend_training_today() where user_id='77d63a68-9a3a-4e59-8ab7-e83af498ac02' and today_seconds=0) then raise exception 'zero total not returned'; end if;
end $$;
set local request.jwt.claim.sub = '77d63a68-9a3a-4e59-8ab7-e83af498ac02';
do $$ declare changed int; begin
  if (select count(*) from public.workouts)<>0 then raise exception 'accepted friend sees private workouts'; end if;
  if not exists(select 1 from public.get_friend_training_today() where user_id='77d63a68-9a3a-4e59-8ab7-e83af498ac01' and today_seconds=2700) then raise exception 'today total wrong'; end if;
  if not exists(select 1 from public.get_friend_training_totals() where user_id='77d63a68-9a3a-4e59-8ab7-e83af498ac01' and week_seconds>=2700 and month_seconds>=2700) then raise exception 'week/month total wrong'; end if;
  update public.workouts set duration_seconds=1 where owner_id='77d63a68-9a3a-4e59-8ab7-e83af498ac01'; get diagnostics changed = row_count;
  if changed<>0 then raise exception 'friend modified record'; end if;
  delete from public.workouts where owner_id='77d63a68-9a3a-4e59-8ab7-e83af498ac01'; get diagnostics changed = row_count;
  if changed<>0 then raise exception 'friend deleted record'; end if;
end $$;
set local request.jwt.claim.sub = '77d63a68-9a3a-4e59-8ab7-e83af498ac03';
insert into public.profiles(id,name,username) values ('77d63a68-9a3a-4e59-8ab7-e83af498ac03','Fixture C','tomove_rls_c');
do $$ begin
  if (select count(*) from public.workouts)<>0 or (select count(*) from public.friendships)<>0 or (select count(*) from public.get_friend_training_today())<>0 then raise exception 'outsider access'; end if;
end $$;
set local request.jwt.claim.sub = '77d63a68-9a3a-4e59-8ab7-e83af498ac02';
select public.remove_friendship((select id from public.friendships where requester='77d63a68-9a3a-4e59-8ab7-e83af498ac02' and addressee='77d63a68-9a3a-4e59-8ab7-e83af498ac01'));
do $$ begin
  if (select count(*) from public.get_friend_training_today())<>0 or (select count(*) from public.get_friend_training_totals())<>0 then raise exception 'removed friendship totals leaked'; end if;
end $$;
reset role;
do $$ begin
  if has_table_privilege('anon','public.workouts','SELECT') or has_function_privilege('anon','public.get_friend_training_today()','EXECUTE') then raise exception 'anonymous data access'; end if;
end $$;
rollback;
select 'PASS: owner, non-friend, pending, accept, daily and week/month aggregates, outsider, removed, anonymous; all fixtures rolled back' as result;