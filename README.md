# Buildemics Student Network

A working student public directory built for the Buildemics Tech Intern assignment. Students can sign in, upload a resume or project notes, review an AI-structured profile, control privacy, explicitly consent, and publish a profile to a searchable directory.

**Live demo:** https://buildemics-student-directory-nine.vercel.app

The assignment demo uses an open email sign-in: enter any valid email address. No password or private account is required.

## Highlights

- Server-rendered, clean student profile URLs
- schema.org `Person` JSON-LD, sitemap, robots rules and `llms.txt`
- Researcher-first sorting and Buildemics Researcher badges
- Search across names, skills, subjects, projects and schools
- Resume PDF extraction with real LLM generation through Google Gemini, OpenAI, or Vercel AI Gateway, plus a resilient local fallback
- Field-level privacy controls, explicit consent and local demo persistence
- Responsive Buildemics-branded interface and per-profile Open Graph images
- Ten realistic seed profiles so the directory feels complete

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The email sign-in is intentionally a frictionless demo; any valid email works. Data created in the profile builder is stored only in that browser.

## Production notes

Set `NEXT_PUBLIC_SITE_URL` to the final canonical URL. For live LLM generation, configure `GEMINI_API_KEY`, `OPENAI_API_KEY`, or `AI_GATEWAY_API_KEY`; the server tries available providers in that order before using the deterministic extractor when every AI provider is unavailable. Optional model overrides are `GEMINI_MODEL`, `OPENAI_MODEL`, and `AI_GATEWAY_MODEL`. A production follow-up would replace the browser-local demo session and profile store with Auth.js and Postgres/Prisma, add moderation and guardian consent rules, and process uploaded files in isolated object storage.
