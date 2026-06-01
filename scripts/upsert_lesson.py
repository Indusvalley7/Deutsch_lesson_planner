#!/usr/bin/env python3
import argparse
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from datetime import date

SUPABASE_URL = os.getenv('SUPABASE_URL', '').rstrip('/')
SUPABASE_SERVICE_ROLE_KEY = os.getenv('SUPABASE_SERVICE_ROLE_KEY', '')

REQUIRED_ENV = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']


def normalize(text: str) -> str:
    return re.sub(r'[^a-z0-9]+', '-', (text or '').strip().lower()).strip('-')


def api_request(method: str, path: str, query: str = '', payload=None):
    if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
        missing = [name for name in REQUIRED_ENV if not os.getenv(name)]
        raise RuntimeError(f"Missing environment variables: {', '.join(missing)}")

    url = f"{SUPABASE_URL}/rest/v1/{path}"
    if query:
        url += f"?{query}"

    data = None
    headers = {
        'apikey': SUPABASE_SERVICE_ROLE_KEY,
        'Authorization': f'Bearer {SUPABASE_SERVICE_ROLE_KEY}',
    }
    if payload is not None:
        data = json.dumps(payload).encode('utf-8')
        headers['Content-Type'] = 'application/json'

    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    with urllib.request.urlopen(req) as response:
        body = response.read().decode('utf-8')
        return json.loads(body) if body else None


def load_lesson(path: str):
    if path == '-':
        return json.loads(sys.stdin.read())
    with open(path, 'r', encoding='utf-8') as fh:
        return json.load(fh)


def require_fields(lesson):
    required = [
        'lesson_date', 'day_number', 'day_label', 'date_label', 'title', 'category',
        'phrase', 'meaning', 'example', 'example_meaning', 'practice', 'grammar_note',
        'why_it_matters', 'vocab'
    ]
    missing = [field for field in required if field not in lesson or lesson[field] in (None, '')]
    if missing:
        raise ValueError(f"Missing required fields: {', '.join(missing)}")
    if lesson['category'] not in {'daily-life', 'university', 'work-job'}:
        raise ValueError('category must be one of daily-life, university, work-job')
    if not isinstance(lesson['vocab'], list) or not lesson['vocab']:
        raise ValueError('vocab must be a non-empty list of [word, meaning] pairs')


def duplicate_phrase_conflict(phrase_normalized, lesson_date):
    query = urllib.parse.urlencode({
        'select': 'lesson_date,phrase',
        'phrase_normalized': f'eq.{phrase_normalized}',
    })
    rows = api_request('GET', 'lessons', query)
    return [row for row in rows if row['lesson_date'] != lesson_date]


def duplicate_vocab_conflicts(vocab_words, lesson_id=None):
    if not vocab_words:
        return []
    joined = ','.join(vocab_words)
    query = urllib.parse.urlencode({
        'select': 'normalized_word,lesson_id',
        'normalized_word': f'in.({joined})',
    })
    rows = api_request('GET', 'lesson_vocab', query)
    if lesson_id:
        rows = [row for row in rows if row['lesson_id'] != lesson_id]
    return rows


def existing_lesson_for_date(lesson_date):
    query = urllib.parse.urlencode({
        'select': 'id,lesson_date',
        'lesson_date': f'eq.{lesson_date}',
    })
    rows = api_request('GET', 'lessons', query)
    return rows[0] if rows else None


def delete_existing_vocab(lesson_id):
    query = urllib.parse.urlencode({'lesson_id': f'eq.{lesson_id}'})
    api_request('DELETE', 'lesson_vocab', query)


def main():
    parser = argparse.ArgumentParser(description='Insert or update a daily German lesson in Supabase.')
    parser.add_argument('--file', default='-', help='Path to lesson JSON file, or - for stdin')
    args = parser.parse_args()

    lesson = load_lesson(args.file)
    require_fields(lesson)

    lesson_date = lesson['lesson_date']
    phrase_normalized = normalize(lesson['phrase'])
    vocab_pairs = lesson['vocab']
    normalized_vocab = [normalize(pair[0]) for pair in vocab_pairs]

    existing_for_date = existing_lesson_for_date(lesson_date)
    existing_lesson_id = existing_for_date['id'] if existing_for_date else None

    phrase_conflicts = duplicate_phrase_conflict(phrase_normalized, lesson_date)
    if phrase_conflicts:
      raise SystemExit(f"Phrase already used on another day: {phrase_conflicts[0]['phrase']} ({phrase_conflicts[0]['lesson_date']})")

    vocab_conflicts = duplicate_vocab_conflicts(normalized_vocab, existing_lesson_id)
    if vocab_conflicts:
      words = ', '.join(sorted({row['normalized_word'] for row in vocab_conflicts}))
      raise SystemExit(f"Highlighted vocabulary already used before: {words}")

    payload = {
        'lesson_date': lesson_date,
        'day_number': lesson['day_number'],
        'day_label': lesson['day_label'],
        'date_label': lesson['date_label'],
        'title': lesson['title'],
        'category': lesson['category'],
        'usefulness': lesson.get('usefulness', 'high'),
        'status': lesson.get('status', 'new'),
        'phrase': lesson['phrase'],
        'phrase_normalized': phrase_normalized,
        'meaning': lesson['meaning'],
        'example': lesson['example'],
        'example_meaning': lesson['example_meaning'],
        'practice': lesson['practice'],
        'grammar_note': lesson['grammar_note'],
        'why_it_matters': lesson['why_it_matters'],
        'audio_url': lesson.get('audio_url') or lesson.get('audioDataUri') or '',
        'audio_label': lesson.get('audio_label') or lesson.get('audioLabel') or 'German lesson audio',
        'infographic': lesson.get('infographic'),
        'vocab': lesson['vocab'],
    }

    query = urllib.parse.urlencode({'on_conflict': 'lesson_date', 'select': 'id,lesson_date,phrase'})
    rows = api_request('POST', 'lessons', query, payload=[payload])
    lesson_row = rows[0]

    delete_existing_vocab(lesson_row['id'])
    vocab_payload = [
        {
            'lesson_id': lesson_row['id'],
            'word': word,
            'meaning': meaning,
            'normalized_word': normalize(word),
        }
        for word, meaning in vocab_pairs
    ]
    api_request('POST', 'lesson_vocab', payload=vocab_payload)

    print(json.dumps({'ok': True, 'lesson_date': lesson_row['lesson_date'], 'phrase': lesson_row['phrase']}, ensure_ascii=False))


if __name__ == '__main__':
    main()
