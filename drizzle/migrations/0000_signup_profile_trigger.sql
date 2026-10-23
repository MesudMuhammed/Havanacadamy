CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'phone', ''))
  on conflict (id) do update set full_name = excluded.full_name, email = excluded.email, phone = excluded.phone;
  if not exists (select 1 from public.user_roles where user_id = new.id and role = 'user') then
    insert into public.user_roles (user_id, role) values (new.id, 'user');
  end if;
  if lower(new.email) = 'mesud.muhammed.dev@gmail.com' and not exists (select 1 from public.user_roles where user_id = new.id and role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $function$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();