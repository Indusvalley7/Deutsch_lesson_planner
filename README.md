# Indu German Learning Book

A Vercel-ready static website for the approved dreamy pastel open-book UI, backed by Supabase for daily lesson storage.

## What is in this folder
- `index.html` — the final approved UI, now wired for live data
- `styles.css` — extracted styling from the approved v5 design
- `app.js` — rendering logic + Supabase fetch + fallback data mode
- `data/fallback-lessons.json` — local fallback lessons for previewing without Supabase
- `supabase/schema.sql` — database schema and public read policies
- `scripts/upsert_lesson.py` — inserts or updates a daily lesson with duplicate checks
- `scripts/fetch_generation_context.py` — prints recent lessons + used vocab for automation
- `scripts/export_fallback_lessons.py` — refreshes local fallback JSON from Supabase
- `automation/daily-automation.md` — suggested Hermes cron workflow
- `docs/lesson-spec.md` — exact lesson JSON requirements for the generator

## Frontend setup
1. Copy `config.example.js` to `config.js`.
2. Fill in:
   - `supabaseUrl`
   - `supabaseAnonKey`
3. Open `index.html` locally or deploy to Vercel.

## Supabase setup
1. Create a new Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Put your public project URL + anon key in `config.js`.
4. Put the service-role key in the Hermes environment for automation.

## Daily automation setup
The frontend is static. The daily generation should happen outside the browser.
Recommended: Hermes cron + Supabase service role.

Needed environment variables in the Hermes profile that owns the job:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Then the cron can:
1. read `docs/lesson-spec.md`
2. inspect existing lessons with `scripts/fetch_generation_context.py`
3. generate a fresh non-duplicate lesson
4. insert with `python scripts/upsert_lesson.py --file /tmp/german-lesson.json`
5. refresh fallback data with `python scripts/export_fallback_lessons.py`

## Vercel deploy
This site is static, so Vercel deployment is simple:
- Framework preset: **Other**
- Root directory: this folder
- Output directory: `.`

You can also deploy with the Vercel CLI after installing it:
```bash
npm i -g vercel
vercel
```

## Notes
- The browser only uses the public anon key.
- Duplicate protection happens server-side in `scripts/upsert_lesson.py`.
- The current archive filter tabs now have meaning: they can filter lessons by Daily life, University, and Work / job.
