# Shlomit Brain / JoyNet

Private personal AI memory system for one user. JoyNet is a visual search engine and personal archive for screenshots, images, links, notes, audio notes, ideas, client references, home inspiration, vacation ideas, design, AI, fashion, art, family, and daily life.

Phase 1 is intentionally manual and private:

- No Instagram, Facebook, Google, Pinterest, ChatGPT, or public sharing integrations.
- Local mock data mode works without Supabase credentials.
- Supabase schema, storage, and client files are ready for persistence.
- OCR, AI tagging, and audio transcription are placeholder functions that can be replaced later.

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- Supabase-ready client and SQL schema
- Browser MediaRecorder for voice notes
- RTL Hebrew-first interface

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard).

## Routes

- `/dashboard` - quick add, paste link, search, recent items, important items, suggested tags
- `/add` - screenshot/image/link/note/audio upload flow
- `/search` - searchable visual archive
- `/items/[id]` - item detail and editing
- `/boards` - collections
- `/boards/[id]` - collection detail
- `/tags` - tag index
- `/important` - important, read soon, without tags, recent
- `/settings` - local mode status, Arbel, demo reset

## Hebrew User Guide

For a simple Hebrew usage and operations guide, see:

```text
USER_GUIDE_HE.md
```

## Phase 1 AI Placeholders

Replace these functions when real AI is added:

- `lib/ai.ts` -> `extractTextFromImage(file)`
- `lib/ai.ts` -> `suggestTagsForItem(input)`
- `lib/ai.ts` -> `transcribeAudio(blob)`

The app already stores:

- title
- description
- original/extracted text
- source URL
- image URL
- audio URL
- user notes
- AI summary placeholder
- suggested tags
- manual tags
- category
- importance level
- read soon flag
- favorite flag
- created/uploaded/updated timestamps

## Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Create the private storage bucket using `supabase/storage.md`.
4. Copy `.env.example` to `.env.local`.
5. Fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_JOYNET_STORAGE_BUCKET=joynet-uploads
NEXT_PUBLIC_ENABLE_SUPABASE=true
NEXT_PUBLIC_ALLOWED_EMAIL=your-email@example.com
```

Supabase mode adds:

- Magic-link email login
- PostgreSQL sync for items, tags, and boards
- Private Supabase Storage upload for images and audio
- Signed URLs for displaying private media

In Supabase Auth settings, add your production URL as the Site URL and Redirect URL:

```text
https://your-site-name.netlify.app/dashboard
```

Local fallback mode still uses browser local storage when `NEXT_PUBLIC_ENABLE_SUPABASE=false`.

## Deploy to Netlify

This project includes `netlify.toml` for Netlify deployment.

Recommended Netlify settings:

```text
Build command: npm run build
Publish directory: .next
Node version: 20
```

For Phase 1, keep:

```bash
NEXT_PUBLIC_ENABLE_SUPABASE=false
```

For cloud sync, set these Netlify environment variables:

```bash
NEXT_PUBLIC_ENABLE_SUPABASE=true
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_JOYNET_STORAGE_BUCKET=joynet-uploads
NEXT_PUBLIC_ALLOWED_EMAIL=your-email@example.com
```

Important privacy note: without Supabase enabled, the app stores saved memories in the browser's local storage. A Netlify deploy makes the app URL accessible online, but the saved archive syncs between devices only after Supabase Auth, PostgreSQL, and Storage are enabled.

Before storing real private memories on a public URL, protect the site with Netlify Password Protection or add Supabase authentication.

## Arbel Font

The app declares Arbel in `app/globals.css`.

Add font files here when available:

```text
public/fonts/Arbel.woff2
public/fonts/Arbel.woff
```

Until then, the app falls back to Hebrew-friendly system fonts.

## Design Notes

The interface is Hebrew-first, RTL, private, visual, feminine, futuristic, organized, and magenta-led with cyan, jade, coral, violet, white, and dark ink accents so it does not become a one-color UI.
