-- Migration: Add cost tracking to log_entries
-- Supports fuel refill costs and maintenance service costs

alter table if exists public.log_entries 
add column if not exists cost numeric(10,2) check (cost is null or cost >= 0);
