# Family Stories Project — CLAUDE.md

## What This Project Is

A self-funded solo side project — a web app that transforms ancestor documents into children's book-style stories using AI, with supporting images saved to a user gallery.

**Phase I (current):** Users upload ancestor documents. The app extracts story candidates, rewrites them in a children's book style using Claude, generates supporting images, and saves them to a gallery.
**Phase II (future):** Family groups and story sharing — grandparents seed content, parents consume it.
**Phase III (future):** FamilySearch OAuth + Memories API integration for automatic story surfacing.

---

## Core User Flow (Phase I)

1. **Upload Documents** — user uploads text/PDF/docx files containing ancestor stories. Extraction begins immediately in the background.
2. **Add Ancestor Info** — user enters ancestor details while extraction runs. App first attempts to auto-populate from a FamilySearch person page URL (extract PID → scrape `ancestors.familysearch.org/en/[PID]`). Falls back to manual entry.
3. **Browse Story Candidates** — extracted candidates surface here. User selects one or more to generate. Unselected candidates persist indefinitely.
4. **Generate Stories** — batch generation supported. Claude rewrites selected candidates in children's book style. DALL-E 3 generates 2–3 supporting images per story.
5. **Experience the Story** — user reads the story and views images.
6. **Create an Account** — triggered only when user wants to save. Account creation is gated by desire to save, not by onboarding. All state (candidates, stories) is preserved and attached to the new account.
7. **Save & Return** — gallery shows both Published Stories and Story Candidates.

---

## Tech Stack

### Frontend
- **React** (existing experience)

### Backend
- **Node.js** runtime
- **Express or Fastify** — TBD, decide before first build session

### AI
- **Claude API (claude-sonnet-4-5)** — story extraction, candidate identification, children's book rewriting
- **DALL-E 3 (OpenAI)** — image generation (~$0.04–0.08/image). Swappable — Gemini Imagen or Flux via Replicate are alternatives if cost becomes an issue at scale.

### Document Parsing
- **pdf-parse** — PDF files
- **mammoth.js** — Word (.docx) files
- **Native Node** — plain .txt files
- ⚠️ Handwritten/scanned OCR is explicitly out of scope for Phase I

### Scraping
- **Cheerio** — FamilySearch person page scraping. Data confirmed in static HTML; no headless browser needed.
- Scrape approach: extract PID from any FS URL format → construct `ancestors.familysearch.org/en/[PID]` → parse with Cheerio

### Infrastructure
- **Supabase Auth** — deferred account creation; user account created at save, not onboarding
- **Supabase Postgres** — primary database
- **Supabase Storage** — uploaded documents and generated images

---

## Data Model

### Core Pipeline
```
users
  └── ancestors
        └── documents
              └── story_candidates
                    └── stories
                          └── story_images
```

### Key Tables

**`ancestors`**
- `id`, `user_id`, `name`, `birth_year`, `death_year`, `relationship`, `photo_url`, `fs_pid` (nullable — stores FamilySearch Person ID for Phase III), `created_at`

**`documents`**
- `id`, `ancestor_id`, `user_id`, `file_name`, `file_url`, `file_type` (enum: pdf/docx/txt), `parse_status` (enum: pending/processing/complete/failed), `created_at`

**`story_candidates`**
- `id`, `document_id`, `ancestor_id`, `user_id`, `title`, `summary`, `raw_excerpt` (source text stored here — generation doesn't re-parse the document), `story_type` (enum: profile/event — inferred at extraction), `status` (enum: pending/generating/generated/dismissed), `created_at`

**`stories`**
- `id`, `candidate_id` (FK → story_candidates — preserves full lineage), `ancestor_id`, `user_id`, `title`, `content`, `story_type`, `created_at`

**`story_images`**
- `id`, `story_id`, `image_url`, `prompt` (stored for regeneration), `position` (1/2/3), `created_at`

### Key Design Decisions
- `user_id` is denormalized onto most tables — avoids expensive joins for the common "show me everything for this user" query
- `fs_pid` is nullable in Phase I but stored now so Phase III doesn't require a migration
- `raw_excerpt` on `story_candidates` means generation never re-parses the full document
- `status` enum on `story_candidates` drives the two-gallery-state UI: `pending` = Story Candidate, `generated` = Published Story
- Phase II tables (`family_groups`, `family_group_members`, `shared_stories`) are designed but not built — no future migration surprises

---

## Two Story Types
- **Ancestor Profile** — overview of an ancestor's life
- **Event** — a specific moment conveying a lesson, value, or humor

Story type is inferred by Claude at extraction time, not chosen by the user.

---

## Two Gallery States
- **Story Candidates** — extracted but not yet generated (`story_candidates` where `status = 'pending'`)
- **Published Stories** — fully generated stories (`stories` table)

Candidates never expire. Users can return to generate additional stories from the same document at any time.

---

## FamilySearch Scrape Approach
- User pastes any FS person URL (logged-in or public format)
- App extracts the PID (e.g. `KWNN-2MF`) from the URL
- Constructs public URL: `ancestors.familysearch.org/en/[PID]`
- Cheerio scrapes name, birth/death dates, photo from static HTML
- Falls back to manual entry if scrape fails or URL isn't provided
- Manual entry always available as an alternative

---

## What's Out of Scope for Phase I
- Handwritten or scanned document OCR
- Discover mode (random ancestor surfacing) — Phase III
- Family groups and sharing — Phase II
- FamilySearch API integration — Phase III
- Audio narration
- Printable story format

---

## Open Decisions
- [ ] Express vs Fastify for API framework
- [ ] Image generation provider swap (DALL-E 3 vs Gemini Imagen vs Flux) — revisit at Phase II scale
