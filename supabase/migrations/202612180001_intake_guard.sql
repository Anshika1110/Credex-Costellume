-- Private counters for AI intake. Run once in the Supabase SQL editor.
create table if not exists public.intake_daily_budget (
  day date primary key,
  reserved_micro_usd bigint not null default 0
    check (reserved_micro_usd between 0 and 4900000)
);

create table if not exists public.intake_ip_limits (
  day date not null,
  ip_hash text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  minute_start timestamptz not null,
  minute_count integer not null default 0 check (minute_count >= 0),
  day_count integer not null default 0 check (day_count >= 0),
  primary key (day, ip_hash)
);

alter table public.intake_daily_budget enable row level security;
alter table public.intake_ip_limits enable row level security;
revoke all on public.intake_daily_budget from public, anon, authenticated;
revoke all on public.intake_ip_limits from public, anon, authenticated;

create or replace function public.reserve_intake_request(p_ip_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_day date := (v_now at time zone 'UTC')::date;
  v_minute timestamptz := date_trunc('minute', v_now);
  v_crosses_day boolean := (v_now at time zone 'UTC')::time >= time '23:59:00';
  v_reserved bigint;
  v_next_reserved bigint;
  v_ip public.intake_ip_limits%rowtype;
  v_reservation constant bigint := 20000; -- $0.02 per request
  v_cap constant bigint := 4900000; -- $4.90 per UTC day
begin
  if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('allowed', false, 'reason', 'invalid');
  end if;

  -- Serialize reservations across all server instances.
  insert into public.intake_daily_budget(day) values (v_day)
    on conflict (day) do nothing;
  select reserved_micro_usd into v_reserved
    from public.intake_daily_budget where day = v_day for update;
  if v_reserved + v_reservation > v_cap then
    return jsonb_build_object('allowed', false, 'reason', 'budget');
  end if;

  -- Reserve the next day as well near midnight for in-flight requests.
  if v_crosses_day then
    insert into public.intake_daily_budget(day) values (v_day + 1)
      on conflict (day) do nothing;
    select reserved_micro_usd into v_next_reserved
      from public.intake_daily_budget where day = v_day + 1 for update;
    if v_next_reserved + v_reservation > v_cap then
      return jsonb_build_object('allowed', false, 'reason', 'budget');
    end if;
  end if;

  insert into public.intake_ip_limits(day, ip_hash, minute_start)
    values (v_day, p_ip_hash, v_minute) on conflict (day, ip_hash) do nothing;
  select * into strict v_ip from public.intake_ip_limits
    where day = v_day and ip_hash = p_ip_hash for update;
  if v_ip.day_count >= 30 or
     (v_ip.minute_start = v_minute and v_ip.minute_count >= 5) then
    return jsonb_build_object('allowed', false, 'reason', 'rate');
  end if;

  update public.intake_ip_limits
    set minute_start = v_minute,
        minute_count = case when minute_start = v_minute then minute_count + 1 else 1 end,
        day_count = day_count + 1
    where day = v_day and ip_hash = p_ip_hash;
  update public.intake_daily_budget
    set reserved_micro_usd = reserved_micro_usd + v_reservation where day = v_day;
  if v_crosses_day then
    update public.intake_daily_budget
      set reserved_micro_usd = reserved_micro_usd + v_reservation where day = v_day + 1;
  end if;
  return jsonb_build_object('allowed', true, 'day', v_day::text);
end;
$$;

revoke all on function public.reserve_intake_request(text) from public, anon, authenticated;
grant execute on function public.reserve_intake_request(text) to service_role;
