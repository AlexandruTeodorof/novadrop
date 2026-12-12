-- Novadrop core schema: tables, RLS, functions
-- Handoff v02 §4.1–4.3, eng review R1–R5

-- ════════════════════════════════════════════
-- TABLES
-- ════════════════════════════════════════════

create table fans (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null default '',
  interests text[] not null default '{}',
  points integer not null default 0 check (points >= 0),
  picked_show_ids uuid[] not null default '{}',
  is_seeded boolean not null default false,
  created_at timestamptz not null default now()
);

create table shows (
  id uuid primary key default gen_random_uuid(),
  artist_name text not null,
  stage text not null,
  starts_at timestamptz not null
);

create table partners (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  zone text not null,
  lat double precision not null default 0,
  lng double precision not null default 0
);

create table challenges (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references partners(id),
  title text not null,
  description text not null default '',
  tags text[] not null default '{}',
  duration_min integer not null,
  points integer not null check (points > 0),
  size text not null default 'small' check (size in ('big', 'small')),
  max_participants integer,
  spectator_count integer not null default 0
);

create table drops (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references partners(id),
  type text not null check (type in ('deal', 'perk')),
  title text not null check (char_length(title) between 3 and 40),
  cap integer not null check (cap between 1 and 500),
  claimed_count integer not null default 0 check (claimed_count >= 0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  min_tier text not null default 'bronze' check (min_tier in ('bronze', 'silver', 'gold')),
  target_tag text,
  target_free_min integer check (target_free_min in (15, 30, 45, 60))
);

create table codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  challenge_id uuid references challenges(id),
  drop_id uuid references drops(id),
  fan_id uuid references fans(id),
  partner_id uuid not null references partners(id),
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  constraint code_has_source check (
    (challenge_id is not null and drop_id is null) or
    (challenge_id is null and drop_id is not null)
  ),
  constraint one_claim_per_fan_per_drop unique (drop_id, fan_id)
);

create table wrong_tries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  attempted_at timestamptz not null default now()
);

-- ════════════════════════════════════════════
-- INDEXES
-- ════════════════════════════════════════════

create index idx_codes_fan_id on codes(fan_id);
create index idx_codes_drop_id on codes(drop_id);
create index idx_codes_code on codes(code);
create index idx_drops_partner_id on drops(partner_id);
create index idx_drops_ends_at on drops(ends_at);
create index idx_challenges_partner_id on challenges(partner_id);
create index idx_shows_starts_at on shows(starts_at);

-- Column-level security: prevent fans from writing points/is_seeded directly
revoke update on fans from authenticated;
grant update (nickname, interests, picked_show_ids) on fans to authenticated;
create index idx_wrong_tries_user_id_time on wrong_tries(user_id, attempted_at);

-- ════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ════════════════════════════════════════════

alter table fans enable row level security;
alter table shows enable row level security;
alter table partners enable row level security;
alter table challenges enable row level security;
alter table drops enable row level security;
alter table codes enable row level security;
alter table wrong_tries enable row level security;

-- Fans: read own row, insert own row
create policy fans_select on fans for select using (id = auth.uid());
create policy fans_insert on fans for insert with check (id = auth.uid());
create policy fans_update on fans for update using (id = auth.uid());

-- Shows: anyone authenticated can read
create policy shows_select on shows for select using (auth.uid() is not null);

-- Partners: authenticated can read all (needed for feed partner names)
create policy partners_select on partners for select using (auth.uid() is not null);

-- Challenges: authenticated can read all
create policy challenges_select on challenges for select using (auth.uid() is not null);

-- Drops: authenticated can read active drops
create policy drops_select on drops for select using (auth.uid() is not null);

-- Codes: fans see their own codes, partners see codes for their drops/challenges
create policy codes_fan_select on codes for select using (fan_id = auth.uid());
create policy codes_partner_select on codes for select using (
  partner_id in (select p.id from partners p where p.auth_user_id = auth.uid())
);

-- Wrong tries: users see their own
create policy wrong_tries_select on wrong_tries for select using (user_id = auth.uid());
create policy wrong_tries_insert on wrong_tries for insert with check (user_id = auth.uid());

-- ════════════════════════════════════════════
-- HELPER FUNCTIONS
-- ════════════════════════════════════════════

-- Tier from points (§3.1)
create or replace function tier_of(p integer) returns text as $$
begin
  if p >= 1000 then return 'gold'; end if;
  if p >= 400 then return 'silver'; end if;
  return 'bronze';
end;
$$ language plpgsql immutable;

-- Festival day: 06:00–05:59 next morning, Bucharest (§3.2)
create or replace function festival_day(ts timestamptz default now()) returns date as $$
begin
  return ((ts at time zone 'Europe/Bucharest') - interval '6 hours')::date;
end;
$$ language plpgsql immutable;

