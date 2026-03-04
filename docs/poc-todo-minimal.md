# ME/CFS Research Pipeline - PoC To-Do List

**Goal:** Get 10 papers summarized in 90 minutes

**Cost:** $0

---

## Setup (30 minutes)

### Get API Keys
- [ ] Create Supabase account → https://supabase.com
- [ ] Create new project in Supabase
- [ ] Copy Supabase URL
- [ ] Copy Supabase service_role key
- [ ] Get Gemini API key → https://aistudio.google.com/app/apikey
- [ ] Create Inngest account → https://app.inngest.com
- [ ] Copy Inngest event key
- [ ] Copy Inngest signing key

### Create Project
- [ ] Run: `npx create-next-app@latest mecfs-poc --typescript --tailwind --app`
- [ ] `cd mecfs-poc`
- [ ] Run: `npm install inngest @supabase/supabase-js openai`

### Setup Database
- [ ] Open Supabase SQL Editor
- [ ] Run SQL for papers table (from PoC guide)
- [ ] Run SQL for summaries table (from PoC guide)
- [ ] Verify tables exist in Table Editor

### Environment Variables
- [ ] Create `.env.local` file
- [ ] Add `NEXT_PUBLIC_SUPABASE_URL=...`
- [ ] Add `SUPABASE_SERVICE_KEY=...`
- [ ] Add `INNGEST_EVENT_KEY=...`
- [ ] Add `INNGEST_SIGNING_KEY=...`
- [ ] Add `GEMINI_API_KEY=...`

---

## Code (30 minutes)

### Create Library Files
- [ ] Create `lib/supabase.ts` (copy from PoC guide)
- [ ] Create `lib/pubmed.ts` (copy from PoC guide)
- [ ] Create `lib/llm.ts` (copy from PoC guide)

### Create Inngest Files
- [ ] Create `inngest/client.ts` (copy from PoC guide)
- [ ] Create `inngest/functions/process-papers.ts` (copy from PoC guide)

### Create API Route
- [ ] Create `app/api/inngest/route.ts` (copy from PoC guide)

---

## Test (15 minutes)

### Run Locally
- [ ] Terminal 1: Run `npx inngest-cli@latest dev`
- [ ] Terminal 2: Run `npm run dev`
- [ ] Open http://localhost:8288
- [ ] Verify `process-papers` function appears

### Trigger Function
- [ ] Click on `process-papers` function
- [ ] Click "Test Run"
- [ ] Click "Invoke"
- [ ] Watch execution (takes 2-5 minutes)
- [ ] Check for green checkmarks (success)

### Verify Results
- [ ] Open Supabase dashboard
- [ ] Go to Table Editor → papers
- [ ] Verify ~10 rows exist
- [ ] Go to Table Editor → summaries
- [ ] Verify ~10 rows exist

---

## Validate (15 minutes)

### Review Summaries
- [ ] In Supabase, run:
  ```sql
  SELECT 
    p.title,
    s.summary,
    s.key_findings
  FROM papers p
  JOIN summaries s ON s.paper_id = p.id
  LIMIT 5;
  ```
- [ ] Read 5 random summaries
- [ ] Check: Are they 2-3 sentences?
- [ ] Check: Do they have 3-5 key findings?
- [ ] Check: Are they accurate to the title?

---

## Decision Point

### ✅ Summaries are useful
- [ ] Proceed to MVP (see `mecfs-implementation-guide.md`)
- [ ] Add cron scheduling (5 min)
- [ ] Deploy to production (15 min)

### 🔄 Summaries need work
- [ ] Try different prompt in `lib/llm.ts`
- [ ] Test in AI Studio first
- [ ] Re-run and evaluate

### ❌ Not useful
- [ ] Stop here (success! validated quickly)
- [ ] You learned it's not the right solution
- [ ] Total investment: 90 minutes, $0

---

## Troubleshooting

### Function not appearing in Inngest
- [ ] Check signing key is correct in `.env.local`
- [ ] Restart both dev servers
- [ ] Check for syntax errors in files

### No papers returned
- [ ] Test PubMed directly: `curl "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=ME/CFS&retmode=json"`
- [ ] Check if results are returned
- [ ] Try broader search term in `lib/pubmed.ts`

### Database errors
- [ ] Verify using `SUPABASE_SERVICE_KEY` (not anon key)
- [ ] Check tables exist in Supabase
- [ ] Verify SQL ran successfully

### Gemini errors
- [ ] Check API key is correct
- [ ] Verify not exceeding rate limit (15/min)
- [ ] Wait 1 minute and retry

---

## Files Checklist

- [ ] `.env.local` (5 variables)
- [ ] `lib/supabase.ts`
- [ ] `lib/pubmed.ts`
- [ ] `lib/llm.ts`
- [ ] `inngest/client.ts`
- [ ] `inngest/functions/process-papers.ts`
- [ ] `app/api/inngest/route.ts`

**Total: 7 files**

---

## Success Criteria

- [x] All setup completed
- [x] All files created
- [x] Function runs without errors
- [x] 10 papers in database
- [x] 10 summaries in database
- [x] Summaries are readable
- [x] Decision made (proceed/stop/iterate)

---

## Quick Commands

```bash
# Setup
npx create-next-app@latest mecfs-poc --typescript
cd mecfs-poc
npm install inngest @supabase/supabase-js openai

# Run
npx inngest-cli@latest dev  # Terminal 1
npm run dev                 # Terminal 2

# Check results (in Supabase SQL Editor)
SELECT COUNT(*) FROM papers;
SELECT COUNT(*) FROM summaries;
```

---

**Time Budget:**
- Setup: 30 min
- Code: 30 min  
- Test: 15 min
- Validate: 15 min
- **Total: 90 min**

**Next Step:** Read summaries and decide if this is worth building further.
