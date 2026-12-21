create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
-- No policies: the website can't read or change this table.
alter table public.admins enable row level security;

create function public.admin_list_users()
returns table (email text, name text, plan text, joined timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = auth.uid()) then
    raise exception 'Admins only';
  end if;
  return query
    select u.email::text, d.profile->>'name', s.plan, u.created_at
    from auth.users u
    left join public.user_data d on d.user_id = u.id
    left join public.subscriptions s on s.user_id = u.id
    order by u.created_at desc;
end $$;

revoke execute on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;

-- Make yourself admin. Sign up on the website first.
insert into public.admins (user_id)
select id from auth.users where email = 'cheatchoulinn@gmail.com';
