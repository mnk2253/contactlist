-- Run this in the Supabase SQL Editor for the members table.
-- These statements are safe to run repeatedly.

alter table public.members add column if not exists blood_group text;
alter table public.members add column if not exists date_of_birth date;
alter table public.members add column if not exists is_approved boolean not null default true;

-- Refresh PostgREST's schema cache after changing table columns.
notify pgrst, 'reload schema';
