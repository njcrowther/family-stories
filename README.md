# Family Stories

A React prototype that turns genealogy Memory documents into children's book-style stories using the Anthropic API.

## Prerequisites

- Node.js 18+
- An Anthropic API key

## Setup

### 1. Add your API key

Edit `.env` at the project root:

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### 2. Add Memory documents (optional)

Drop PDF or `.txt` genealogy Memory documents into the `data/memories/` folder. The server will parse them on startup and extract ancestors using Claude.

**If the folder is empty**, three demo ancestors are loaded automatically so you can explore the app right away. Try searching for "Eliza", "Heber", or "Mary".

### 3. Install dependencies

Open two terminal tabs.

**Terminal 1 — Server:**
```bash
cd server
npm install
npm run dev
```

**Terminal 2 — Client:**
```bash
cd client
npm install
npm run dev
```

### 4. Open the app

Visit [http://localhost:5173](http://localhost:5173)

---

## How it works

1. **Server startup** — Scans `data/memories/`, parses PDFs, sends each document to Claude to extract structured ancestor records (name, dates, summary, excerpt). Results are stored in memory.
2. **Search** — Type an ancestor's name. The server searches the in-memory index.
3. **Story Discovery** — Select an ancestor. Claude analyzes their records and surfaces 2–4 story-worthy moments.
4. **Story Generation** — Choose a moment and story type, then hit generate. Claude streams a 400–600 word children's book story in real time.
5. **Save & Gallery** — Save stories to your browser's local storage and revisit them from the Gallery.

## Project structure

```
/client         React + Vite frontend
/server         Express backend (PDF parsing, Anthropic API)
/data/memories  Drop PDFs or .txt files here
.env            ANTHROPIC_API_KEY
```

## Story types

- **Story Moment** — A focused narrative around one specific event, lesson, or funny memory
- **Life Portrait** — An overview of the ancestor's character, life arc, and values

## Verification

Once both processes are running:

```bash
# Check index status
curl http://localhost:3001/api/status

# Search ancestors
curl "http://localhost:3001/api/search?q=eliza"

# Get story moments for an ancestor
curl http://localhost:3001/api/moments/eliza-jane-crowther-1872

# Stream a story
curl -N -X POST http://localhost:3001/api/generate \
  -H "Content-Type: application/json" \
  -d '{"ancestorId":"eliza-jane-crowther-1872","momentId":"moment-1","storyType":"event"}'
```

## Future: FamilySearch integration

The server's `ancestorIndex.js` exposes a stable interface (`search`, `getById`, `getStatus`). Swapping in live FamilySearch data only requires replacing the `buildIndex` implementation — all routes, story moments, and generation logic remain unchanged.
