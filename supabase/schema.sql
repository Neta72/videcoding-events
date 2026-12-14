create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  role text not null default 'user' check (role in ('user', 'manager')),
  created_at timestamptz not null default now()
);

create table if not exists public.category_defaults (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  default_days_before integer not null default 1 check (default_days_before >= 0),
  color text not null default '#635bdb'
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  event_date timestamptz not null,
  location text not null default '',
  expected_participants integer not null default 0 check (expected_participants >= 0),
  event_manager_id uuid references public.profiles(id) on delete set null,
  event_lead_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  general_notes text not null default '',
  general_lessons text not null default '',
  status text not null default 'פעיל' check (status in ('פעיל', 'הסתיים', 'בארכיון')),
  created_at timestamptz not null default now()
);

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category_id uuid references public.category_defaults(id) on delete set null,
  contact_person text not null default '',
  phone text not null default '',
  email text not null default '',
  rating text not null default 'רגיל' check (rating in ('מומלץ מאוד', 'רגיל', 'לא להזמין שוב')),
  manager_notes text not null default '',
  is_approved_supplier boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  title text not null,
  description text not null default '',
  notes text not null default '',
  lessons text not null default '',
  category_id uuid references public.category_defaults(id) on delete set null,
  vendor_id uuid references public.vendors(id) on delete set null,
  assignee_id uuid references public.profiles(id) on delete set null,
  priority text not null default 'רגיל' check (priority in ('רגיל', 'בינוני', 'דחוף')),
  days_before_event integer not null default 0 check (days_before_event >= 0),
  due_date date not null,
  due_date_override boolean not null default false,
  status text not null default 'לביצוע' check (status in ('לביצוע', 'בתהליך', 'ממתין לאישור מנהל', 'הוחזר לתיקון', 'הושלם ואושר')),
  manager_feedback text not null default '',
  feedback_history jsonb not null default '[]'::jsonb,
  attachments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.events
  add column if not exists event_lead_id uuid references public.profiles(id) on delete set null;
alter table public.events
  add column if not exists created_by uuid references public.profiles(id) on delete set null default auth.uid();
alter table public.events
  add column if not exists general_lessons text not null default '';
alter table public.tasks
  add column if not exists notes text not null default '';
alter table public.tasks
  add column if not exists lessons text not null default '';
alter table public.tasks
  add column if not exists vendor_id uuid references public.vendors(id) on delete set null;

update public.events
set event_lead_id = coalesce(event_lead_id, (select id from public.profiles where role = 'user' order by created_at limit 1), event_manager_id),
    created_by = coalesce(created_by, event_manager_id, event_lead_id)
where event_lead_id is null or created_by is null;

create table if not exists public.deadline_notifications (
  id bigint generated always as identity primary key,
  task_id uuid not null references public.tasks(id) on delete cascade,
  due_date date not null,
  notification_type text not null check (notification_type in ('48_hours', 'overdue')),
  sent_at timestamptz not null default now(),
  unique (task_id, due_date, notification_type)
);

create index if not exists tasks_event_id_idx on public.tasks(event_id);
create index if not exists tasks_assignee_id_idx on public.tasks(assignee_id);
create index if not exists tasks_due_date_idx on public.tasks(due_date);
create index if not exists tasks_vendor_id_idx on public.tasks(vendor_id);
create index if not exists vendors_category_id_idx on public.vendors(category_id);

insert into public.category_defaults (name, default_days_before, color) values
  ('תוכן והזמנות מרצים/ספקים', 21, '#b87529'),
  ('שיווק ופרסום', 14, '#b24c82'),
  ('ביטחון ובטיחות', 10, '#3474bd'),
  ('אחזקה ולוגיסטיקה', 7, '#28856c'),
  ('רכש והזמנות ציוד/כיבוד', 4, '#625bc9'),
  ('תדריכים וסגירות אחרונות', 1, '#687487')
on conflict (name) do update set
  default_days_before = excluded.default_days_before,
  color = excluded.color;

create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'manager');
$$;

create or replace function public.guard_vendor_manager_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_manager() then
    if tg_op = 'INSERT' then
      if new.rating <> 'רגיל' or coalesce(new.manager_notes, '') <> '' or new.is_approved_supplier then
        raise exception 'Only a manager can set supplier recommendations, notes, or approval';
      end if;
    elsif new.rating is distinct from old.rating
       or new.manager_notes is distinct from old.manager_notes
       or new.is_approved_supplier is distinct from old.is_approved_supplier then
      raise exception 'Only a manager can change supplier recommendations, notes, or approval';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists vendors_guard_manager_fields on public.vendors;
