-- A guest confirms they've marked everything they share. Their receipt locks until they reopen it.
alter table public.guests add column done_at timestamptz;

-- A new expense might be anyone's, so everyone has to look again.
create function public.reopen_guests_on_new_expense()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.guests set done_at = null where party_id = new.party_id;
  return new;
end;
$$;

create trigger expenses_reopen_guests
  after insert on public.expenses
  for each row execute function public.reopen_guests_on_new_expense();

revoke execute on function public.reopen_guests_on_new_expense()
  from public, anon, authenticated;
