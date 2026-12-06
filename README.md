# FactToFact AI Studio

A polished starting point for an AI video-generation studio.

## Stack
- Next.js App Router
- React + TypeScript
- Tailwind CSS

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## AI generation setup
The current repository contains the studio frontend foundation. Real video generation requires a video provider API and secure server-side credentials. Add the provider integration in `app/api/generate/route.ts` and store secrets in environment variables. Never commit API keys.

## Deploy
Import this repository into Vercel and deploy. Configure provider credentials in the deployment environment before enabling generation.
