-- ============================================================
--  DAYLOG — FULL SUPABASE SCHEMA
--  Run this entire file in Supabase SQL Editor
--  Order matters — run top to bottom
-- ============================================================


-- ============================================================
--  EXTENSIONS
-- ============================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pg_cron";         -- for nightly summary job (optional)


-- ============================================================
--  1. USER PREFERENCES
--     (auth.users is managed by Supabase — don't recreate it)
-- ============================================================

create table public.user_preferences (
  user_id             uuid primary key references auth.users(id) on delete cascade,
  display_name        text,
  avatar_url          text,
  timezone            text not null default 'Asia/Kolkata',
  day_start_hour      int  not null default 4,       -- timeline starts at 4am
  evening_prompt_time time not null default '21:00', -- 9pm reconstruction reminder
  theme               text not null default 'system' check (theme in ('light','dark','system')),
  week_start          text not null default 'mon'    check (week_start in ('mon','sun')),
  default_view        text not null default 'today'  check (default_view in ('today','week','calendar')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

create policy "users manage own preferences"
  on public.user_preferences for all
  using (auth.uid() = user_id);

-- Auto-create preferences row when a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.user_preferences (user_id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ============================================================
--  2. TAGS
--     Cross-cutting labels used on activities, tasks, goals
-- ============================================================

create table public.tags (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  color      text not null default '#888780',
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

alter table public.tags enable row level security;

create policy "users manage own tags"
  on public.tags for all
  using (auth.uid() = user_id);

create index on public.tags (user_id);


-- ============================================================
--  3. ACTIVITY CATEGORIES
--     System defaults + user-defined custom categories
-- ============================================================

create table public.activity_categories (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade, -- null = system category
  name        text not null,
  color       text not null,
  icon        text not null default 'circle',
  is_system   bool not null default false,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);

alter table public.activity_categories enable row level security;

create policy "anyone reads system categories"
  on public.activity_categories for select
  using (is_system = true);

create policy "users manage own categories"
  on public.activity_categories for all
  using (auth.uid() = user_id);

-- Seed system categories
insert into public.activity_categories (name, color, icon, is_system, sort_order) values
  ('Sleep',            '#534AB7', 'moon',         true, 1),
  ('Morning routine',  '#378ADD', 'sunrise',      true, 2),
  ('Workout',          '#D85A30', 'dumbbell',     true, 3),
  ('Breakfast',        '#BA7517', 'coffee',       true, 4),
  ('Work / Study',     '#3C3489', 'briefcase',    true, 5),
  ('Lunch',            '#639922', 'utensils',     true, 6),
  ('Break',            '#888780', 'pause-circle', true, 7),
  ('Dinner',           '#D4537E', 'utensils',     true, 8),
  ('Evening',          '#1D9E75', 'sunset',       true, 9),
  ('Personal',         '#0F6E56', 'user',         true, 10),
  ('Commute',          '#185FA5', 'car',          true, 11),
  ('Custom',           '#5F5E5A', 'tag',          true, 12);

create index on public.activity_categories (user_id);


-- ============================================================
--  4. ACTIVITIES  (the core timeline table)
-- ============================================================

create table public.activities (
  id                uuid        primary key default uuid_generate_v4(),
  user_id           uuid        not null references auth.users(id) on delete cascade,
  category_id       uuid        references public.activity_categories(id) on delete set null,
  focus_session_id  uuid,       -- FK added after focus_sessions table is created
  label             text        not null,
  start_time        timestamptz not null,
  end_time          timestamptz,
  date              date        not null,   -- local date (derived from start_time + timezone)
  is_anchor         bool        not null default false,  -- tapped in real-time
  is_reconstructed  bool        not null default false,  -- filled in during evening review
  mood              int         check (mood between 1 and 5),
  energy            int         check (energy between 1 and 5),
  notes             text,
  color_override    text,        -- optional per-entry color (overrides category color)
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

alter table public.activities enable row level security;

create policy "users manage own activities"
  on public.activities for all
  using (auth.uid() = user_id);

create index on public.activities (user_id, date);
create index on public.activities (user_id, start_time);
create index on public.activities (category_id);

-- Junction: activities ↔ tags
create table public.activity_tags (
  activity_id uuid not null references public.activities(id) on delete cascade,
  tag_id      uuid not null references public.tags(id) on delete cascade,
  primary key (activity_id, tag_id)
);

alter table public.activity_tags enable row level security;

create policy "users manage own activity tags"
  on public.activity_tags for all
  using (
    exists (
      select 1 from public.activities a
      where a.id = activity_id and a.user_id = auth.uid()
    )
  );


-- ============================================================
--  5. GOALS  (also doubles as bucket list via `type` column)
-- ============================================================

create table public.goals (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  parent_goal_id uuid references public.goals(id) on delete cascade,  -- sub-goals
  title          text not null,
  description    text,
  type           text not null default 'goal' check (type in ('goal','bucketlist')),
  status         text not null default 'active' check (status in ('active','done','dropped')),
  priority       int  not null default 3 check (priority between 1 and 4),
  -- 1=urgent, 2=high, 3=medium, 4=low
  target_date    date,
  completed_at   timestamptz,
  color          text not null default '#534AB7',
  sort_order     int  not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

alter table public.goals enable row level security;

create policy "users manage own goals"
  on public.goals for all
  using (auth.uid() = user_id);

create index on public.goals (user_id, type);
create index on public.goals (user_id, status);
create index on public.goals (parent_goal_id);


-- ============================================================
--  6. MILESTONES  (checkpoints within a goal)
-- ============================================================

create table public.milestones (
  id          uuid primary key default uuid_generate_v4(),
  goal_id     uuid not null references public.goals(id) on delete cascade,
  title       text not null,
  due_date    date,
  is_done     bool not null default false,
  done_at     timestamptz,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);

alter table public.milestones enable row level security;

create policy "users manage own milestones"
  on public.milestones for all
  using (
    exists (
      select 1 from public.goals g
      where g.id = goal_id and g.user_id = auth.uid()
    )
  );

create index on public.milestones (goal_id);


-- ============================================================
--  7. TASKS  (checklist items, to-dos, scheduled work)
-- ============================================================

create table public.tasks (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  goal_id          uuid references public.goals(id) on delete set null,
  parent_task_id   uuid references public.tasks(id) on delete cascade,  -- subtasks
  title            text not null,
  status           text not null default 'todo' check (status in ('todo','doing','done','dropped')),
  priority         int  not null default 3 check (priority between 1 and 4),
  due_date         date,
  scheduled_date   date,      -- the day user plans to work on it
  scheduled_time   time,      -- optional time slot (shows as ghost block on timeline)
  estimated_mins   int,       -- user's estimate
  actual_mins      int,       -- filled after completion
  is_recurring     bool not null default false,
  recurrence_rule  text,      -- iCal RRULE string e.g. "FREQ=DAILY;BYDAY=MO,WE,FR"
  completed_at     timestamptz,
  notes            text,
  sort_order       int  not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

alter table public.tasks enable row level security;

create policy "users manage own tasks"
  on public.tasks for all
  using (auth.uid() = user_id);

create index on public.tasks (user_id, scheduled_date);
create index on public.tasks (user_id, due_date);
create index on public.tasks (user_id, status);
create index on public.tasks (goal_id);
create index on public.tasks (parent_task_id);

-- Junction: tasks ↔ tags
create table public.task_tags (
  task_id uuid not null references public.tasks(id) on delete cascade,
  tag_id  uuid not null references public.tags(id) on delete cascade,
  primary key (task_id, tag_id)
);

alter table public.task_tags enable row level security;

create policy "users manage own task tags"
  on public.task_tags for all
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = auth.uid()
    )
  );


-- ============================================================
--  8. HABITS
-- ============================================================

create table public.habits (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  goal_id         uuid references public.goals(id) on delete set null,
  title           text not null,
  description     text,
  frequency       text not null default 'daily' check (frequency in ('daily','weekly','custom')),
  frequency_days  int[] default '{0,1,2,3,4,5,6}',
  -- 0=Sun,1=Mon,...,6=Sat. daily = all 7 days
  target_count    int  not null default 1,   -- e.g. "drink water 8 times"
  color           text not null default '#1D9E75',
  icon            text not null default 'check',
  reminder_time   time,
  current_streak  int  not null default 0,
  longest_streak  int  not null default 0,
  total_logged    int  not null default 0,
  is_archived     bool not null default false,
  started_on      date not null default current_date,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.habits enable row level security;

alter table public.habits add column sort_order int not null default 0;

create policy "users manage own habits"
  on public.habits for all
  using (auth.uid() = user_id);

create index on public.habits (user_id);
create index on public.habits (user_id, is_archived);


-- ============================================================
--  9. HABIT LOGS  (one row per completion per day)
-- ============================================================

create table public.habit_logs (
  id          uuid primary key default uuid_generate_v4(),
  habit_id    uuid not null references public.habits(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  date        date not null,
  count       int  not null default 1,  -- for countable habits
  note        text,
  logged_at   timestamptz not null default now(),
  unique (habit_id, date)               -- one log per habit per day
);

alter table public.habit_logs enable row level security;

create policy "users manage own habit logs"
  on public.habit_logs for all
  using (auth.uid() = user_id);

create index on public.habit_logs (habit_id, date);
create index on public.habit_logs (user_id, date);


-- ============================================================
--  10. FOCUS SESSIONS  (Pomodoro / deep work tracking)
-- ============================================================

create table public.focus_sessions (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  task_id        uuid references public.tasks(id) on delete set null,
  label          text,
  start_time     timestamptz not null,
  end_time       timestamptz,
  duration_mins  int  not null default 0,
  break_mins     int  not null default 0,
  interruptions  int  not null default 0,
  rating         int  check (rating between 1 and 5),
  notes          text,
  date           date not null,
  created_at     timestamptz not null default now()
);

alter table public.focus_sessions enable row level security;

create policy "users manage own focus sessions"
  on public.focus_sessions for all
  using (auth.uid() = user_id);

create index on public.focus_sessions (user_id, date);
create index on public.focus_sessions (task_id);

-- Now we can add the FK from activities → focus_sessions
alter table public.activities
  add constraint fk_activities_focus_session
  foreign key (focus_session_id)
  references public.focus_sessions(id)
  on delete set null;


-- ============================================================
--  11. JOURNAL ENTRIES  (one per day per user)
-- ============================================================

create table public.journal_entries (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  date        date not null,
  content     text not null default '',
  mood        int  check (mood between 1 and 5),
  energy      int  check (energy between 1 and 5),
  gratitude   text[],   -- ["I'm grateful for...", ...]
  wins        text[],   -- ["Finished feature X", ...]
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, date)
);

alter table public.journal_entries enable row level security;

create policy "users manage own journal"
  on public.journal_entries for all
  using (auth.uid() = user_id);

create index on public.journal_entries (user_id, date);


-- ============================================================
--  12. REMINDERS  (polymorphic — works for tasks/habits/goals)
-- ============================================================

create table public.reminders (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  entity_type text not null check (entity_type in ('task','habit','goal','custom')),
  entity_id   uuid,          -- null for custom reminders
  title       text not null,
  remind_at   timestamptz not null,
  is_sent     bool not null default false,
  channel     text not null default 'push' check (channel in ('push','email','both')),
  created_at  timestamptz not null default now()
);

alter table public.reminders enable row level security;

create policy "users manage own reminders"
  on public.reminders for all
  using (auth.uid() = user_id);

create index on public.reminders (user_id, remind_at);
create index on public.reminders (is_sent, remind_at);   -- for the notification worker


-- ============================================================
--  13. CALENDAR EVENTS
--      Covers manual events + future Google/Apple sync
-- ============================================================

create table public.calendar_events (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  task_id          uuid references public.tasks(id) on delete set null,
  goal_id          uuid references public.goals(id) on delete set null,
  title            text not null,
  description      text,
  start_time       timestamptz not null,
  end_time         timestamptz not null,
  is_all_day       bool not null default false,
  recurrence_rule  text,        -- RRULE string
  color            text not null default '#378ADD',
  source           text not null default 'manual'
                   check (source in ('manual','google','apple')),
  external_id      text,        -- Google/Apple event ID for sync dedup
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

alter table public.calendar_events enable row level security;

create policy "users manage own calendar events"
  on public.calendar_events for all
  using (auth.uid() = user_id);

create index on public.calendar_events (user_id, start_time);
create index on public.calendar_events (user_id, end_time);
create unique index on public.calendar_events (user_id, external_id)
  where external_id is not null;


-- ============================================================
--  14. DAILY SUMMARY  (materialized cache — one row per user per day)
--      Never compute analytics from scratch at render time.
--      This table is populated/updated by triggers below.
-- ============================================================

create table public.daily_summary (
  user_id      uuid not null references auth.users(id) on delete cascade,
  date         date not null,
  wake_time    timestamptz,    -- earliest activity with category 'Morning routine' or 'Wake'
  sleep_time   timestamptz,    -- latest activity with category 'Sleep'
  mood_avg     numeric(3,2),
  energy_avg   numeric(3,2),
  focus_mins   int  not null default 0,
  tasks_done   int  not null default 0,
  habits_done  int  not null default 0,
  habits_total int  not null default 0,
  active_mins  int  not null default 0,  -- total logged activity duration
  score        numeric(5,2),  -- computed day score (0–100)
  updated_at   timestamptz not null default now(),
  primary key (user_id, date)
);

alter table public.daily_summary enable row level security;

create policy "users read own daily summary"
  on public.daily_summary for all
  using (auth.uid() = user_id);

create index on public.daily_summary (user_id, date desc);


-- ============================================================
--  15. FUNCTION: refresh_daily_summary
--      Recomputes one row in daily_summary for a given user+date.
--      Called by triggers on activities, habit_logs, tasks.
-- ============================================================

create or replace function public.refresh_daily_summary(p_user_id uuid, p_date date)
returns void language plpgsql security definer as $$
declare
  v_wake_time    timestamptz;
  v_sleep_time   timestamptz;
  v_mood_avg     numeric(3,2);
  v_energy_avg   numeric(3,2);
  v_focus_mins   int;
  v_tasks_done   int;
  v_habits_done  int;
  v_habits_total int;
  v_active_mins  int;
  v_score        numeric(5,2);
begin
  -- Wake time: earliest activity on this date (non-sleep category)
  select min(a.start_time)
    into v_wake_time
    from public.activities a
    join public.activity_categories c on c.id = a.category_id
   where a.user_id = p_user_id
     and a.date = p_date
     and lower(c.name) not in ('sleep');

  -- Sleep time: start_time of the Sleep category activity
  select min(a.start_time)
    into v_sleep_time
    from public.activities a
    join public.activity_categories c on c.id = a.category_id
   where a.user_id = p_user_id
     and a.date = p_date
     and lower(c.name) = 'sleep';

  -- Mood + energy averages
  select
    round(avg(mood)::numeric, 2),
    round(avg(energy)::numeric, 2)
  into v_mood_avg, v_energy_avg
  from public.activities
  where user_id = p_user_id and date = p_date
    and (mood is not null or energy is not null);

  -- Focus minutes from focus_sessions
  select coalesce(sum(duration_mins), 0)
    into v_focus_mins
    from public.focus_sessions
   where user_id = p_user_id and date = p_date;

  -- Tasks completed today
  select count(*)
    into v_tasks_done
    from public.tasks
   where user_id = p_user_id
     and date(completed_at at time zone 'UTC') = p_date
     and status = 'done';

  -- Habits done vs total due today
  select
    count(*) filter (where hl.id is not null),
    count(*)
  into v_habits_done, v_habits_total
  from public.habits h
  left join public.habit_logs hl
    on hl.habit_id = h.id and hl.date = p_date
  where h.user_id = p_user_id
    and h.is_archived = false
    and (
      h.frequency = 'daily'
      or (h.frequency = 'weekly' and extract(dow from p_date)::int = any(h.frequency_days))
      or (h.frequency = 'custom' and extract(dow from p_date)::int = any(h.frequency_days))
    );

  -- Total active minutes (sum of all logged durations)
  select coalesce(sum(
    extract(epoch from (coalesce(end_time, now()) - start_time)) / 60
  )::int, 0)
    into v_active_mins
    from public.activities
   where user_id = p_user_id and date = p_date and end_time is not null;

  -- Day score: weighted formula (adjust weights to your liking)
  -- habits 40pts + tasks 30pts + focus 20pts + mood 10pts
  v_score := (
    case when v_habits_total > 0
      then (v_habits_done::numeric / v_habits_total) * 40 else 0 end
    + least(v_tasks_done, 10) * 3.0
    + least(v_focus_mins::numeric / 120.0, 1.0) * 20
    + coalesce(v_mood_avg, 3) / 5.0 * 10
  );

  -- Upsert the row
  insert into public.daily_summary
    (user_id, date, wake_time, sleep_time, mood_avg, energy_avg,
     focus_mins, tasks_done, habits_done, habits_total, active_mins, score, updated_at)
  values
    (p_user_id, p_date, v_wake_time, v_sleep_time, v_mood_avg, v_energy_avg,
     v_focus_mins, v_tasks_done, v_habits_done, v_habits_total, v_active_mins,
     round(v_score, 2), now())
  on conflict (user_id, date)
  do update set
    wake_time    = excluded.wake_time,
    sleep_time   = excluded.sleep_time,
    mood_avg     = excluded.mood_avg,
    energy_avg   = excluded.energy_avg,
    focus_mins   = excluded.focus_mins,
    tasks_done   = excluded.tasks_done,
    habits_done  = excluded.habits_done,
    habits_total = excluded.habits_total,
    active_mins  = excluded.active_mins,
    score        = excluded.score,
    updated_at   = now();
end;
$$;


-- ============================================================
--  16. TRIGGERS — auto-refresh daily_summary on data changes
-- ============================================================

-- Trigger function (reusable by multiple tables)
create or replace function public.trigger_refresh_daily_summary()
returns trigger language plpgsql security definer as $$
begin
  if TG_OP = 'DELETE' then
    perform public.refresh_daily_summary(OLD.user_id, OLD.date);
  else
    perform public.refresh_daily_summary(NEW.user_id, NEW.date);
    -- If date changed (e.g. user edited an activity), refresh old date too
    if TG_OP = 'UPDATE' and OLD.date <> NEW.date then
      perform public.refresh_daily_summary(OLD.user_id, OLD.date);
    end if;
  end if;
  return coalesce(NEW, OLD);
end;
$$;

-- Activities trigger
create trigger trg_activities_summary
  after insert or update or delete on public.activities
  for each row execute procedure public.trigger_refresh_daily_summary();

-- Habit logs trigger
create trigger trg_habit_logs_summary
  after insert or update or delete on public.habit_logs
  for each row execute procedure public.trigger_refresh_daily_summary();

-- Focus sessions trigger
create trigger trg_focus_sessions_summary
  after insert or update or delete on public.focus_sessions
  for each row execute procedure public.trigger_refresh_daily_summary();

-- Tasks trigger (only fires when status changes to/from 'done')
create or replace function public.trigger_tasks_summary()
returns trigger language plpgsql security definer as $$
begin
  if TG_OP = 'DELETE' and OLD.completed_at is not null then
    perform public.refresh_daily_summary(OLD.user_id, date(OLD.completed_at));
  elsif NEW.status = 'done' and NEW.completed_at is not null then
    perform public.refresh_daily_summary(NEW.user_id, date(NEW.completed_at));
  elsif TG_OP = 'UPDATE' and OLD.status = 'done' and NEW.status <> 'done' then
    perform public.refresh_daily_summary(NEW.user_id, date(OLD.completed_at));
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create trigger trg_tasks_summary
  after insert or update or delete on public.tasks
  for each row execute procedure public.trigger_tasks_summary();


-- ============================================================
--  17. FUNCTION: update_habit_streaks
--      Recalculates current_streak + longest_streak on habit_logs change
-- ============================================================

create or replace function public.update_habit_streaks(p_habit_id uuid)
returns void language plpgsql security definer as $$
declare
  v_current  int := 0;
  v_longest  int := 0;
  v_streak   int := 0;
  v_prev     date;
  v_cur      date;
  rec        record;
begin
  -- Walk habit_logs newest → oldest
  for rec in
    select date from public.habit_logs
    where habit_id = p_habit_id
    order by date desc
  loop
    v_cur := rec.date;
    if v_prev is null then
      v_streak := 1;
    elsif v_prev - v_cur = 1 then
      v_streak := v_streak + 1;
    else
      -- gap found — longest streak candidate before breaking
      if v_streak > v_longest then v_longest := v_streak; end if;
      v_streak := 1;
    end if;
    v_prev := v_cur;
  end loop;

  -- Check final streak
  if v_streak > v_longest then v_longest := v_streak; end if;

  -- current_streak = streak from today/yesterday backwards
  select count(*) into v_current
  from (
    select date,
           date - lag(date) over (order by date desc) as diff
    from public.habit_logs
    where habit_id = p_habit_id
    order by date desc
  ) s
  where diff is null or diff = 1;

  update public.habits
  set current_streak = v_current,
      longest_streak = v_longest,
      total_logged   = (select count(*) from public.habit_logs where habit_id = p_habit_id),
      updated_at     = now()
  where id = p_habit_id;
end;
$$;

create or replace function public.trigger_habit_streaks()
returns trigger language plpgsql security definer as $$
begin
  if TG_OP = 'DELETE' then
    perform public.update_habit_streaks(OLD.habit_id);
  else
    perform public.update_habit_streaks(NEW.habit_id);
  end if;
  return coalesce(NEW, OLD);
end;
$$;

create trigger trg_habit_log_streaks
  after insert or update or delete on public.habit_logs
  for each row execute procedure public.trigger_habit_streaks();


-- ============================================================
--  18. updated_at TRIGGERS  (auto-stamp on row change)
-- ============================================================

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  NEW.updated_at = now();
  return NEW;
end;
$$;

create trigger set_updated_at_user_preferences
  before update on public.user_preferences
  for each row execute procedure public.set_updated_at();

create trigger set_updated_at_goals
  before update on public.goals
  for each row execute procedure public.set_updated_at();

create trigger set_updated_at_tasks
  before update on public.tasks
  for each row execute procedure public.set_updated_at();

create trigger set_updated_at_habits
  before update on public.habits
  for each row execute procedure public.set_updated_at();

create trigger set_updated_at_activities
  before update on public.activities
  for each row execute procedure public.set_updated_at();

create trigger set_updated_at_journal
  before update on public.journal_entries
  for each row execute procedure public.set_updated_at();

create trigger set_updated_at_calendar
  before update on public.calendar_events
  for each row execute procedure public.set_updated_at();


-- ============================================================
--  19. HELPER VIEWS  (query shortcuts for the frontend)
-- ============================================================

-- Today's activities with category info
create or replace view public.v_today_activities as
select
  a.*,
  c.name  as category_name,
  c.color as category_color,
  c.icon  as category_icon
from public.activities a
left join public.activity_categories c on c.id = a.category_id
where a.date = current_date
  and a.user_id = auth.uid()
order by a.start_time;

-- Habits with today's log status
create or replace view public.v_today_habits as
select
  h.*,
  hl.count      as today_count,
  hl.logged_at  as today_logged_at,
  (hl.id is not null) as is_done_today
from public.habits h
left join public.habit_logs hl
  on hl.habit_id = h.id and hl.date = current_date
where h.user_id = auth.uid()
  and h.is_archived = false
  and (
    h.frequency = 'daily'
    or extract(dow from current_date)::int = any(h.frequency_days)
  )
order by h.sort_order, h.created_at;

-- Tasks due or scheduled for today
create or replace view public.v_today_tasks as
select
  t.*,
  g.title as goal_title,
  g.color as goal_color
from public.tasks t
left join public.goals g on g.id = t.goal_id
where t.user_id = auth.uid()
  and t.status not in ('done','dropped')
  and (t.scheduled_date = current_date or t.due_date = current_date)
order by t.priority, t.sort_order;

-- Last 30 days summary for analytics
create or replace view public.v_last_30_days as
select *
from public.daily_summary
where user_id = auth.uid()
  and date >= current_date - interval '29 days'
order by date desc;


-- ============================================================
--  DONE.
--  Tables created: 14
--  Triggers:       9
--  Functions:      5
--  Views:          4
--  Indexes:        18
-- ============================================================