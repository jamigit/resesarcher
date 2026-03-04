# ME/CFS Research Pipeline - Product Roadmap (Updated with PoC)

## Overview

An automated research aggregation system that collects, summarizes, and structures ME/CFS research papers. **Start with proof of concept, scale as needed.**

---

## 🚀 Recommended Path

```
Proof of Concept (90 min) → Validate → MVP (4-6 hrs) → Add Features as Needed
```

**Why this path:**
- Validate idea before investing time
- See real summaries immediately
- Decide if worth building further
- Each phase is optional

---

## Phase 0: Proof of Concept (90 minutes)

### Goal
Validate the core concept: can we automatically generate useful summaries of research papers?

### What You Build
- Single Inngest function that does everything
- Fetches 10 papers from PubMed
- AI summarizes each paper
- Stores in Supabase
- Manual trigger only (click button in Inngest UI)

### Success Criteria
- [ ] 10 papers processed successfully
- [ ] Summaries are 2-3 sentences and readable
- [ ] Each has 3-5 key findings
- [ ] You'd actually read these summaries to stay current

### Deliverables
- 6 files, ~210 lines of code
- Working prototype
- Real data to evaluate

### Decision Point
**After running once, ask:**
1. Are summaries useful? (Read 5 random ones)
2. Would weekly updates be valuable?
3. Is this worth automating?

**If YES → Proceed to MVP**  
**If NO → Stop or iterate on prompts**

**Time:** 90 minutes  
**Cost:** $0  
**Files:** See `mecfs-proof-of-concept.md`

---

## Phase 1: MVP - Production Automation (4-6 hours)

### Goal
Automated weekly updates with no manual intervention

### Features Built
- **Weekly cron schedule** - Runs every Monday 9am UTC
- **Event-driven architecture** - Parallel processing
- **Deduplication** - Check before processing
- **Proper error handling** - NonRetriableError for duplicates
- **Manual trigger API** - Backup trigger method
- **50 papers per week** - Increased from PoC

### Migration from PoC
1. Split into two functions (search + summarize)
2. Add event emission (paper.found events)
3. Add cron schedule
4. Add deduplication check
5. Add manual trigger API endpoint

### Success Criteria
- [ ] Runs automatically every Monday
- [ ] 50+ papers processed per week
- [ ] No manual intervention required
- [ ] Deduplication prevents duplicate work
- [ ] Still costs $0/month

### Time Investment
- If upgrading from PoC: +2-3 hours
- If building from scratch: 4-6 hours

**Cost:** $0 (free tiers sufficient)  
**Files:** See `mecfs-implementation-guide.md`

---

## Phase 2: Robustness (Week 3-4)

### Goal
Handle edge cases, scale to 1000s of papers, survive failures

### Features
- **LLM provider rotation** - Gemini → Groq → Claude fallback
- **Rotating search terms** - Different keywords each week
- **Backfill function** - Process historical papers (2015-2025)
- **Progress checkpointing** - Resume backfill if interrupted
- **Enhanced error handling** - Rate limit detection, auto-retry
- **Batch processing** - Handle large datasets efficiently

### Why Now
- You're using it regularly
- Want historical data
- Hit rate limits occasionally
- Need broader coverage

### Success Criteria
- [ ] 1000+ historical papers processed
- [ ] Provider rotation works when rate limited
- [ ] Backfill can pause and resume
- [ ] No failures from rate limits

### Time Investment
- LLM rotation: 3-4 hours
- Backfill: 4-6 hours
- Search rotation: 1-2 hours
- **Total: ~1 week part-time**

**Cost:** $0-5/month (may need paid LLM tier if heavy use)

---

## Phase 3: Quality & Structure (Week 5-8)

### Goal
Transform raw summaries into structured, searchable knowledge

### Features

#### Paper Classification
- Treatment studies vs mechanistic studies
- Separate LLM call for classification
- Different extraction for each type

#### Structured Tagging
**Treatment Studies:**
- Treatment types (medication, supplement, therapy, pacing)
- Symptoms addressed
- Outcomes (improved, no change, worsened, mixed)
- Dosage/protocol details
- Sample size and demographics

**Mechanistic Studies:**
- Systems (immune, mitochondrial, nervous, metabolic)
- Mechanisms/pathways
- Biomarkers
- Clinical implications

#### Enhanced Summarization
- Improved prompts with examples
- JSON schema for structured output
- Validation of extracted fields
- Tag normalization (standardize names)

### Why Now
- You have 1000+ papers
- Want to find specific treatments
- Need to compare outcomes
- Want to identify trends

### Success Criteria
- [ ] Can answer: "What supplements help with PEM?"
- [ ] Can answer: "What do we know about mitochondrial dysfunction?"
- [ ] 90%+ papers have complete tags
- [ ] Search returns relevant results

