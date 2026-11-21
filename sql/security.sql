-- Distributed counters for the edge limiter. Run once in the Supabase SQL editor.

create table if not exists public.sy_hits (
  key text primary key,
  n int not null default 1,
  reset_at timestamptz not null
);

create index if not exists sy_hits_reset_idx on public.sy_hits (reset_at);

/**
 * Atomic fixed-window hit. Returns the current count and the remaining window in ms.
 * `on conflict` makes concurrent requests from different lambdas agree on one row.
 */
create or replace function public.sy_hit(p_key text, p_window_ms int)
returns table (n int, reset_ms int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_n int;
  v_reset timestamptz;
begin
  insert into public.sy_hits as h (key, n, reset_at)
  values (p_key, 1, now() + make_interval(secs => p_window_ms / 1000.0))
  on conflict (key) do update
    set n = case when h.reset_at <= now() then 1 else h.n + 1 end,
        reset_at = case when h.reset_at <= now() then excluded.reset_at else h.reset_at end
  returning h.n, h.reset_at into v_n, v_reset;

  -- Cheap opportunistic cleanup so the table never grows unbounded.
  if random() < 0.02 then
    delete from public.sy_hits where reset_at < now() - interval '1 hour';
  end if;

  return query select v_n, greatest(0, extract(milliseconds from (v_reset - now()))::int);
end;
$$;

revoke all on function public.sy_hit(text, int) from anon, authenticated;
grant execute on function public.sy_hit(text, int) to service_role;