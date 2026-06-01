Daily automation plan
=====================

Recommended setup:
1. Host the website statically on Vercel.
2. Keep the live lesson archive in Supabase.
3. Run the daily lesson generation from Hermes cron using this project as the workdir.
4. Store these secrets in the Hermes profile that owns the cron job:
   - SUPABASE_URL
   - SUPABASE_SERVICE_ROLE_KEY
   - any model provider key Hermes already uses for generation

Suggested cron prompt
---------------------
Read docs/lesson-spec.md and run scripts/fetch_generation_context.py.
If today's lesson already exists, do nothing.
Otherwise create one NEW German lesson for today in JSON format, with:
- a fresh practical phrase
- no repeated main phrase
- no repeated highlighted vocab words from prior lessons
- category in daily-life / university / work-job
- short explanation, example, practice line, grammar note, why_it_matters
Then save the JSON to /tmp/german-lesson.json and run:
python scripts/upsert_lesson.py --file /tmp/german-lesson.json
If insert succeeds, run:
python scripts/export_fallback_lessons.py
Finally report the inserted phrase and date.
