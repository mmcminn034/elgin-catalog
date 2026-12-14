-- Undo 002_soc_risks.sql (drops only the Risk Register objects; 001 objects are untouched)
drop table if exists public.soc_risk_history, public.soc_risk_actions, public.soc_risks cascade;
