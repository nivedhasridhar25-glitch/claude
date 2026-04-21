# TPPS Connect — School Management App

A full-featured school management demo app built for **Tharan Pillai Public School** (a mid-sized school with 500+ students, inspired by thepackianathpublicschool.org). Single React SPA with role-based dashboards for IT, Principal, Teachers, Parents, and Students.

## Product brief (PM summary)

**Who we serve & why**

| Persona   | Top jobs-to-be-done                                                      | What they get here                          |
|-----------|--------------------------------------------------------------------------|---------------------------------------------|
| IT Admin  | Manage accounts, monitor system, provision users                         | User & role console, system status          |
| Principal | School-wide oversight, approvals, broadcasts                             | Overview dashboard, admissions pipeline, broadcasts |
| Teacher   | Take attendance, assign worksheets, manage to-dos, see today's schedule  | Teacher dashboard, worksheets, to-dos, timetable |
| Parent    | Track child's academic & financial status, get notified                  | Child profile, report card, fees, broadcasts |
| Student   | See timetable, homework, report card                                     | Student dashboard, timetable, report card   |

**Outcome metrics this is built to move**
- Reduce front-office calls about fees/timetables (parent self-service)
- Increase on-time fee collection (bulk reminders, online pay)
- Shorten admission cycle time (pipeline visibility)
- Improve parent NPS via proactive broadcasts

## Capabilities shipped

- **Students** — filterable roster, 360° profile, report card, attendance heatmap, fee ledger
- **Faculty** — directory, profile, their worksheets & to-dos
- **Worksheets** — teachers assign with file upload (PDF/images), students submit, parents see due items
- **Question Papers** — sub-module for exam prep with **Draft → Submit for approval → Approve / Request changes** workflow. Teachers author, Principal/IT review
- **To-Do** — personal task list per teacher (priority, status, due)
- **Timetable** — class-wise 6-day × 7-period grid; teachers see their schedule, parents/students see their child's class
- **Curriculum** — unit-wise progress per subject per grade
- **Admissions** — Kanban + list view across 6 stages, inline stage changes, new applications
- **Fees** — invoices with filters, bulk reminder send, record payment / online pay, collection KPIs
- **Broadcasts** — events · news · bulletins with audience targeting and pinning
- **Admin** — users & access, role matrix

## Tech

- React 18 + React Router 6
- Vite 5
- Tailwind CSS 3
- LocalStorage persistence (data survives refresh; click *Reset demo data* in the sidebar to reseed)

## Run

```bash
npm install
npm run dev     # http://localhost:5173
npm run build
npm run preview
```

## Demo logins

On the login page, pick a role. A sensible default user ID is pre-filled — any password works.

| Role       | Default user ID  | Notes                                  |
|------------|------------------|----------------------------------------|
| IT         | `IT-ADMIN`       | Full access                            |
| Principal  | `PRIN-01`        | School-wide read + broadcasts          |
| Teacher    | `TCH-003`        | Ramesh Iyer, Class 5-A homeroom        |
| Parent     | `PAR-0012`       | Parent of a Grade 3-A student          |
| Student    | `STU-0012`       | Grade 3-A student                      |

## What's deliberately minimal (and why)

- **No backend.** Seeded in-memory + localStorage — enough to demonstrate every flow end-to-end without the scope blow-up of a real API. Hooks are neatly separated in `src/store/store.jsx` so swapping in REST/Supabase is a localised change.
- **Mock auth.** Role selection is explicit. In production: SSO + RBAC middleware.
- **Attendance grid is illustrative.** Real attendance capture (per-class, per-day) is a natural next sprint.

## Roadmap (next sprints)

1. Per-day attendance capture for teachers, linked to the existing heatmap
2. Real online payments (Razorpay/Stripe) and receipt generation
3. Parent-teacher PTA slot booking
4. SMS + WhatsApp fan-out for broadcasts
5. Exam & marks entry workflow with approval
6. Transport / bus route module

## Project structure

```
src/
  App.jsx            # Router + role-guards
  main.jsx
  data/seed.js       # ~500 students, 18 teachers, fees, admissions, curriculum…
  store/store.jsx    # Context store + persistence
  lib/roles.js       # Nav items & role access rules
  lib/format.js      # ₹, date, initials helpers
  components/        # Layout, PageHeader, StatCard, Modal, Icon, Avatar
  pages/             # Dashboard, Students, Teachers, Fees, Admissions, …
```
