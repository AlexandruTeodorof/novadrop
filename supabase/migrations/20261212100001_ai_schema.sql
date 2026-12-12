-- Novadrop AI schema: fan_locations, zone_landmarks, quests, quest_stops, ai_configs, ai_events
-- ai-design.md §4

-- ════════════════════════════════════════════
-- TABLES
-- ════════════════════════════════════════════

-- GPS location tracking (§1.1)
create table fan_locations (
  fan_id uuid primary key references fans(id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  accuracy double precision,
  updated_at timestamptz not null default now()
);

-- Zone landmarks for quest question generation (§1.1)
create table zone_landmarks (
  id uuid primary key default gen_random_uuid(),
  zone text not null,
  landmark_name text not null,
  landmark_description text not null
);

-- Quests (§1.1 dispersal mechanism)
create table quests (
  id uuid primary key default gen_random_uuid(),
  fan_id uuid not null references fans(id),
  status text not null default 'active' check (status in ('active', 'completed', 'expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  points integer not null default 150,
  density_snapshot jsonb
);

-- Quest stops (§1.1 — 3 per quest)
create table quest_stops (
  id uuid primary key default gen_random_uuid(),
  quest_id uuid not null references quests(id) on delete cascade,
  stop_order integer not null check (stop_order between 1 and 3),
  zone text not null,
  question text not null,
  options jsonb not null, -- array of 3-4 strings
  correct_option integer not null,
  answered_at timestamptz,
  fan_answer integer,
  unique (quest_id, stop_order)
);

-- BYOK AI config (§3 — server-only, strict RLS)
create table ai_configs (
  user_id uuid primary key references auth.users(id) on delete cascade,
  provider text not null check (provider in ('anthropic', 'openai', 'google')),
  api_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- AI event log for narrator (§1.4)
create table ai_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in (
    'challenge_completed', 'drop_launched', 'drop_claimed',
    'tier_up', 'quest_completed', 'density_spike'
  )),
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ════════════════════════════════════════════
-- INDEXES
-- ════════════════════════════════════════════

create index idx_fan_locations_updated on fan_locations(updated_at);
create index idx_quests_fan_status on quests(fan_id, status);
create index idx_quest_stops_quest on quest_stops(quest_id);
create index idx_ai_events_created on ai_events(created_at);
create index idx_zone_landmarks_zone on zone_landmarks(zone);

-- ════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ════════════════════════════════════════════

alter table fan_locations enable row level security;
alter table zone_landmarks enable row level security;
alter table quests enable row level security;
alter table quest_stops enable row level security;
alter table ai_configs enable row level security;
alter table ai_events enable row level security;

-- fan_locations: fans can upsert their own row
create policy fan_locations_select on fan_locations for select using (fan_id = auth.uid());
create policy fan_locations_insert on fan_locations for insert with check (fan_id = auth.uid());
create policy fan_locations_update on fan_locations for update using (fan_id = auth.uid());

-- zone_landmarks: anyone authenticated can read (needed for map)
create policy zone_landmarks_select on zone_landmarks for select using (auth.uid() is not null);

-- quests: fans see their own quests
create policy quests_select on quests for select using (fan_id = auth.uid());

-- quest_stops: fans see stops for their own quests
create policy quest_stops_select on quest_stops for select using (
  quest_id in (select q.id from quests q where q.fan_id = auth.uid())
);

-- ai_configs: users can manage their own BYOK key; no access to other rows
create policy ai_configs_select on ai_configs for select using (user_id = auth.uid());
create policy ai_configs_insert on ai_configs for insert with check (user_id = auth.uid());
create policy ai_configs_update on ai_configs for update using (user_id = auth.uid());

-- ai_events: authenticated can read (for venue screen / narrator)
create policy ai_events_select on ai_events for select using (auth.uid() is not null);

-- ════════════════════════════════════════════
-- AI HELPER FUNCTIONS
-- ════════════════════════════════════════════

-- Update fan location (GPS)
create or replace function update_fan_location(
  p_lat double precision,
  p_lng double precision,
  p_accuracy double precision
) returns jsonb as $$
declare
  v_fan fans;
begin
  select * into v_fan from fans where id = auth.uid();
  if v_fan is null then
    return jsonb_build_object('ok', false, 'error', 'permission_denied');
  end if;

  insert into fan_locations (fan_id, lat, lng, accuracy, updated_at)
  values (auth.uid(), p_lat, p_lng, p_accuracy, now())
  on conflict (fan_id) do update
  set lat = excluded.lat, lng = excluded.lng, accuracy = excluded.accuracy, updated_at = now();

  return jsonb_build_object('ok', true, 'data', null);
end;
$$ language plpgsql volatile security definer;

-- Get zone density map (aggregates fans into zones by nearest partner centroid)
create or replace function get_zone_density() returns jsonb as $$
declare
  v_result jsonb;
begin
  with fan_zones as (
    select
      fl.fan_id,
      (select p.zone from partners p
       order by ((p.lat - fl.lat)^2 + (p.lng - fl.lng)^2)
       limit 1) as zone
    from fan_locations fl
    where fl.updated_at > now() - interval '5 minutes'
  ),
  zone_counts as (
    select
      fz.zone,
      count(*)::integer as fan_count
    from fan_zones fz
    group by fz.zone
  ),
  avg_density as (
    select coalesce(avg(fan_count), 0) as avg_count from zone_counts
  )
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'zone', zc.zone,
      'partnerName', (select p.name from partners p where p.zone = zc.zone limit 1),
      'fanCount', zc.fan_count,
      'isHotspot', zc.fan_count > ad.avg_count * 1.5
    )
  ), '[]'::jsonb)
  into v_result
  from zone_counts zc
  cross join avg_density ad;

  return jsonb_build_object(
    'zones', v_result,
    'threshold', 1.5,
    'timestamp', now()
  );