### Time Investment
- Classification: 4-6 hours
- Tagging system: 6-8 hours
- Enhanced prompts: 4-6 hours
- **Total: ~1 week part-time**

**Cost:** $5-10/month (more LLM calls for classification)

---

## Phase 4: Intelligent Querying (Week 9-12)

### Goal
Natural language access to research via MCP server

### Features

#### MCP Server Implementation
- FastMCP (Python) or MCP SDK (TypeScript)
- SSE endpoint for streaming
- Deploy on Modal or alongside Next.js

#### Search Tools
- `search_treatments(symptom, treatment_type, outcome)`
- `search_mechanisms(system, biomarker)`
- `get_recent_findings(weeks_back, topic)`
- `get_paper_details(pubmed_id)`

#### Synthesis Tools
- `compare_treatments(treatment_a, treatment_b)` - LLM-powered comparison
- `summarize_topic(topic, max_papers)` - Multi-paper synthesis
- `identify_gaps(research_area)` - What's understudied

#### Meta Tools
- `get_treatment_categories()` - List available treatments
- `get_biomarkers()` - List known biomarkers
- `get_research_trends(time_period)` - Identify patterns

### Integration Points
- Claude.ai conversations
- Cursor IDE (via MCP)
- Custom applications
- Potentially share with ME/CFS community

### Why Now
- You're querying the database regularly
- Want complex questions answered
- Need to synthesize across multiple papers
- Want to learn agent patterns

### Success Criteria
- [ ] MCP server is operational
- [ ] Can answer: "Compare CoQ10 vs LDN for fatigue"
- [ ] Can answer: "What's the latest on immune dysfunction?"
- [ ] Responses cite specific papers with PubMed IDs
- [ ] Response times <5 seconds

### Time Investment
- MCP server setup: 4-6 hours
- Tool implementation: 8-12 hours
- Testing and refinement: 4-6 hours
- **Total: ~1-2 weeks part-time**

**Cost:** $5-15/month (LLM calls for synthesis)

---

## Phase 5: Community Sharing (Month 4+)

### Goal
Enable others to benefit from the research database

### Features

#### Simple Web UI
- Search papers (by treatment, symptom, outcome)
- Browse recent additions
- Filter by date, journal, outcome
- View structured summaries
- Export citations (BibTeX, RIS, CSV)

#### Public MCP Server
- Rate-limited public endpoint
- API key requirement
- Community can query via Claude.ai
- Usage monitoring

#### Community Features
- Weekly digest email (new findings)
- User accounts for saved searches
- Annotations and notes on papers
- "Request summary" for specific papers
- Research prioritization voting

### Why Now
- You've used it for months
- Friends/community asking for access
- Want to give back to ME/CFS community
- Data is valuable beyond personal use

### Success Criteria
- [ ] Web UI is publicly accessible
- [ ] 10+ people using it regularly
- [ ] Positive community feedback
- [ ] No abuse of public endpoints
- [ ] Maintenance <2 hours/week

### Time Investment
- Web UI: 12-16 hours
- Public access/security: 4-6 hours
- Community features: 8-12 hours
- **Total: ~1 month part-time**

**Cost:** $10-50/month (depends on traffic)

---

## Future Features (Beyond Current Scope)

### Advanced Analysis
- Trend detection (increasing/decreasing research areas)
- Citation network (influential papers)
- Meta-analysis aggregation
- Conflict detection (contradictory findings)

### Data Expansion
- Semantic Scholar integration
- bioRxiv/medRxiv preprints
- ClinicalTrials.gov results
- Patient blogs (with consent)
- Long COVID research (related condition)

### Intelligence Layer
- Hypothesis generation
- Treatment recommendation engine
- Research question suggestions
- Collaboration matching

### Enterprise Features
- Multi-condition support
- Institution licensing
- White-label UI
- Advanced analytics

---

## Decision Points

### After PoC (90 minutes)
**Are summaries useful?**
- ✅ Yes → Proceed to MVP
- ❌ No → Iterate prompts or stop

### After MVP (Week 2)
**Is weekly automation valuable?**
- ✅ Yes → Continue to Phase 2
- ❌ No → Keep as-is, low maintenance

### After Phase 2 (Week 4)
**Need structured data?**
- ✅ Yes → Build Phase 3
- ❌ No → Use SQL queries, skip tagging

### After Phase 3 (Week 8)
**Want natural language access?**
- ✅ Yes → Build MCP server (Phase 4)
- ❌ No → Database queries are sufficient

### After Phase 4 (Week 12)
**Share with community?**
- ✅ Yes → Build public UI (Phase 5)
- ❌ No → Keep private, you're done

---

## Cost Progression

| Phase | Monthly Cost | Why |
|-------|--------------|-----|
| PoC | $0 | Free tiers |
| MVP | $0 | Still free tiers |
| Phase 2 | $0-5 | May need paid LLM |
| Phase 3 | $5-10 | More LLM calls |
| Phase 4 | $5-15 | Synthesis calls |
| Phase 5 | $10-50 | Public traffic |

