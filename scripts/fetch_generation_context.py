#!/usr/bin/env python3
import json
import os
import urllib.parse
import urllib.request
from datetime import date

SUPABASE_URL = os.getenv('SUPABASE_URL', '').rstrip('/')
SUPABASE_SERVICE_ROLE_KEY = os.getenv('SUPABASE_SERVICE_ROLE_KEY', '')


def api_request(path: str, query: str):
    url = f"{SUPABASE_URL}/rest/v1/{path}?{query}"
    req = urllib.request.Request(url, headers={
        'apikey': SUPABASE_SERVICE_ROLE_KEY,
        'Authorization': f'Bearer {SUPABASE_SERVICE_ROLE_KEY}',
    })
    with urllib.request.urlopen(req) as response:
        body = response.read().decode('utf-8')
        return json.loads(body) if body else None


if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
    print('Supabase credentials are missing. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running this script.')
    raise SystemExit(0)

lessons = api_request('lessons', urllib.parse.urlencode({
    'select': 'lesson_date,title,category,phrase,vocab',
    'order': 'lesson_date.desc',
    'limit': '14',
}))
used_words = api_request('lesson_vocab', urllib.parse.urlencode({
    'select': 'normalized_word',
    'order': 'created_at.desc',
    'limit': '300'
}))
existing_today = api_request('lessons', urllib.parse.urlencode({
    'select': 'lesson_date,phrase',
    'lesson_date': f"eq.{date.today().isoformat()}"
}))

print('TODAY:', date.today().isoformat())
print('TODAY_EXISTS:', 'yes' if existing_today else 'no')
print('\nRECENT_LESSONS:')
for lesson in lessons or []:
    print(f"- {lesson['lesson_date']} | {lesson['category']} | {lesson['phrase']}")
    for pair in lesson.get('vocab') or []:
        if isinstance(pair, list) and len(pair) == 2:
            print(f"    vocab: {pair[0]} = {pair[1]}")
print('\nUSED_VOCAB_WORDS:')
print(', '.join(row['normalized_word'] for row in (used_words or [])))
