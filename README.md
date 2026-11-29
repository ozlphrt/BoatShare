# MYBOYS · Shared Vessel Log & Maintenance Tracker

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20Postgres-3ecf8e?style=flat&logo=supabase)](https://supabase.com/)

A private, mobile-first web app designed for two co-owners of the vessel **MYBOYS**. Either owner can sign in via passwordless email magic links, see shared boat logs, record departures in seconds, track fuel and waste pump-out countdowns, and schedule recurring engine & calendar maintenance with itemized work logs and private receipt photos.

**Live Application URL:** [https://ozlphrt.github.io/MYBOYS/](https://ozlphrt.github.io/MYBOYS/)

---

## Key Features & Workflows

### 1. Pre-Departure Check-in (Quick Actions)
- **Check-in Rocker**: Mechanical rocker switch with glowing LED strip showing hours since the last check-in:
  - 🟢 **Green**: Under 12 hours
  - 🟡 **Yellow**: 12 to under 24 hours
  - 🔴 **Red**: 24+ hours or never checked in
- **Three-tap departure form**:
  - Departure Date (defaults to today in `Europe/Istanbul`)
  - Total Engine Hours (meter reading with decimal precision)
  - Fuel Left ($0 - 270\text{ L}$)
  - Sanitation Tank Status (`OK`, `Pump-out soon`, `Pump-out needed`) with live countdown preview calculated for the selected date.

### 2. Vessel Quick Updates
- **Refill**: Enter date, liters added, and total liters remaining after refill. Updates fuel tile and last refill date.
- **Pump-out**: Sets tank status to OK and restarts the 20-day countdown from the event date. Supports backdating for historical service setup.
- **Maintenance**: Log completed services (scheduled or one-off), engine hours, itemized checklist (e.g. *Changed engine oil*, *Replaced oil filter*), and optional private receipt photo (up to 8 MB).

### 3. Smart Tile Gauges & Status Colors
- **Sanitation Tank Tile**: Prominent countdown (`20 - calendar days since last pump-out`) with no dial:
  - 🟢 **Deep Green** (`#11875D`): 8+ days left
  - 🟡 **Yellow** (`#F4CF4F`): 4–7 days left
  - 🟠 **Orange** (`#FF9B54`): 1–3 days left (or explicit *Pump-out soon*)
  - 🔴 **Red** (`#F65C66`): Due today (or explicit *Pump-out needed*)
  - 🔻 **Deep Red** (`#C5324B`): Overdue
- **Engine Hours Tile**: Current meter reading with right-aligned vertical gauge tracking progress toward the nearest hour-based service target.
- **Fuel Left Tile**: Current liters left and last refill date with vertical gauge based on the $270\text{ L}$ tank capacity:
  - 🟢 `> 135 L` | 🟡 `> 67.5 to 135 L` | 🟠 `> 27 to 67.5 L` | 🔴 `> 13.5 to 27 L` | 🔻 `≤ 13.5 L`
- **Upcoming Maintenance**: Job name, engine or calendar target, countdown/remaining units, horizontal progress bar, and 1-tap **Log** completion button.

### 4. Co-Owner History & Privacy
- Chronological history with filtering by **Check-in**, **Refill**, **Pump-out**, or **Maintenance**.
- Identifies who logged each entry.
- Secure, private receipt photos viewed through time-limited signed URLs.

### 5. Installable PWA
- Configured with Web App Manifest, maskable and standalone icons, and mobile status bar theming for 1-tap **Add to Home Screen** on iOS and Android.

---

## Tech Stack

| Layer | Choice |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router Static Export) + TypeScript |
| **Styling** | Tailwind CSS + Lucide Icons + Manrope typography |
| **Authentication** | Supabase Auth (Email Magic Links) |
| **Database** | Supabase Postgres with Row Level Security (RLS) |
| **Storage** | Private Supabase Storage bucket (`receipts`) |
| **Hosting** | GitHub Pages (Automated via GitHub Actions) |

---

## Database Architecture & Row Level Security

The complete database schema and security rules are in `supabase/migrations/20261129000000_init_boat_log.sql`:

- `boats`: Vessel metadata, $270\text{ L}$ capacity, 20-day pump-out interval, and `Europe/Istanbul` timezone.
- `boat_members`: Membership table linking authenticated users to the vessel (`owner` / `member`).
- `maintenance_schedules`: Recurring service intervals by engine hours or calendar months with initial baseline reading/date.
- `log_entries`: Event records (`checkin`, `refill`, `pumpout`, `maintenance`) with strict database constraints.
- `maintenance_items`: Itemized work breakdown linked to parent log entries.
- `receipts` bucket: Private object storage scoped to `{boat_id}/{entry_id}/{filename}` accessible only by verified boat members.

---

## Local Development Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ozlphrt/MYBOYS.git
   cd MYBOYS
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Add your Supabase project URL and anon key:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Apply Supabase Migrations:**
   Run the migration script in your Supabase SQL Editor:
   - `supabase/migrations/20261129000000_init_boat_log.sql`

5. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your mobile browser or simulator.

---

## GitHub Pages Deployment

The repository includes an automated GitHub Actions deployment workflow (`.github/workflows/deploy.yml`):

1. **Automatic Build & Deploy:**
   Every push to the `main` branch automatically triggers the GitHub Actions workflow, building the static Next.js PWA export and deploying it directly to GitHub Pages at:
   **[https://ozlphrt.github.io/MYBOYS/](https://ozlphrt.github.io/MYBOYS/)**

2. **Supabase Authentication Settings:**
   In your Supabase project dashboard (**Authentication &rarr; URL Configuration**):
   - **Site URL:** `https://ozlphrt.github.io/MYBOYS/`
   - **Redirect URLs:** Add `https://ozlphrt.github.io/MYBOYS/auth/callback/` and `http://localhost:3000/auth/callback/`
