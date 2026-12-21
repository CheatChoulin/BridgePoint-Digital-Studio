create function public.is_admin() returns boolean
language sql security definer stable set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create function public.admin_set_role(target text, make_admin boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare target_id uuid;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  -- Only confirmed accounts can be given a role.
  select id into target_id from auth.users
    where email = lower(target) and email_confirmed_at is not null;
  if target_id is null then raise exception 'No confirmed account with that email'; end if;
  if make_admin then
    insert into public.admins (user_id) values (target_id) on conflict do nothing;
  else
    if target_id = auth.uid() or lower(target) = 'cheatchoulinn@gmail.com' then
      raise exception 'You cannot remove yourself or the owner';
    end if;
    delete from public.admins where user_id = target_id;
  end if;
end $$;

drop function public.admin_list_users();
create function public.admin_list_users()
returns table (email text, name text, plan text, joined timestamptz, admin boolean)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return query
    select u.email::text, d.profile->>'name', s.plan, u.created_at, a.user_id is not null
    from auth.users u
    left join public.user_data d on d.user_id = u.id
    left join public.subscriptions s on s.user_id = u.id
    left join public.admins a on a.user_id = u.id
    order by u.created_at desc;
end $$;

revoke execute on function public.is_admin(), public.admin_set_role(text, boolean), public.admin_list_users() from public, anon;
grant execute on function public.is_admin(), public.admin_set_role(text, boolean), public.admin_list_users() to authenticated;