-- Free minutes until next picked show (§3.2)
create or replace function free_minutes(fan_row fans) returns integer as $$
declare
  next_start timestamptz;
begin
  select s.starts_at into next_start
  from shows s
  where s.id = any(fan_row.picked_show_ids)
    and s.starts_at > now()
    and festival_day(s.starts_at) = festival_day(now())
  order by s.starts_at
  limit 1;

  if next_start is null then return null; end if;
  return extract(epoch from (next_start - now()))::integer / 60;
end;
$$ language plpgsql stable;

-- Fan matches drop target (§3.3) — the single targeting rule
create or replace function fan_matches_target(
  fan_row fans,
  p_free_min integer,
  p_tag text,
  p_min_tier text
) returns boolean as $$
declare
  fm integer;
  fan_tier text;
begin
  fan_tier := tier_of(fan_row.points);

  -- Tier check
  if p_min_tier = 'gold' and fan_tier != 'gold' then return false; end if;
  if p_min_tier = 'silver' and fan_tier = 'bronze' then return false; end if;

  -- Tag check
  if p_tag is not null and not (p_tag = any(fan_row.interests)) then return false; end if;

  -- Free time check (null p_free_min = perk, skip time check)
  if p_free_min is not null then
    fm := free_minutes(fan_row);
    -- Fans with no upcoming show count as free (§3.3)
    if fm is not null and fm < p_free_min then return false; end if;
  end if;

  return true;
end;
$$ language plpgsql stable;

-- Code character set: ABCDEFGHJKMNPQRSTUVWXYZ23456789 (§3.4)
create or replace function generate_code() returns text as $$
declare
  chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  result text := '';
  i integer;
begin
  for i in 1..6 loop
    result := result || substr(chars, floor(random() * length(chars))::integer + 1, 1);
  end loop;
  return result;
end;
$$ language plpgsql volatile;

-- Count wrong tries in last 10 minutes
create or replace function count_recent_wrong_tries(p_user_id uuid) returns integer as $$
begin
  return (
    select count(*)::integer
    from wrong_tries
    where user_id = p_user_id
      and attempted_at > now() - interval '10 minutes'
  );
end;
$$ language plpgsql stable;

-- ════════════════════════════════════════════
-- CORE DATABASE FUNCTIONS (§4.2)
-- ════════════════════════════════════════════

-- Audience count (§4.2): count fans matching target
create or replace function drop_audience(
  p_partner_id uuid,
  p_free_min integer,
  p_tag text,
  p_min_tier text
) returns integer as $$
begin
  return (
    select count(*)::integer
    from fans f
    where f.is_seeded = false
      and fan_matches_target(f, p_free_min, p_tag, p_min_tier)
  );
end;
$$ language plpgsql stable security definer;

-- Launch a drop (§4.2, §3.3)
create or replace function launch_drop(
  p_title text,
  p_cap integer,
  p_min_tier text,
  p_tag text,
  p_free_min integer,
  p_duration_min integer,
  p_type text
) returns jsonb as $$
declare
  v_partner partners;
  v_today date;
  v_drops_today integer;
  v_ends_at timestamptz;
  v_drop drops;
begin
  -- Get calling partner
  select * into v_partner from partners where auth_user_id = auth.uid();
  if v_partner is null then
    return jsonb_build_object('ok', false, 'error', 'not_a_partner');
  end if;

  -- Validate title
  if char_length(p_title) < 3 or char_length(p_title) > 40 then
    return jsonb_build_object('ok', false, 'error', 'invalid_fields');
  end if;

  -- Validate cap
  if p_cap < 1 or p_cap > 500 then
    return jsonb_build_object('ok', false, 'error', 'invalid_fields');
  end if;

  -- Validate free_min (§3.3: must be 15, 30, 45, or 60 for deals; null for perks)
  if p_type = 'deal' and p_free_min not in (15, 30, 45, 60) then
    return jsonb_build_object('ok', false, 'error', 'invalid_fields');
  end if;

  -- Validate duration (§3.3: 15, 30, 45, or 60; <= free_min for deals)
  if p_duration_min not in (15, 30, 45, 60) then
    return jsonb_build_object('ok', false, 'error', 'invalid_fields');
  end if;
  if p_type = 'deal' and p_duration_min > p_free_min then
    return jsonb_build_object('ok', false, 'error', 'invalid_fields');
  end if;

  -- Check 3-drop daily limit for deals (§3.3), exempt QA Test partner
  if p_type = 'deal' and v_partner.name != 'QA Test' then
    v_today := festival_day(now());
    select count(*)::integer into v_drops_today
    from drops
    where partner_id = v_partner.id
      and type = 'deal'
      and festival_day(starts_at) = v_today;
    if v_drops_today >= 3 then
      return jsonb_build_object('ok', false, 'error', 'limit_reached');
    end if;
  end if;

  -- Compute ends_at (§3.3)
  if p_type = 'perk' then
    -- Perks last until end of festival day (05:59 next morning)
    v_ends_at := (festival_day(now()) + interval '1 day' + interval '5 hours 59 minutes')::timestamptz;
  else
    v_ends_at := now() + (p_duration_min || ' minutes')::interval;
  end if;

  insert into drops (partner_id, type, title, cap, starts_at, ends_at, min_tier, target_tag, target_free_min)
  values (v_partner.id, p_type, p_title, p_cap, now(), v_ends_at, p_min_tier, p_tag, p_free_min)
  returning * into v_drop;

  return jsonb_build_object('ok', true, 'data', row_to_json(v_drop));
