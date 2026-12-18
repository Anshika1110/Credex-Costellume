-- Run after the intake guard migration. Reports and contacts are server-only.
create table if not exists public.cost_reports (
  slug text primary key check (slug ~ '^[A-Za-z0-9_-]{32}$'),
  snapshot jsonb not null check (octet_length(snapshot::text) <= 80000),
  created_at timestamptz not null default now()
);

create table if not exists public.cost_report_leads (
  report_slug text primary key references public.cost_reports(slug) on delete cascade,
  email text not null check (char_length(email) between 3 and 254),
  company text check (char_length(company) <= 120),
  role text check (char_length(role) <= 80),
  spend_band text check (spend_band in ('under-100','100-999','1000-9999','10000-plus')),
  interest text not null default 'report-only' check (interest in ('report-only','call','price-alert')),
  email_status text not null default 'pending'
    check (email_status in ('pending','sent','unconfirmed')),
  created_at timestamptz not null default now()
);

create table if not exists public.report_rate_limits (
  day date not null,
  kind text not null check (kind in ('global','ip','email')),
  subject text not null,
  minute_start timestamptz not null,
  minute_count integer not null default 0,
  day_count integer not null default 0,
  primary key (day, kind, subject)
);

alter table public.cost_reports enable row level security;
alter table public.cost_report_leads enable row level security;
alter table public.report_rate_limits enable row level security;
revoke all on public.cost_reports, public.cost_report_leads, public.report_rate_limits
  from public, anon, authenticated;
grant select on public.cost_reports to service_role;
grant select (report_slug) on public.cost_report_leads to service_role;
grant update (email_status) on public.cost_report_leads to service_role;

create or replace function public.create_cost_report(
  p_slug text, p_snapshot jsonb, p_email text, p_company text, p_role text,
  p_spend_band text, p_interest text, p_ip_hash text, p_email_hash text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_day date := (v_now at time zone 'UTC')::date;
  v_minute timestamptz := date_trunc('minute', v_now);
  v_global integer;
  v_ip public.report_rate_limits%rowtype;
  v_email integer;
begin
  if p_slug is null or p_slug !~ '^[A-Za-z0-9_-]{32}$'
    or p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$'
    or p_email_hash is null or p_email_hash !~ '^[0-9a-f]{64}$'
    or p_snapshot is null or p_snapshot->>'version' is distinct from '1'
    or octet_length(p_snapshot::text) > 80000
    or p_email is null or char_length(p_email) not between 3 and 254 then
    return jsonb_build_object('allowed', false, 'reason', 'invalid');
  end if;

  -- Lock the global row to serialize checks and inserts across instances.
  insert into public.report_rate_limits(day, kind, subject, minute_start)
    values (v_day, 'global', 'all', v_minute) on conflict do nothing;
  select day_count into v_global from public.report_rate_limits
    where day = v_day and kind = 'global' and subject = 'all' for update;
  if v_global >= 100 then
    return jsonb_build_object('allowed', false, 'reason', 'rate');
  end if;

  select * into v_ip from public.report_rate_limits
    where day = v_day and kind = 'ip' and subject = p_ip_hash;
  select day_count into v_email from public.report_rate_limits
    where day = v_day and kind = 'email' and subject = p_email_hash;
  if coalesce(v_ip.day_count, 0) >= 20 or
    (v_ip.minute_start = v_minute and v_ip.minute_count >= 5) or coalesce(v_email, 0) >= 3 then
    return jsonb_build_object('allowed', false, 'reason', 'rate');
  end if;

  insert into public.report_rate_limits(day, kind, subject, minute_start)
    values (v_day, 'ip', p_ip_hash, v_minute),
           (v_day, 'email', p_email_hash, v_minute)
    on conflict do nothing;

  insert into public.cost_reports(slug, snapshot) values (p_slug, p_snapshot);
  insert into public.cost_report_leads(report_slug, email, company, role, spend_band, interest)
    values (p_slug, p_email, nullif(p_company, ''), nullif(p_role, ''), p_spend_band, p_interest);
  update public.report_rate_limits set day_count = day_count + 1
    where day = v_day and kind = 'global' and subject = 'all';
  update public.report_rate_limits
    set day_count = day_count + 1, minute_start = v_minute,
      minute_count = case when minute_start = v_minute then minute_count + 1 else 1 end
    where day = v_day and ((kind = 'ip' and subject = p_ip_hash)
      or (kind = 'email' and subject = p_email_hash));
  return jsonb_build_object('allowed', true);
end;
$$;

revoke all on function public.create_cost_report(text,jsonb,text,text,text,text,text,text,text)
  from public, anon, authenticated;
grant execute on function public.create_cost_report(text,jsonb,text,text,text,text,text,text,text)
  to service_role;