end;
$$ language plpgsql stable security definer;

-- Answer a quest stop
create or replace function answer_quest_stop(
  p_quest_id uuid,
  p_stop_order integer,
  p_answer integer
) returns jsonb as $$
declare
  v_quest quests;
  v_stop quest_stops;
  v_correct boolean;
  v_all_correct boolean;
  v_fan fans;
  v_old_tier text;
  v_new_tier text;
begin
  -- Get the quest (must be the calling fan's)
  select * into v_quest from quests
  where id = p_quest_id and fan_id = auth.uid();
  if v_quest is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  -- Check quest is still active
  if v_quest.status != 'active' then
    return jsonb_build_object('ok', false, 'error', 'expired');
  end if;
  if now() > v_quest.expires_at then
    update quests set status = 'expired' where id = v_quest.id;
    return jsonb_build_object('ok', false, 'error', 'expired');
  end if;

  -- Get the stop
  select * into v_stop from quest_stops
  where quest_id = p_quest_id and stop_order = p_stop_order;
  if v_stop is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  if v_stop.answered_at is not null then
    return jsonb_build_object('ok', false, 'error', 'already_answered');
  end if;

  -- Record the answer
  v_correct := (p_answer = v_stop.correct_option);
  update quest_stops
  set answered_at = now(), fan_answer = p_answer
  where id = v_stop.id;

  -- If wrong, quest fails (no partial credit)
  if not v_correct then
    update quests set status = 'expired' where id = v_quest.id;
    return jsonb_build_object('ok', true, 'data', jsonb_build_object(
      'correct', false,
      'questCompleted', false,
      'points', 0
    ));
  end if;

  -- Check if all 3 stops are now correctly answered
  select not exists(
    select 1 from quest_stops
    where quest_id = p_quest_id
      and (answered_at is null or fan_answer != correct_option)
  ) into v_all_correct;

  if v_all_correct then
    -- Complete the quest, award points
    update quests set status = 'completed' where id = v_quest.id;

    select * into v_fan from fans where id = auth.uid();
    v_old_tier := tier_of(v_fan.points);
    update fans set points = points + v_quest.points where id = v_fan.id;
    v_new_tier := tier_of(v_fan.points + v_quest.points);

    -- Log AI event
    insert into ai_events (event_type, payload)
    values ('quest_completed', jsonb_build_object('fan_id', auth.uid(), 'quest_id', v_quest.id, 'points', v_quest.points));

    return jsonb_build_object('ok', true, 'data', jsonb_build_object(
      'correct', true,
      'questCompleted', true,
      'points', v_fan.points + v_quest.points,
      'tierChanged', v_old_tier != v_new_tier,
      'newTier', v_new_tier
    ));
  end if;

  return jsonb_build_object('ok', true, 'data', jsonb_build_object(
    'correct', true,
    'questCompleted', false,
    'points', 0
  ));
end;
$$ language plpgsql volatile security definer;

-- Column-level security: hide correct_option from clients on quest_stops
revoke select on quest_stops from authenticated;
grant select (id, quest_id, stop_order, zone, question, options, answered_at, fan_answer) on quest_stops to authenticated;

-- Enable Realtime on quests (for quest notifications)
alter publication supabase_realtime add table quests;
