# Lesson generation spec

Create exactly one lesson per day.

## Required constraints
- The main phrase must be new.
- The highlighted vocab words must be new.
- Favor practical A2-friendly German for daily life, university, and work/job contexts.
- Keep the lesson easy to use in real situations.
- Avoid obscure or literary phrasing.

## Required JSON shape
```json
{
  "lesson_date": "YYYY-MM-DD",
  "day_number": 3,
  "day_label": "Day 3",
  "date_label": "May 31",
  "title": "Short title",
  "category": "daily-life",
  "usefulness": "high",
  "status": "new",
  "phrase": "German phrase",
  "meaning": "English meaning",
  "example": "German example sentence",
  "example_meaning": "English example meaning",
  "practice": "Practice prompt",
  "grammar_note": "Short grammar note",
  "why_it_matters": "Why this is useful",
  "audio_url": "",
  "audio_label": "German lesson audio",
  "infographic": null,
  "vocab": [["word", "meaning"], ["word2", "meaning2"]]
}
```
