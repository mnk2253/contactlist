<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/5ba2e11b-b34a-42ee-88bc-fece58c1ad6b

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Notices

To enable admin notices, run [`supabase-notices.sql`](supabase-notices.sql) in the Supabase SQL Editor. Admins can then publish notices from the Notices tab, and published notices will appear on the public homepage.

## Members

To enable blood groups, dates of birth, and member approval, run [`supabase-members.sql`](supabase-members.sql) in the Supabase SQL Editor. The script safely adds missing columns and refreshes PostgREST's schema cache.
