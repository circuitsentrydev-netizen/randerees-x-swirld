-- Promote only a verified account to shop administrator.
-- 1. Register through the storefront with the approved email address.
-- 2. Replace the email below with the exact email of the shop owner.
-- 3. Run this statement in the Supabase SQL Editor.
insert into private.admin_users(user_id)
select id from auth.users
where lower(email) = lower('OWNER-EMAIL-HERE')
on conflict (user_id) do nothing;
