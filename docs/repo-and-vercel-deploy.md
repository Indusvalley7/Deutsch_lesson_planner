# Commit this project to your GitHub repo, then deploy on Vercel

This project is ready at:

`/root/.hermes/document_cache/indu-german-book-site`

## Option A — you already have a GitHub repo

### 1. Clone your repo locally
```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO
```

### 2. Copy this project into that repo
```bash
cp -R /root/.hermes/document_cache/indu-german-book-site/* .
cp -R /root/.hermes/document_cache/indu-german-book-site/.[!.]* . 2>/dev/null || true
```

### 3. Review files
```bash
git status
```

You should see files like:
- `index.html`
- `styles.css`
- `app.js`
- `config.js`
- `supabase/schema.sql`
- `scripts/upsert_lesson.py`
- `docs/lesson-spec.md`
- `vercel.json`

### 4. Commit
```bash
git add .
git commit -m "feat: add German learning book website"
```

### 5. Push
```bash
git push origin main
```

If your default branch is `master`, use:
```bash
git push origin master
```

---

## Option B — you do NOT have a repo yet

### 1. Create a new folder from this project
```bash
mkdir indu-german-book-site
cp -R /root/.hermes/document_cache/indu-german-book-site/* indu-german-book-site/
cp -R /root/.hermes/document_cache/indu-german-book-site/.[!.]* indu-german-book-site/ 2>/dev/null || true
cd indu-german-book-site
```

### 2. Initialize git
```bash
git init
git add .
git commit -m "feat: initial German learning book site"
```

### 3. Create a GitHub repo in the web UI
- Go to GitHub
- Click **New repository**
- Create the repo

### 4. Connect and push
```bash
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

---

## Deploy from GitHub to Vercel

### 1. Go to Vercel
Open: https://vercel.com/new

### 2. Import your GitHub repo
- Sign in with GitHub
- Select the repo you just pushed
- Framework preset: **Other**
- Root directory: leave as repo root unless you placed the project in a subfolder

### 3. Deploy
Vercel should be able to deploy this as a static site directly.

---

## Important note about secrets
Do **not** commit private server-side secrets into the repo.

Safe in repo/frontend:
- Supabase project URL
- Supabase anon key

Do NOT commit publicly:
- Supabase service role key

The service role key is only for the daily automation/backend side.

---

## After deploy
You still need two setup steps:

### A. Supabase schema
Run the SQL in:
`supabase/schema.sql`

inside your Supabase SQL editor.

### B. Daily automation
The website is static, so daily lesson generation should run outside Vercel.
Recommended:
- Hermes cron
- Supabase service role key stored in Hermes `.env`

---

## If you want my help in the next step
Send me one of these:
- your GitHub repo URL
- a screenshot of the Vercel import screen
- the branch/folder structure if you put this inside a larger repo

Then I can guide you exactly from there.