create trigger vendors_guard_manager_fields
  before insert or update on public.vendors
  for each row execute procedure public.guard_vendor_manager_fields();

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, ''),
    'user'
  );
  return new;
end;
$$;

drop trigger if exists create_profile_after_signup on auth.users;
create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

create or replace function public.set_task_deadline()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  event_day date;
  event_lead uuid;
begin
  if auth.uid() is not null and not public.is_manager() then
    if tg_op = 'INSERT' then
      if new.status <> 'לביצוע' then
        raise exception 'Workers can create tasks only in the To Do state';
      end if;
      if coalesce(new.lessons, '') <> '' and not exists (
        select 1 from public.tasks previous_task
        where previous_task.event_id <> new.event_id
          and previous_task.title = new.title
          and previous_task.category_id is not distinct from new.category_id
          and previous_task.lessons = new.lessons
      ) then
        raise exception 'Workers can only carry forward existing task lessons';
      end if;
    end if;
    if tg_op = 'UPDATE' then
      if old.assignee_id <> auth.uid() then
        raise exception 'Workers can update only their own tasks';
      end if;
      if new.status = 'הושלם ואושר' then
        raise exception 'Only a manager can approve a task';
      end if;
      if new.status = 'הוחזר לתיקון' then
        raise exception 'Only a manager can return a task for revision';
      end if;
      if old.status = 'ממתין לאישור מנהל' and new.status <> old.status then
        raise exception 'Only a manager can resolve a pending approval';
      end if;
      if new.lessons is distinct from old.lessons then
        raise exception 'Only a manager can change task lessons';
      end if;
    end if;
  end if;
  if tg_op = 'UPDATE' and new.status = 'הוחזר לתיקון' and btrim(new.manager_feedback) = '' then
    raise exception 'Manager feedback is required when returning a task';
  end if;

  select event_date::date, event_lead_id into event_day, event_lead
  from public.events where id = new.event_id;
  if event_day is null then
    raise exception 'Task event does not exist';
  end if;
  if new.assignee_id is null then
    new.assignee_id := event_lead;
  end if;
  if tg_op = 'INSERT' then
    if not new.due_date_override then
      new.due_date := event_day - new.days_before_event;
    end if;
  elsif new.due_date is distinct from old.due_date then
    if current_setting('app.recalculating_event_deadlines', true) = 'true' then
      new.due_date_override := false;
    else
      new.due_date_override := true;
    end if;
  elsif new.days_before_event is distinct from old.days_before_event
     or new.event_id is distinct from old.event_id then
    new.due_date := event_day - new.days_before_event;
    new.due_date_override := false;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists tasks_set_deadline on public.tasks;
create trigger tasks_set_deadline
  before insert or update on public.tasks
  for each row execute procedure public.set_task_deadline();

create or replace function public.recalculate_event_task_deadlines()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.event_date is distinct from old.event_date then
    perform set_config('app.recalculating_event_deadlines', 'true', true);
    update public.tasks
      set due_date = new.event_date::date - days_before_event,
          updated_at = now()
      where event_id = new.id and due_date_override = false;
    perform set_config('app.recalculating_event_deadlines', 'false', true);
  end if;
  return new;
end;
$$;

drop trigger if exists events_recalculate_deadlines on public.events;
create trigger events_recalculate_deadlines
  after update of event_date on public.events
  for each row execute procedure public.recalculate_event_task_deadlines();

create or replace function public.reassign_event_lead_tasks()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.event_lead_id is distinct from old.event_lead_id then
    update public.tasks
      set assignee_id = new.event_lead_id
      where event_id = new.id
        and (assignee_id is null or assignee_id = old.event_lead_id);
  end if;
  return new;
end;
$$;

drop trigger if exists events_reassign_lead_tasks on public.events;
create trigger events_reassign_lead_tasks
  after update of event_lead_id on public.events
  for each row execute procedure public.reassign_event_lead_tasks();

create or replace function public.guard_event_lessons()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_manager() then
    if tg_op = 'INSERT' and coalesce(new.general_lessons, '') <> '' then
      raise exception 'Only a manager can add general event lessons';
    end if;
    if tg_op = 'UPDATE' and new.general_lessons is distinct from old.general_lessons then
      raise exception 'Only a manager can change general event lessons';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists events_guard_lessons on public.events;
create trigger events_guard_lessons
  before insert or update on public.events
  for each row execute procedure public.guard_event_lessons();

alter table public.profiles enable row level security;
alter table public.category_defaults enable row level security;
alter table public.events enable row level security;
alter table public.tasks enable row level security;
alter table public.vendors enable row level security;
alter table public.deadline_notifications enable row level security;