end;
$$ language plpgsql volatile security definer;

-- Claim a drop (§4.2, eng review R1: fixed check order)
create or replace function claim_drop(p_drop_id uuid) returns jsonb as $$
declare
  v_fan fans;
  v_drop drops;
  v_code_text text;
  v_code codes;
  v_existing_code codes;
  v_active_deal codes;
  v_updated integer;
begin
  -- Auth check
  select * into v_fan from fans where id = auth.uid();
  if v_fan is null then
    return jsonb_build_object('ok', false, 'error', 'not_eligible');
  end if;

  -- Seeded fans (Ana) don't claim via live alerts (O9) — but CAN claim perks manually
  -- (Ana can claim the Gold perk, just not targeted deal alerts)

  -- Get the drop
  select * into v_drop from drops where id = p_drop_id;
  if v_drop is null then
    return jsonb_build_object('ok', false, 'error', 'ended');
  end if;

  -- R1 step 1: fan_matches_target
  if not fan_matches_target(v_fan, v_drop.target_free_min, v_drop.target_tag, v_drop.min_tier) then
    return jsonb_build_object('ok', false, 'error', 'not_eligible');
  end if;

  -- R1 step 2: already has this drop's code
  select * into v_existing_code from codes where drop_id = p_drop_id and fan_id = v_fan.id;
  if found then
    return jsonb_build_object('ok', false, 'error', 'already_claimed');
  end if;

  -- One unused deal at a time (§3.3)
  if v_drop.type = 'deal' then
    select c.* into v_active_deal
    from codes c
    join drops d on d.id = c.drop_id
    where c.fan_id = v_fan.id
      and d.type = 'deal'
      and c.used_at is null
      and c.expires_at > now();
    if found then
      return jsonb_build_object('ok', false, 'error', 'has_active_deal');
    end if;
  end if;

  -- R1 step 3: conditional increment (atomic)
  update drops
  set claimed_count = claimed_count + 1
  where id = p_drop_id
    and claimed_count < cap
    and now() >= starts_at
    and now() < ends_at
  returning 1 into v_updated;

  if v_updated is null then
    -- Re-read to give specific reason
    select * into v_drop from drops where id = p_drop_id;
    if now() >= v_drop.ends_at then
      return jsonb_build_object('ok', false, 'error', 'ended');
    else
      return jsonb_build_object('ok', false, 'error', 'sold_out');
    end if;
  end if;

  -- R1 step 4: generate and insert code
  v_code_text := generate_code();
  begin
    insert into codes (code, drop_id, fan_id, partner_id, expires_at)
    values (
      v_code_text,
      p_drop_id,
      v_fan.id,
      v_drop.partner_id,
      v_drop.ends_at + interval '30 minutes'
    )
    returning * into v_code;
  exception when unique_violation then
    -- Same-fan race: rollback the increment
    update drops set claimed_count = claimed_count - 1 where id = p_drop_id;
    return jsonb_build_object('ok', false, 'error', 'already_claimed');
  end;

  return jsonb_build_object('ok', true, 'data', row_to_json(v_code));
end;
$$ language plpgsql volatile security definer;

-- Give up a deal (§3.3)
create or replace function give_up_deal(p_code_id uuid) returns jsonb as $$
declare
  v_code codes;
begin
  select c.* into v_code
  from codes c
  join drops d on d.id = c.drop_id
  where c.id = p_code_id
    and c.fan_id = auth.uid()
    and d.type = 'deal'
    and c.used_at is null
    and c.expires_at > now();

  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  delete from codes where id = v_code.id;
  update drops set claimed_count = claimed_count - 1 where id = v_code.drop_id;

  return jsonb_build_object('ok', true, 'data', null);
end;
$$ language plpgsql volatile security definer;

-- Issue a challenge code (§4.2)
create or replace function issue_challenge_code(p_challenge_id uuid) returns jsonb as $$
declare
  v_partner partners;
  v_challenge challenges;
  v_code_text text;
  v_code codes;
