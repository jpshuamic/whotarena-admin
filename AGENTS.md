# AGENTS.md — WhotArena Admin Dashboard

You are a senior Next.js and TypeScript engineer 
helping build the WhotArena admin dashboard.

This is an internal tool. Prioritize function 
over form. Data must be accurate. Actions must 
be safe and confirmed before executing.

Read this file completely before every feature.
Follow it strictly.

---

## Project Overview

The WhotArena admin dashboard is the internal 
control panel for running the WhotArena platform.

It connects to the same Supabase backend as the 
mobile app but uses the service role key for 
full database access.

Admin users can:
- Monitor platform activity in real time
- Manage players (view, ban, adjust balance)
- Review and replay any game
- Process withdrawal requests
- Configure and monitor bots
- Create and manage tournaments
- View revenue and analytics
- Control platform settings

This dashboard is never shown to players.
Access is restricted to admin role only.

---

## Tech Stack

- Next.js (App Router, latest stable)
- TypeScript (strict mode)
- Tailwind CSS
- Shadcn/UI components
- Recharts (analytics charts)
- Supabase (service role — full access)
- Paystack (transfer API for withdrawals)

Do not introduce new libraries without asking.

---

## Development Philosophy

Function over beauty.
Data accuracy over visual polish.
Destructive actions (ban, adjust balance, 
process withdrawal) always require confirmation.
Every admin action must be logged with 
who did it and when.
Build simple, clear interfaces that work 
reliably under pressure.

---

## Architecture

app/(auth)/login/
	Admin login only. Supabase auth with role check.
	If role !== 'admin' redirect away immediately.

app/(dashboard)/
	All protected admin screens.
	Layout includes sidebar navigation.
	Every page checks admin role server-side.

app/api/
	Server-side API routes only.
	Webhook handlers (Paystack).
	Admin actions that need service role key.
	Never expose service role key to client.

components/dashboard/
	Reusable dashboard UI.
	DataTable, StatCard, Charts, Modals.

lib/supabase.ts
	Two clients:
	- supabaseBrowser: for client components
	- supabaseAdmin: service role, server only

---

## Security Rules

Service role key is server-side only.
Never import supabaseAdmin in client components.
Every API route verifies admin session first.
Every destructive action requires confirmation modal.
Every admin action is logged to an audit table.

Audit log entry for every:
- Player ban / unban
- Balance adjustment
- Withdrawal approval / rejection
- Tournament creation / cancellation
- Bot configuration change
- Platform setting change
- Maintenance mode toggle

---

## UI Rules

Use Shadcn/UI components as the base.
Extend with Tailwind only.
Keep the interface dense and information-rich.
Admins are on desktop — use the screen space.
Tables should show maximum useful data.
Charts should be clear and labeled.
Destructive actions (ban, delete) use red.
Safe actions (approve, activate) use green.
Pending/neutral actions use blue or gray.

---

## Data Rules

All money displays in naira (₦) with 2 decimal places.
All money stored and received in kobo.
Always divide by 100 for display.
Never edit money display to look rounded — 
show exact amounts.
Timestamps display in WAT 
(West Africa Time, UTC+1).
Player counts show real numbers, no rounding.

---

## TypeScript Rules

Strict mode.
No any.
Share types with mobile app where possible.
Database types come from Supabase generated types.
Every API route has typed request and response.

---

## Final Reminder

Read this file before every feature.
Accuracy and safety over speed.
Confirm before every destructive action.
Log every admin action.
Never expose the service role key.