**All free tiers:**
- Vercel: 100GB bandwidth
- Supabase: 500MB database
- Inngest: 1000 runs/day (30k/month)
- Gemini: 1500 requests/day
- Groq: 14,400 requests/day

---

## Time Investment Summary

| Phase | Time | When to Build |
|-------|------|---------------|
| **PoC** | **90 min** | **This weekend** |
| **MVP** | 4-6 hrs | After validating PoC |
| Phase 2 | 1 week | When you need robustness |
| Phase 3 | 1 week | When you need structure |
| Phase 4 | 1-2 weeks | When you want querying |
| Phase 5 | 1 month | When sharing publicly |

**Total to full production:** ~2-3 months part-time

---

## Success Metrics by Phase

### PoC Success
- 10 papers summarized
- Summaries are readable
- Concept is validated

### MVP Success
- Runs weekly without intervention
- 50+ papers per week
- No manual fixes required

### Phase 2 Success
- 1000+ historical papers
- Survives rate limits
- Backfill works reliably

### Phase 3 Success
- Can answer treatment questions
- Can identify research trends
- 90%+ papers have tags

### Phase 4 Success
- MCP tools work from Claude
- Complex questions answered
- Synthesis quality is high

### Phase 5 Success
- 10+ active users
- Community finds it valuable
- Low maintenance burden

---

## Learning Outcomes

By building this system, you'll learn:

### PoC → MVP
- Inngest basics
- Event-driven architecture
- Durable execution patterns

### Phase 2
- Error handling strategies
- LLM provider management
- Batch processing

### Phase 3
- Prompt engineering
- Structured data extraction
- Database design

### Phase 4
- MCP protocol
- Agent tool design
- Multi-step reasoning

### Phase 5
- Public API design
- Rate limiting
- Community building

---

## Technical Philosophy

### Start Simple
Don't build for scale you don't have. Prove value first.

### Validate Before Building
Every phase should solve a real problem you're experiencing.

### Keep Escape Hatches
Automation should never block valid work. Manual overrides always available.

### Evidence Over Opinions
Use actual usage patterns to guide feature decisions.

### Modular Design
Each phase should work independently. Can stop at any point.

---

## Risk Mitigation

### Key Risks

**PoC: Summaries are bad**
- Try different prompts
- Try different LLM
- Add examples to prompts

**MVP: Costs spike**
- Monitor LLM usage
- Set rate limits
- Use free tiers first

**Phase 2: Backfill fails**
- Checkpoint progress
- Process in small batches
- Can restart from checkpoint

**Phase 3: Tags are low quality**
- Manual review sample
- Refine extraction prompts
- Add validation rules

**Phase 4: MCP is slow**
- Add caching layer
- Optimize database queries
- Limit result sets

**Phase 5: Public abuse**
- Strong rate limiting
- API key requirement
- Monitor usage patterns

---

## When to Stop

**Stop if:**
- PoC summaries aren't useful after iteration
- You're not actually using the weekly updates
- Maintenance becomes a burden (>2 hours/week)
- Costs exceed value ($50+/month for personal use)
- Better solutions emerge

**That's okay.** You validated quickly and cheaply.

---

## Open Questions to Resolve

### In PoC
- [ ] Are Gemini summaries good enough?
- [ ] Is 10 papers sufficient to validate?
- [ ] What prompt generates best summaries?

### Before MVP
- [ ] How many papers per week is ideal?
- [ ] Which search terms give best coverage?
- [ ] Is weekly frequency right?

### Before Phase 2
- [ ] Which LLM providers to support?
- [ ] How far back to backfill?
- [ ] What error handling is needed?

### Before Phase 3
- [ ] How granular should tags be?
- [ ] What classification categories?
- [ ] How to handle edge cases?

### Before Phase 4
- [ ] Which MCP tools are most useful?
- [ ] Public or private MCP server?
- [ ] What synthesis capabilities needed?

### Before Phase 5
- [ ] Who is the target audience?
- [ ] What features do they need?
- [ ] How to prevent abuse?

---

## Version History

- **v0.2** - Added Proof of Concept as Phase 0
- **v0.1** - Initial roadmap with 5 phases

---

## Quick Start

**This Weekend:**
1. Read `mecfs-proof-of-concept.md`
2. Follow 90-minute setup
3. Get 10 papers summarized
4. Evaluate summaries

**Next Weekend (if PoC succeeds):**
1. Read `mecfs-implementation-guide.md`
2. Upgrade to MVP (4-6 hours)
3. Add cron schedule
4. Let it run weekly

**Month 2-3 (if valuable):**
1. Add features as needed
2. Follow roadmap phases
3. Stop when you have enough

**Simple. Incremental. Evidence-based.**