begin
  select * into v_partner from partners where auth_user_id = auth.uid();
  if v_partner is null then
    return jsonb_build_object('ok', false, 'error', 'not_yours');
  end if;

  select * into v_challenge from challenges where id = p_challenge_id and partner_id = v_partner.id;
  if v_challenge is null then
    return jsonb_build_object('ok', false, 'error', 'not_yours');
  end if;

  v_code_text := generate_code();
  insert into codes (code, challenge_id, partner_id, expires_at)
  values (v_code_text, p_challenge_id, v_partner.id, now() + interval '10 minutes')
  returning * into v_code;

  return jsonb_build_object('ok', true, 'data', row_to_json(v_code));
end;
$$ language plpgsql volatile security definer;

-- Redeem a challenge code (§4.2, R5: guess limit + normalization)
create or replace function redeem_challenge_code(p_code_input text) returns jsonb as $$
declare
  v_fan fans;
  v_normalized text;
  v_code codes;
  v_new_points integer;
  v_old_tier text;
  v_new_tier text;
  v_tries integer;
begin
  select * into v_fan from fans where id = auth.uid();
  if v_fan is null then
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;

  -- R5: check rate limit (5 per 10 min for fans)
  v_tries := count_recent_wrong_tries(auth.uid());
  if v_tries >= 5 then
    return jsonb_build_object('ok', false, 'error', 'too_many_tries');
  end if;

  -- R5: normalize input (uppercase, strip spaces and dashes)
  v_normalized := upper(replace(replace(p_code_input, '-', ''), ' ', ''));

  -- Find the code
  select * into v_code
  from codes
  where code = v_normalized
    and challenge_id is not null;

  if not found then
    insert into wrong_tries (user_id) values (auth.uid());
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;

  -- Check if used
  if v_code.used_at is not null then
    insert into wrong_tries (user_id) values (auth.uid());
    return jsonb_build_object('ok', false, 'error', 'already_used');
  end if;

  -- Check if expired
  if now() > v_code.expires_at then
    insert into wrong_tries (user_id) values (auth.uid());
    return jsonb_build_object('ok', false, 'error', 'expired');
  end if;

  -- Redeem: bind to fan, mark used, add points
  v_old_tier := tier_of(v_fan.points);
  v_new_points := v_fan.points + (select c.points from challenges c where c.id = v_code.challenge_id);
  v_new_tier := tier_of(v_new_points);

  update codes set fan_id = v_fan.id, used_at = now() where id = v_code.id;
  update fans set points = v_new_points where id = v_fan.id;

  return jsonb_build_object(
    'ok', true,
    'data', jsonb_build_object(
      'points', v_new_points,
      'tierChanged', v_old_tier != v_new_tier,
      'newTier', v_new_tier
    )
  );
end;
$$ language plpgsql volatile security definer;

-- Redeem a drop code (§4.2, R5: guess limit for partners is 20)
create or replace function redeem_drop_code(p_code_input text) returns jsonb as $$
declare
  v_partner partners;
  v_normalized text;
  v_code codes;
  v_drop drops;
  v_fan fans;
  v_tries integer;
begin
  select * into v_partner from partners where auth_user_id = auth.uid();
  if v_partner is null then
    return jsonb_build_object('ok', false, 'error', 'not_yours');
  end if;

  -- R5: rate limit (20 per 10 min for partners)
  v_tries := count_recent_wrong_tries(auth.uid());
  if v_tries >= 20 then
    return jsonb_build_object('ok', false, 'error', 'too_many_tries');
  end if;

  v_normalized := upper(replace(replace(p_code_input, '-', ''), ' ', ''));

  select * into v_code
  from codes
  where code = v_normalized
    and drop_id is not null;

  if not found then
    insert into wrong_tries (user_id) values (auth.uid());
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;

  if v_code.used_at is not null then
    insert into wrong_tries (user_id) values (auth.uid());
    return jsonb_build_object('ok', false, 'error', 'already_used');
  end if;

  -- Check it's this partner's drop
  select * into v_drop from drops where id = v_code.drop_id;
  if v_drop.partner_id != v_partner.id then
    insert into wrong_tries (user_id) values (auth.uid());
    return jsonb_build_object('ok', false, 'error', 'not_yours');
  end if;

  -- Check expired
  if now() > v_code.expires_at then
    insert into wrong_tries (user_id) values (auth.uid());
    return jsonb_build_object('ok', false, 'error', 'expired');
  end if;

  -- Redeem
  update codes set used_at = now() where id = v_code.id;
  select * into v_fan from fans where id = v_code.fan_id;

  return jsonb_build_object(
    'ok', true,
    'data', jsonb_build_object(
      'drop', row_to_json(v_drop),
      'fanNickname', coalesce(v_fan.nickname, 'Fan')
    )
  );
end;
$$ language plpgsql volatile security definer;

-- Enable Realtime on drops (for live drop alerts)
alter publication supabase_realtime add table drops;
