# ME/CFS Research Pipeline - Implementation Checklist (Updated)

## Recommended Path

```
☐ Phase 0: Proof of Concept (90 min) - Validate idea
    ↓
☐ Evaluate: Are summaries useful?
    ↓
☐ Phase 1: MVP Upgrade (2-3 hrs) - Add automation
    ↓
☐ Use for 2-4 weeks, gather data
    ↓
☐ Phase 2+: Add features as needed
```

---

## Phase 0: Proof of Concept (90 minutes)

**Goal:** Validate the concept with minimal investment

### Setup (30 minutes)
- [ ] Create Next.js project
- [ ] Install dependencies (inngest, supabase-js, openai)
- [ ] Create Supabase project
- [ ] Run database schema SQL
- [ ] Get Gemini API key
- [ ] Get Inngest keys
- [ ] Create `.env.local` with all keys

### Code Implementation (30 minutes)
- [ ] Create `lib/supabase.ts` (~20 lines)
- [ ] Create `lib/pubmed.ts` (~80 lines)
- [ ] Create `lib/llm.ts` (~40 lines)
- [ ] Create `inngest/client.ts` (~10 lines)
- [ ] Create `inngest/functions/process-papers.ts` (~60 lines)
- [ ] Create `app/api/inngest/route.ts` (~10 lines)

