create policy "Admins can delete programmes"
on public.programmes
for delete
to authenticated
using (public.current_user_role() in ('admin', 'super_admin'));
