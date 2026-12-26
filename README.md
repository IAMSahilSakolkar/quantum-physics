# Quantum Field
Next.js + TypeScript + Recharts + Gemini. Needs Node 20+.

## Run
    npm install
    # put your key (from aistudio.google.com) in .env.local
    npm run dev

## GitHub
    git init && git add . && git commit -m "First version"
    git branch -M main
    git remote add origin https://github.com/YOUR_USERNAME/REPO.git
    git push -u origin main

## Vercel
Import the repo, add GEMINI_API_KEY (and optionally GEMINI_MODEL) under Environment Variables, deploy.
Redeploy after changing a variable.

The chat route has no per-visitor rate limit: add one before sharing widely.
Profile links: edit app/page.tsx.