### Testing (15 minutes)
- [ ] Start Inngest Dev Server (`npx inngest-cli dev`)
- [ ] Start Next.js (`npm run dev`)
- [ ] Open Inngest UI (http://localhost:8288)
- [ ] Trigger function (click "Test Run")
- [ ] Watch execution in Inngest UI
- [ ] Check Supabase for papers (~10 rows)
- [ ] Check Supabase for summaries (~10 rows)

### Validation (15 minutes)
- [ ] Read 5 random summaries
- [ ] Summaries are 2-3 sentences each
- [ ] Each has 3-5 key findings
- [ ] Summaries accurately describe papers
- [ ] No major errors in processing

### Decision Point
- [ ] **Summaries are useful** → Proceed to MVP upgrade
- [ ] **Summaries need work** → Iterate on prompts
- [ ] **Not useful** → Stop here (success! you validated quickly)

**Reference:** `mecfs-proof-of-concept.md`

---

## Phase 1: MVP Upgrade (2-3 hours)

**Goal:** Add automation and production patterns

**Prerequisites:** PoC completed and validated

### Architecture Changes (1 hour)
- [ ] Split `process-papers.ts` into two functions:
  - [ ] `search-papers.ts` - Fetches papers, emits events
  - [ ] `summarize-paper.ts` - Processes single paper
- [ ] Add event emission in `search-papers`
- [ ] Add event listener in `summarize-paper`
- [ ] Update Inngest route to include both functions

### Add Automation (30 minutes)
- [ ] Add cron schedule to `search-papers`:
  ```typescript
  { cron: "0 9 * * MON" }  // Weekly Monday 9am UTC
  ```
- [ ] Increase maxResults from 10 to 50
- [ ] Test cron scheduling (check Inngest dashboard)

### Add Deduplication (30 minutes)
- [ ] Add duplicate check in `summarize-paper`:
  ```typescript
  const existing = await supabase
    .from("papers")
    .select("id")
    .eq("pubmed_id", paper.pubmed_id)
    .single();
  
  if (existing) {
    throw new NonRetriableError("Paper already exists");
  }
  ```
- [ ] Test with same papers twice
- [ ] Verify duplicates are skipped

### Add Manual Trigger (15 minutes)
- [ ] Create `app/api/trigger-search/route.ts`
- [ ] Add manual trigger event to `search-papers`:
  ```typescript
  [
    { cron: "0 9 * * MON" },
    { event: "mecfs/manual.trigger" }
  ]
  ```
- [ ] Test manual trigger: `curl -X POST http://localhost:3000/api/trigger-search`

### Deploy to Production (15 minutes)
- [ ] Push to GitHub
- [ ] Deploy to Vercel (`vercel --prod`)
- [ ] Add environment variables in Vercel
- [ ] Connect Inngest to production URL
- [ ] Verify functions appear in Inngest dashboard
- [ ] Test manual trigger in production

### Monitoring Setup (10 minutes)
- [ ] Set calendar reminder for weekly check
- [ ] Create SQL query for weekly stats
- [ ] Test first automated run (wait for Monday or trigger manually)
- [ ] Verify papers are being added weekly

**Reference:** `mecfs-implementation-guide.md`

---

## Phase 2: Robustness (Week 3-4)

**Only build if:**
- You're using MVP regularly
- You want historical data
- You're hitting rate limits

### LLM Provider Rotation (3-4 hours)
- [ ] Sign up for Groq API
- [ ] Add Groq API key to environment
- [ ] Create `lib/llm-providers.ts`
- [ ] Implement Gemini provider
- [ ] Implement Groq provider
- [ ] Add fallback chain logic
- [ ] Update `summarize-paper` to use provider rotation
- [ ] Test with simulated rate limit
- [ ] Add provider tracking to summaries table

### Rotating Search Terms (1-2 hours)
- [ ] Define list of search term variations
- [ ] Implement week-based rotation logic
- [ ] Update `search-papers` to use rotating terms
- [ ] Add search term to papers table (optional tracking)
- [ ] Test different search terms
- [ ] Analyze coverage by term

### Backfill Implementation (4-6 hours)
- [ ] Create `inngest/functions/backfill.ts`
- [ ] Implement year-by-year processing
- [ ] Add progress checkpointing to database
- [ ] Add rate limiting between batches
- [ ] Create trigger endpoint for backfill
- [ ] Test with single year (2024)
- [ ] Run full backfill (2015-2024)
- [ ] Monitor completion in Inngest
- [ ] Verify all years processed
- [ ] Check for failures and retry

### Enhanced Error Handling (2 hours)
- [ ] Create custom error types
- [ ] Add rate limit detection
- [ ] Implement exponential backoff
- [ ] Add error logging table (optional)
- [ ] Test error scenarios
- [ ] Review error patterns in Inngest

**Milestone:** 1000+ historical papers processed

---

## Phase 3: Quality & Structure (Week 5-8)

**Only build if:**
- You have 1000+ papers
- You want to search by treatment/outcome
- You need to identify trends

### Database Schema Updates (2 hours)
- [ ] Create tags table
- [ ] Create paper_tags junction table
- [ ] Create tag categories
- [ ] Add classification column to papers
- [ ] Add indexes
- [ ] Run migration SQL

### Classification System (4-6 hours)
- [ ] Design classification prompt
- [ ] Add classification LLM call
- [ ] Test classification on sample papers
- [ ] Integrate into `summarize-paper`
- [ ] Classify existing papers (migration)
- [ ] Validate classification accuracy

### Tag Extraction (6-8 hours)
- [ ] Design tag extraction prompts
- [ ] Create tag normalization logic
- [ ] Implement treatment tag extraction
- [ ] Implement mechanistic tag extraction
- [ ] Test on sample papers
- [ ] Integrate into pipeline
- [ ] Extract tags for existing papers

### Enhanced Prompts (4-6 hours)
- [ ] Create treatment-specific prompt
- [ ] Create mechanistic-specific prompt
- [ ] Add few-shot examples
- [ ] Test prompts on 20 papers
- [ ] Refine based on results
- [ ] Update production prompts
- [ ] Re-summarize subset with new prompts

### Search Implementation (2 hours)
- [ ] Enable pg_trgm extension
- [ ] Create full-text search indexes
- [ ] Create tag search SQL functions
- [ ] Test complex queries
- [ ] Document useful query patterns

**Milestone:** Can answer "What supplements help with PEM?"

---

## Phase 4: Intelligent Querying (Week 9-12)

**Only build if:**
- You query the database regularly
- You want complex question answering
- You want to learn MCP/agent patterns

### MCP Server Setup (4-6 hours)
- [ ] Choose deployment platform (Modal vs Next.js)
- [ ] Install FastMCP or MCP SDK
- [ ] Create basic MCP server structure
- [ ] Configure SSE endpoint
- [ ] Test locally with Claude Desktop
- [ ] Deploy to production
- [ ] Test from Claude.ai

### Search Tools (4-6 hours)
- [ ] Implement `search_treatments` tool
- [ ] Implement `search_mechanisms` tool
- [ ] Implement `get_recent_findings` tool
- [ ] Implement `get_paper_details` tool
- [ ] Add parameter validation
- [ ] Test each tool
- [ ] Write clear tool descriptions

### Synthesis Tools (4-6 hours)
- [ ] Implement `compare_treatments` tool
- [ ] Implement `summarize_topic` tool
- [ ] Implement `identify_gaps` tool
- [ ] Add LLM synthesis logic
- [ ] Handle pagination for large results
- [ ] Add citation formatting
- [ ] Test complex queries

### Meta Tools (2 hours)
- [ ] Implement `get_treatment_categories`
- [ ] Implement `get_biomarkers`
- [ ] Implement `get_research_trends`
- [ ] Add caching for static data
- [ ] Test all meta tools

### Integration Testing (2 hours)
- [ ] Test from Claude.ai
- [ ] Test from Cursor
- [ ] Test complex multi-step queries
- [ ] Verify citations are accurate
- [ ] Check response times
- [ ] Optimize slow queries

**Milestone:** Can answer "Compare CoQ10 vs LDN for fatigue"

---

## Phase 5: Community Sharing (Month 4+)

**Only build if:**
- You've used it for months
- Community is asking for access
- You want to give back

### Web UI (12-16 hours)
- [ ] Create search interface
- [ ] Create papers listing page
- [ ] Create paper detail page
- [ ] Add filtering (date, outcome, tags)
- [ ] Add pagination
- [ ] Add export functionality
- [ ] Make responsive
- [ ] Test on mobile

### Public Access (4-6 hours)
- [ ] Implement rate limiting
- [ ] Set up Supabase RLS policies
- [ ] Create API key system
- [ ] Add CORS configuration
- [ ] Test anonymous access
- [ ] Monitor for abuse

### Community Features (8-12 hours)
- [ ] Set up Supabase Auth
- [ ] Create login/signup
- [ ] Implement saved searches
- [ ] Add annotations feature
- [ ] Create weekly digest email
- [ ] Add feedback mechanism
- [ ] Create documentation

### Launch (4 hours)
- [ ] Write launch post
- [ ] Share with ME/CFS community
- [ ] Monitor initial usage
- [ ] Address feedback
- [ ] Fix any bugs
- [ ] Iterate on features

**Milestone:** 10+ active community users

---

## Ongoing Maintenance

### Daily (2 minutes)
- [ ] Check Inngest for failures
- [ ] Review error notifications

### Weekly (10 minutes)
- [ ] Review papers added this week
- [ ] Sample 5 summaries for quality
- [ ] Check for duplicate papers
- [ ] Verify cron ran successfully

### Monthly (30 minutes)
- [ ] Review search term effectiveness
- [ ] Update dependencies (`npm update`)
- [ ] Check cost metrics
- [ ] Review and refine prompts
- [ ] Check free tier limits

### Quarterly (2 hours)
- [ ] Data quality review
- [ ] Evaluate new LLM providers
- [ ] Optimize database performance
- [ ] Update documentation
- [ ] Plan new features

---

## Quick Progress Tracker

**Current Phase:** [ ] PoC / [ ] MVP / [ ] Phase 2 / [ ] Phase 3 / [ ] Phase 4 / [ ] Phase 5

**Phase 0 (PoC):**
- Started: [Date]
- Completed: [Date]
- Papers Processed: [Number]
- Decision: [Proceed / Iterate / Stop]

**Phase 1 (MVP):**
- Started: [Date]
- Completed: [Date]
- Weekly Runs: [Number]
- Status: [Active / Paused]

**Phase 2 (Robustness):**
- Started: [Date]
- Completed: [Date]
- Total Papers: [Number]
- Providers: [List]

**Phase 3 (Structure):**
- Started: [Date]
- Completed: [Date]
- Papers Tagged: [Number]
- Classification Accuracy: [Percent]

**Phase 4 (MCP):**
- Started: [Date]
- Completed: [Date]
- Tools Implemented: [Number]
- Integration: [Claude / Cursor / Both]

**Phase 5 (Community):**
- Started: [Date]
- Completed: [Date]
- Active Users: [Number]
- Maintenance Hours/Week: [Number]

---

## Success Criteria by Phase

### PoC Success ✓
- [ ] 10 papers processed
- [ ] Summaries are useful
- [ ] Process completed successfully
- [ ] Decision made (proceed/stop)

### MVP Success ✓
- [ ] Automated weekly runs
- [ ] 50+ papers per week
- [ ] No manual intervention needed
- [ ] Deduplication working
- [ ] Cost stays $0

### Phase 2 Success ✓
- [ ] 1000+ papers in database
- [ ] Provider rotation working
- [ ] Backfill completed
- [ ] No rate limit failures

### Phase 3 Success ✓
- [ ] Papers classified
- [ ] 90%+ papers tagged
- [ ] Can search by treatment
- [ ] Can identify trends

### Phase 4 Success ✓
- [ ] MCP server operational
- [ ] 10+ tools working
- [ ] Complex queries answered
- [ ] Response times good

### Phase 5 Success ✓
- [ ] Web UI launched
- [ ] 10+ active users
- [ ] Positive feedback
- [ ] Maintenance <2 hrs/week

---

## Common Upgrade Paths

### Minimal Path
```
PoC → MVP → Done
(3-4 hours total)
```

### Learning Path
```
PoC → MVP → Phase 2 → Phase 4
(Skip Phase 3 if SQL queries are fine)
(~3-4 weeks)
```

### Full Build Path
```
PoC → MVP → Phase 2 → Phase 3 → Phase 4 → Phase 5
(~2-3 months part-time)
```

### Data Collection Path
```
PoC → MVP → Phase 2 → Stop
(Just collect data, analyze manually)
(~2 weeks)
```

---

## When to Skip Phases

**Skip Phase 2 if:**
- MVP handles your volume fine
- Don't need historical data
- Not hitting rate limits

**Skip Phase 3 if:**
- SQL queries work for your needs
- Don't need advanced search
- Just want summaries to read

**Skip Phase 4 if:**
- Don't use Claude/Cursor heavily
- SQL queries are sufficient
- Not interested in agent patterns

**Skip Phase 5 if:**
- Just for personal use
- Don't want maintenance burden
- Community has other tools

---

## Emergency Rollback

If something breaks:

### Rollback to Previous Phase
- [ ] Deploy previous Vercel deployment
- [ ] Restore database from backup
- [ ] Verify system working

### Start Over from PoC
- [ ] Keep database (papers + summaries)
- [ ] Deploy minimal PoC code
- [ ] Rebuild features incrementally

---

## Quick Commands Reference

```bash
# Start development
npx inngest-cli dev              # Terminal 1
npm run dev                      # Terminal 2

# Manual trigger
curl -X POST http://localhost:3000/api/trigger-search

# Deploy
vercel --prod

# Check database
# (Run in Supabase SQL Editor)
SELECT COUNT(*) FROM papers;
SELECT COUNT(*) FROM summaries;
```

---

**Last Updated:** [YYYY-MM-DD]  
**Current Phase:** [Phase name]  
**Next Milestone:** [Description]
