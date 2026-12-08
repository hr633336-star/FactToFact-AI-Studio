# FactToFact AI Studio

AI video studio built with Next.js, React, TypeScript, Tailwind CSS and fal.ai.

## Features
- Text-to-video using Seedance 2.0 Fast
- Image-to-video using Seedance 2.0 Fast
- 720p output, 5–15 second clips
- 16:9, 9:16, 1:1, 4:3 and 3:4 aspect ratios
- Server-side provider key handling

## Run locally
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`
3. Add your fal API key and a long private studio password to `.env.local`:
   ```env
   FAL_KEY=your_fal_api_key_here
STUDIO_ACCESS_PASSWORD=choose_a_long_random_password
   ```
4. Start the app: `npm run dev`
5. Open http://localhost:3000.

Get a key from the [fal dashboard](https://fal.ai/dashboard/keys). Never use a `NEXT_PUBLIC_` prefix for this secret and never commit `.env.local`.

## Deploy on Vercel
1. Import this repository into Vercel.
2. Add both `FAL_KEY` and `STUDIO_ACCESS_PASSWORD` in the project's Environment Variables settings.
3. Deploy or redeploy the project.

## API
The server route `app/api/generate/route.ts` submits each job to fal's persistent queue. `app/api/generate/status/route.ts` checks status and retrieves the finished video. The browser polls the status route; long generations do not hold a serverless request open. The provider API key stays server-side.

Image-to-video currently accepts a publicly accessible image URL; direct file uploads are not implemented yet.

## Usage costs
Video generation is billed by the provider per generated second. Check the current model pricing in fal before using the service at scale. Users should be shown costs and usage limits before opening this studio to the public.