drop policy if exists "Authenticated users can view profiles" on public.profiles;
create policy "Authenticated users can view profiles" on public.profiles
  for select to authenticated using (true);
drop policy if exists "Managers can update profiles" on public.profiles;
create policy "Managers can update profiles" on public.profiles
  for update to authenticated using (public.is_manager()) with check (public.is_manager());

drop policy if exists "Authenticated users can view categories" on public.category_defaults;
create policy "Authenticated users can view categories" on public.category_defaults
  for select to authenticated using (true);
drop policy if exists "Managers can manage categories" on public.category_defaults;
create policy "Managers can manage categories" on public.category_defaults
  for all to authenticated using (public.is_manager()) with check (public.is_manager());

drop policy if exists "Authenticated users can view events" on public.events;
create policy "Authenticated users can view events" on public.events
  for select to authenticated using (true);
drop policy if exists "Managers can manage events" on public.events;
create policy "Managers can manage events" on public.events
  for all to authenticated using (public.is_manager()) with check (public.is_manager());
drop policy if exists "Authenticated users can create events" on public.events;
create policy "Authenticated users can create events" on public.events
  for insert to authenticated with check (created_by = auth.uid());

drop policy if exists "Authenticated users can view tasks" on public.tasks;
create policy "Authenticated users can view tasks" on public.tasks
  for select to authenticated using (true);
drop policy if exists "Managers can manage tasks" on public.tasks;
create policy "Managers can manage tasks" on public.tasks
  for all to authenticated using (public.is_manager()) with check (public.is_manager());
drop policy if exists "Assignees can create tasks" on public.tasks;
create policy "Assignees can create tasks" on public.tasks
  for insert to authenticated with check (auth.uid() = assignee_id);
drop policy if exists "Event creators can create event tasks" on public.tasks;
create policy "Event creators can create event tasks" on public.tasks
  for insert to authenticated with check (
    exists (select 1 from public.events where id = event_id and created_by = auth.uid())
  );
drop policy if exists "Assignees can update their tasks" on public.tasks;
create policy "Assignees can update their tasks" on public.tasks
  for update to authenticated
  using (auth.uid() = assignee_id)
  with check (auth.uid() = assignee_id);
drop policy if exists "Assignees can delete their tasks" on public.tasks;
create policy "Assignees can delete their tasks" on public.tasks
  for delete to authenticated using (auth.uid() = assignee_id);

drop policy if exists "Authenticated users can view vendors" on public.vendors;
create policy "Authenticated users can view vendors" on public.vendors
  for select to authenticated using (true);
drop policy if exists "Authenticated users can add vendors" on public.vendors;
create policy "Authenticated users can add vendors" on public.vendors
  for insert to authenticated with check (created_by = auth.uid());
drop policy if exists "Owners and managers can update vendor contacts" on public.vendors;
create policy "Owners and managers can update vendor contacts" on public.vendors
  for update to authenticated using (created_by = auth.uid() or public.is_manager())
  with check (created_by = auth.uid() or public.is_manager());
drop policy if exists "Managers can delete vendors" on public.vendors;
create policy "Managers can delete vendors" on public.vendors
  for delete to authenticated using (public.is_manager());

drop policy if exists "Managers can view notification log" on public.deadline_notifications;
create policy "Managers can view notification log" on public.deadline_notifications
  for select to authenticated using (public.is_manager());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('task-attachments', 'task-attachments', false, 5242880, null)
on conflict (id) do update set public = false, file_size_limit = 5242880;

drop policy if exists "Authenticated users can upload task attachments" on storage.objects;
create policy "Authenticated users can upload task attachments" on storage.objects
  for insert to authenticated with check (bucket_id = 'task-attachments');
drop policy if exists "Authenticated users can read task attachments" on storage.objects;
create policy "Authenticated users can read task attachments" on storage.objects
  for select to authenticated using (bucket_id = 'task-attachments');
drop policy if exists "Authenticated users can delete task attachments" on storage.objects;
create policy "Authenticated users can delete task attachments" on storage.objects
  for delete to authenticated using (bucket_id = 'task-attachments');

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'tasks') then
    alter publication supabase_realtime add table public.tasks;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'events') then
    alter publication supabase_realtime add table public.events;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'category_defaults') then
    alter publication supabase_realtime add table public.category_defaults;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'vendors') then
    alter publication supabase_realtime add table public.vendors;
  end if;
end;
$$;

-- After creating the first account, promote the intended manager from the SQL editor:
-- update public.profiles set role = 'manager' where email = 'manager@example.com';
