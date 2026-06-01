#!/usr/bin/env python3
import json
import os
import urllib.parse
import urllib.request
from pathlib import Path

SUPABASE_URL = os.getenv('SUPABASE_URL', '').rstrip('/')
SUPABASE_SERVICE_ROLE_KEY = os.getenv('SUPABASE_SERVICE_ROLE_KEY', '')
OUT = Path(__file__).resolve().parent.parent / 'data' / 'fallback-lessons.json'

if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
    raise SystemExit('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')

query = urllib.parse.urlencode({
    'select': 'id,lesson_date,day_number,day_label,date_label,title,category,usefulness,status,phrase,meaning,example,example_meaning,practice,grammar_note,why_it_matters,audio_url,audio_label,infographic,vocab',
    'order': 'lesson_date.asc.nullslast,day_number.asc'
})
req = urllib.request.Request(f"{SUPABASE_URL}/rest/v1/lessons?{query}", headers={
    'apikey': SUPABASE_SERVICE_ROLE_KEY,
    'Authorization': f'Bearer {SUPABASE_SERVICE_ROLE_KEY}',
})
with urllib.request.urlopen(req) as response:
    rows = json.loads(response.read().decode('utf-8'))
OUT.write_text(json.dumps(rows, ensure_ascii=False, indent=2))
print(str(OUT))
print(len(rows))
