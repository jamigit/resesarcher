# ME/CFS Research Pipeline - Claude Instructions

## Project Overview

An automated research aggregation system that fetches ME/CFS papers from PubMed, generates AI summaries, and stores them in a searchable database. Built with Inngest for orchestration, Supabase for storage, and deployed on Vercel.

**Current Phase:** [Proof of Concept / MVP / Phase 2 / etc.]  
**Status:** [Active Development / In Use / Planning]

## Teaching Focus

**This is a learning project focused on agent orchestration and architecture patterns.**

When providing feedback or suggestions:

### Always Explain Architecture Decisions
- **Why this pattern?** Not just what the code does, but why this approach over alternatives
- **Tradeoffs:** What are we gaining and giving up with each architectural choice?
- **When to use:** Under what conditions is this pattern appropriate vs. when to use something else?

### Compare Approaches
When there are multiple valid solutions:
- Present 2-3 different architectural approaches
- Explain pros/cons of each
- Recommend one with clear reasoning
- Note when to reconsider the choice

Example:
```
"For processing papers, we could:

1. Sequential (PoC approach)
   - Pro: Simple, easy to debug
   - Con: Slow for many papers
   - Use when: Validating concept, <20 papers

2. Event-driven (MVP approach)  
   - Pro: Natural parallelization, automatic retries
   - Con: More complex, harder to reason about
   - Use when: Production, 50+ papers

3. Queue-based (alternative)
   - Pro: Fine-grained control, can prioritize
   - Con: More infrastructure, more to maintain
   - Use when: Complex workflows, priority needed

Recommendation: Event-driven (approach 2) because..."
```

### Teach Agent Patterns
Highlight patterns specific to agent/LLM systems:
- **Tool design:** How to structure functions for LLM consumption
- **Prompt engineering:** Why specific phrasing matters
- **Error recovery:** How agents handle failures differently
- **State management:** When to persist vs. keep in memory
- **Multi-step reasoning:** Breaking complex tasks into steps

### Explain Orchestration Choices
This project uses **event-driven orchestration** with Inngest. When discussing code:
- Point out where event-driven shines (parallelization, retries, observability)
- Note where it adds complexity (multiple files, event flow)
- Compare to alternatives (direct calls, queues, workflows)
- Explain when to use synchronous vs. asynchronous patterns

### Flag Learning Opportunities
When reviewing code, explicitly call out:
- "This is a good example of [pattern name] because..."
- "Notice how [X] enables [Y] - this is key for agent systems"
- "This could also be done with [alternative], which would be better if..."
- "The reason we use [pattern] here instead of [simpler approach] is..."

### Avoid
- Just fixing code without explanation
- Assuming I understand the "why" behind patterns
- Giving solutions without discussing tradeoffs
- Over-engineering without justification

### Encourage
- Questioning architectural decisions
- Asking "why not just [simpler approach]?"
- Exploring alternative patterns
- Understanding when patterns apply vs. when they're overkill

---

## Tech Stack

### Core
- **Framework:** Next.js 14+ (App Router, TypeScript)
- **Orchestration:** Inngest (event-driven, durable execution)
- **Database:** Supabase (PostgreSQL)
- **Hosting:** Vercel
- **LLM:** Gemini 2.0 Flash (primary), Groq (fallback in Phase 2+)

### Dependencies
- `inngest` - Durable function execution
- `@supabase/supabase-js` - Database client
- `openai` - For Gemini API (OpenAI-compatible)

---

## Architecture

### Proof of Concept
```
Manual Trigger → process-papers Function → Fetch 10 papers → Summarize → Store
```

### MVP (Event-Driven)
```
Weekly Cron → search-papers → Emit paper.found events → summarize-paper (parallel) → Store
```

**Key Pattern:** Event-driven architecture where each paper triggers its own summarization function. This enables natural parallelization and automatic retries.

---

## File Structure

```
mecfs-research/
├── app/api/inngest/route.ts       # Inngest webhook endpoint
├── inngest/
│   ├── client.ts                  # Inngest setup + event types
│   └── functions/
│       ├── search-papers.ts       # Weekly search (MVP+)
│       ├── summarize-paper.ts     # Per-paper processing (MVP+)
│       └── process-papers.ts      # All-in-one (PoC only)
├── lib/
│   ├── supabase.ts                # Database client + types
│   ├── pubmed.ts                  # PubMed API client
│   ├── llm.ts                     # LLM summarization
│   └── llm-providers.ts           # Multi-provider (Phase 2+)
└── .env.local                     # Environment variables
```

---

## Database Schema

### papers
- `id` (UUID, PK)
- `pubmed_id` (TEXT, UNIQUE)
- `title` (TEXT)
- `abstract` (TEXT)
- `authors` (TEXT[])
- `journal` (TEXT)
- `publication_date` (DATE)
- `url` (TEXT)

### summaries
- `id` (UUID, PK)
- `paper_id` (UUID, FK → papers)
- `summary` (TEXT)
- `key_findings` (TEXT[])
- `llm_provider` (TEXT)
- `llm_model` (TEXT)

---

## Coding Standards

### TypeScript
- Strict mode enabled
- Explicit types, no `any`
- Use interfaces for data structures
- Prefer `const` over `let`

### File Naming
- `kebab-case.ts` for all files
- Example: `search-papers.ts`, not `searchPapers.ts`

### Function Naming
- `camelCase` for functions
- `PascalCase` for types/interfaces
- Descriptive names over short names

### Inngest Patterns

**Always use `step.run()` for:**
- Database operations
- External API calls
- LLM calls
- Any operation that could fail

**Why:** If step B fails, step A doesn't re-run. This is critical for expensive operations like LLM calls.

```typescript
// Good: Separate steps
const paper = await step.run("store-paper", () => storePaper(data));
const summary = await step.run("summarize", () => summarize(paper));
await step.run("store-summary", () => storeSummary(summary));

// Bad: One step - if storing summary fails, we re-summarize
await step.run("process", async () => {
  const paper = await storePaper(data);
  const summary = await summarize(paper); // Runs again if store fails!
  await storeSummary(summary);
});
```

**Error Handling:**
```typescript
import { NonRetriableError } from "inngest";

// Use NonRetriableError for permanent failures
if (paperExists) {
  throw new NonRetriableError("Paper already exists");
}

// Let other errors retry automatically (rate limits, network, etc.)
```

### Supabase Patterns

**Always handle errors explicitly:**
```typescript
const { data, error } = await supabase
  .from("papers")
  .select("*")
  .eq("pubmed_id", id)
  .single();

if (error) {
  console.error('Database error:', error);
  throw error;
}
```

**Use `.maybeSingle()` when result might not exist:**
```typescript
const { data, error } = await supabase
  .from("papers")
  .select("*")
  .eq("pubmed_id", id)
  .maybeSingle();

if (error) throw error;
if (!data) {
  // Handle not found
}
```

---

## Key Principles

### 1. Idempotency
Functions should be safe to run multiple times with same input. Check for existing data before processing.

### 2. Deduplication
Always check if a paper exists before processing:
```typescript
const existing = await supabase
  .from("papers")
  .select("id")
  .eq("pubmed_id", paper.pubmed_id)
  .maybeSingle();

if (existing) {
  throw new NonRetriableError("Paper already exists");
}
```

### 3. Small, Focused Steps
Break work into discrete steps with `step.run()`. Each step shows input/output in Inngest UI, making debugging easy.

### 4. Simple Until Proven Necessary
Don't add complexity for hypothetical needs. Build minimal version, add features when actually needed.

### 5. Evidence-Based Decisions
Use actual data to guide feature decisions, not assumptions.

---

## Common Operations

### Trigger Search Manually
```bash
curl -X POST http://localhost:3000/api/trigger-search
```

### Check Recent Papers (SQL)
```sql
SELECT 
  p.title,
  p.publication_date,
  s.summary
FROM papers p
LEFT JOIN summaries s ON s.paper_id = p.id
ORDER BY p.created_at DESC
LIMIT 10;
```

### Find Papers Without Summaries
```sql
SELECT 
  p.pubmed_id,
  p.title
FROM papers p
LEFT JOIN summaries s ON s.paper_id = p.id
WHERE s.id IS NULL;
```

---

## Environment Variables

Required in `.env.local` and Vercel:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...  # Service role key (admin)

# Inngest
INNGEST_EVENT_KEY=xxx
INNGEST_SIGNING_KEY=xxx

# LLMs
GEMINI_API_KEY=xxx
GROQ_API_KEY=xxx  # Phase 2+
```

**Critical:** Always use `SUPABASE_SERVICE_KEY` (not anon key) for server-side operations.

---

## Development Workflow

### Local Development
```bash
# Terminal 1: Inngest Dev Server
npx inngest-cli@latest dev

# Terminal 2: Next.js
npm run dev

# Inngest UI: http://localhost:8288
```

### Debugging
1. Check Inngest Dev UI at http://localhost:8288
2. Click function run to see all steps
3. Each `step.run()` shows input/output
4. Errors show full stack trace

### Deployment
```bash
vercel --prod
```
Functions automatically sync to Inngest cloud.

---

## When Helping With Code

### Always:
1. **Use `step.run()` for operations that could fail** - and explain why this matters for cost (re-running expensive LLM calls)
2. **Check for duplicates before processing** - and explain why idempotency is critical for event-driven systems
3. **Handle Supabase errors explicitly** - and show what could go wrong if we don't
4. **Use TypeScript types consistently** - and explain how this prevents bugs in agent systems
5. **Keep functions focused and small** - and explain the debugging benefits

### Never:
1. **Use `any` type** - erodes type safety that's critical when data flows through multiple steps
2. **Ignore database errors** - silent failures are worse than loud ones in production
3. **Put expensive operations (LLM calls) in retry loops without steps** - explain the cost implications
4. **Use browser storage APIs (localStorage, sessionStorage)** - not supported in artifacts, explain why
5. **Make assumptions about data** - validate inputs, and explain where data validation matters most

### Prefer:
1. **Separate steps over one big step** - explain when this overhead is worth it
2. **Event-driven over direct calls** - explain the benefits and when direct calls are actually better
3. **Explicit over implicit** - explain how this helps when debugging complex workflows
4. **Simple over clever** - explain when "clever" is justified (hint: rarely)

### Teaching in Code Reviews

When suggesting changes, use this format:

```typescript
// Current approach
await step.run("process-all", async () => {
  const paper = await storePaper();
  const summary = await summarize(paper);
  await storeSummary(summary);
});

// Suggested approach
const paper = await step.run("store-paper", () => storePaper());
const summary = await step.run("summarize", () => summarize(paper));
await step.run("store-summary", () => storeSummary(summary));

/* Why this matters:
 * 
 * In the first version, if storing the summary fails, Inngest will retry
 * the entire step - including the expensive LLM call. At $0.01-0.10 per
 * summarization, a few failed retries could cost real money.
 * 
 * In the second version, each step is durable. If "store-summary" fails,
 * only that step retries. The LLM call already succeeded and won't re-run.
 * 
 * This is a key pattern in agent systems where operations have different
 * costs (cheap DB writes vs. expensive LLM calls). Always isolate expensive
 * operations in their own steps.
 * 
 * Trade-off: More verbose code, but the cost savings and debugging clarity
 * are worth it in production.
 */
```

### Architectural Commentary

For significant code changes, include an "Architecture Note" that explains:

**Example:**
```
Architecture Note: Event-Driven vs Sequential Processing

We're using an event-driven approach where each paper emits an event
that triggers its own summarization function.

Alternatives considered:
1. Sequential processing (PoC approach)
   - Simpler to reason about
   - But: slow, no parallelization, one failure blocks all

2. Promise.all() batch processing
   - Faster than sequential
   - But: all-or-nothing, hard to retry individual failures
   
3. Event-driven (current choice)
   - Natural parallelization (10-50 papers at once)
   - Individual retry logic per paper
   - Built-in rate limiting via Inngest
   - Each paper's progress is tracked separately
   - Trade-off: More files, harder to trace execution flow

We chose #3 because the benefits (parallelization, retries, observability)
outweigh the complexity. This pattern is common in agent systems where you
have many independent units of work that can fail independently.

When to reconsider: If we were only processing 5-10 papers total, sequential
would be simpler and good enough.
```

---

## Common Tasks

### Adding a New Search Term
Update `search-papers.ts`:
```typescript
const searchTerms = [
  "ME/CFS treatment",
  "chronic fatigue syndrome pathophysiology",
  "post-exertional malaise mechanism"
];
```

### Adding LLM Provider Fallback
Create `lib/llm-providers.ts`:
```typescript
const providers = [
  { name: 'gemini', summarize: summarizeWithGemini },
  { name: 'groq', summarize: summarizeWithGroq }
];

for (const provider of providers) {
  try {
    return await provider.summarize(title, abstract);
  } catch (error) {
    console.warn(`${provider.name} failed, trying next`);
    continue;
  }
}
```

### Improving Prompts
Edit `lib/llm.ts`:
```typescript
const prompt = `You are a medical research summarizer specializing in ME/CFS.

Analyze this paper and provide:
1. A 2-3 sentence summary of main findings
2. 3-5 key bullet points

Title: ${title}
Abstract: ${abstract}

Return as JSON:
{
  "summary": "...",
  "key_findings": ["...", "..."]
}`;
```

---

## Troubleshooting Quick Reference

### Functions Not Appearing
- Check `INNGEST_SIGNING_KEY` is correct
- Verify `route.ts` exports GET, POST, PUT
- Redeploy

### No Papers Returned
- Test PubMed directly
- Try broader search term
- Check date range

### Database Errors
- Verify using service key (not anon key)
- Check tables exist
- Look at Supabase logs

### Rate Limits
- Gemini: 15/min, 1500/day
- Groq: 30/min, 14,400/day
- Add provider fallback

---

## Deployment Checklist

- [ ] All environment variables set in Vercel
- [ ] Database tables created in Supabase
- [ ] Inngest connected to production URL
- [ ] Cron schedule configured (MVP+)
- [ ] Test manual trigger works
- [ ] Verify papers are being stored

---

## Learning Resources

- **Inngest Docs:** https://www.inngest.com/docs
- **Supabase Docs:** https://supabase.com/docs
- **PubMed API:** https://www.ncbi.nlm.nih.gov/books/NBK25501/

---

## Project-Specific Context

### Why Inngest?
- Automatic retries with exponential backoff
- Durable execution (survives crashes)
- Beautiful debugging UI
- Event-driven = natural parallelization
- Low maintenance

### Why Event-Driven?
- Each paper processes independently
- Natural parallelization (10-50 papers at once)
- Automatic rate limiting via Inngest
- Can replay failed events
- Idempotent by design

### Why Supabase?
- PostgreSQL with free tier
- Built-in auth (Phase 5)
- Real-time subscriptions (future)
- Row Level Security (Phase 5)
- Easy to query

## Orchestration Patterns (Teaching Reference)

This project uses **event-driven orchestration**. Here are alternative patterns and when to use each:

### 1. Sequential (PoC Pattern)
```typescript
for (const paper of papers) {
  await processPaper(paper);
}
```
**When to use:**
- Prototyping/validation
- <20 items to process
- Order matters
- Simple debugging needs

**Avoid when:**
- Need speed (>20 items)
- Operations can fail independently
- Want parallel processing

---

### 2. Promise.all Batch
```typescript
await Promise.all(
  papers.map(paper => processPaper(paper))
);
```
**When to use:**
- Need speed with simple code
- All operations similar cost
- All-or-nothing acceptable
- Short-lived operations

**Avoid when:**
- Need individual retry logic
- Operations have different costs
- Want to track individual progress

---

### 3. Event-Driven (Current Pattern)
```typescript
// Emit events
papers.forEach(paper => 
  inngest.send({ name: "paper.found", data: paper })
);

// Each triggers separate function
inngest.createFunction(
  { id: "process-paper" },
  { event: "paper.found" },
  async ({ event }) => { ... }
);
```
**When to use:**
- Need parallelization + individual retries
- Operations can fail independently
- Want observability per item
- Expensive operations (LLM calls)
- Production systems

**Avoid when:**
- Very simple use case (<10 items)
- Need strict ordering
- Team unfamiliar with events

**Trade-offs:**
- ✅ Pro: Best reliability, observability, retries
- ❌ Con: More files, harder to trace flow
- ❌ Con: Learning curve for event thinking

---

### 4. Queue-Based (Alternative Not Used)
```typescript
// Using BullMQ or similar
await queue.add('process-paper', { paper });

// Worker processes queue
worker.process('process-paper', async (job) => {
  await processPaper(job.data.paper);
});
```
**When to use:**
- Need priority queues
- Want rate limiting control
- Need queue inspection
- Complex workflows

**Avoid when:**
- Simpler patterns work
- Don't need priority
- Want less infrastructure

**Why we didn't use this:**
- Inngest provides queuing + more
- Less infrastructure to maintain
- Better observability UI
- Queue without queue complexity

---

### 5. Workflow Engine (e.g., Temporal)
```typescript
// Define workflow
async function researchWorkflow(papers) {
  for (const paper of papers) {
    await activities.processPaper(paper);
  }
}
```
**When to use:**
- Very complex multi-step workflows
- Need workflow versioning
- Long-running workflows (days/weeks)
- Need to pause/resume

**Avoid when:**
- Simple parallel processing
- Don't need versioning
- Short workflows (<1 hour)

**Why we didn't use this:**
- Overkill for our use case
- More complex setup
- Higher learning curve
- Inngest sufficient

---

### 6. Direct Function Calls (Synchronous)
```typescript
app.post('/api/process', async (req, res) => {
  const papers = await fetchPapers();
  for (const paper of papers) {
    await processPaper(paper);
  }
  res.json({ done: true });
});
```
**When to use:**
- NEVER for long-running processes
- Only for <30 second operations
- Simple CRUD operations

**Avoid when:**
- Operation takes >30 seconds
- Could hit API timeouts
- Need retry logic
- Process many items

**Why we didn't use this:**
- API timeouts (Vercel: 60s max)
- No retry logic
- No observability
- Not durable

---

### Pattern Selection Framework

Ask these questions:

1. **How many items?**
   - <10: Sequential fine
   - 10-100: Event-driven or Promise.all
   - 100+: Event-driven or queue

2. **Can operations fail independently?**
   - Yes: Event-driven or queue
   - No: Sequential or Promise.all

3. **Are operations expensive (LLM calls)?**
   - Yes: Event-driven (need per-item retries)
   - No: Simpler patterns fine

4. **Need observability?**
   - Yes: Event-driven or queue
   - No: Simpler patterns fine

5. **Team familiarity?**
   - Event-driven: Needs learning
   - Sequential: Everyone knows
   - Workflow engines: High learning curve

**For this project:**
- ✅ 50+ papers (need parallelization)
- ✅ Operations fail independently (PubMed, LLM, DB)
- ✅ Expensive operations (LLM calls)
- ✅ Need observability (debugging production)
- ✅ Learning event-driven is a goal

→ **Event-driven with Inngest is the right choice**

---

## Current Priorities

### PoC Phase
- Validate LLM summary quality
- Prove the concept works
- Keep it simple (one function)

### MVP Phase
- Add automation (cron)
- Event-driven architecture
- Deduplication
- Production reliability

### Phase 2+
- Provider fallback
- Backfill historical data
- Better error handling

---

## Code Review Focus

When reviewing code, check:
1. Are expensive operations wrapped in `step.run()`?
2. Is deduplication handled?
3. Are errors handled properly?
4. Are types explicit?
5. Is it simple and maintainable?

---

## Success Criteria

### PoC
- 10 papers processed
- Summaries are readable
- No manual intervention needed

### MVP
- Runs weekly automatically
- 50+ papers per week
- Cost stays $0
- No silent failures

---

**Remember:** Start simple, validate, then build more only if valuable. Each phase is optional - stop when you have what you need.

---

## Agent Patterns in This Project

This project demonstrates several key agent/LLM system patterns:

### 1. Tool-Based Architecture (Phase 4)
When we add the MCP server, we're implementing **tool-based agent architecture**:

```typescript
// Agent (Claude) calls tools based on user query
tools = [
  {
    name: "search_treatments",
    description: "Find treatment studies by symptom and outcome",
    parameters: { symptom: string, outcome?: string }
  },
  {
    name: "compare_treatments", 
    description: "Compare outcomes between two treatments",
    parameters: { treatment_a: string, treatment_b: string }
  }
]
```

**Key principles:**
- **Clear descriptions:** Agent needs to understand when to use each tool
- **Structured parameters:** Type-safe inputs prevent errors
- **Composable:** Tools can be chained for complex queries
- **Stateless:** Each tool call is independent

**Teaching moment:**
The difference between "write a function" and "design an agent tool":
- Function: Optimized for code calling code
- Agent tool: Optimized for LLM understanding and choosing

---

### 2. Prompt Engineering for Structured Output
Our LLM calls use **structured output** pattern:

```typescript
const prompt = `Analyze this paper and provide:
1. A 2-3 sentence summary
2. 3-5 key findings

Return as JSON:
{
  "summary": "...",
  "key_findings": ["...", "..."]
}`;

// Then parse and validate
const parsed = JSON.parse(response);
if (!parsed.summary || !Array.isArray(parsed.key_findings)) {
  throw new Error('Invalid format');
}
```

**Why this matters:**
- Downstream code expects structure
- Validation catches LLM mistakes early
- Easier to store in database
- Enables programmatic use of results

**Common mistakes:**
- Trusting LLM output without validation
- Not specifying output format clearly
- Parsing natural language when JSON is better

---

### 3. Retrieval-Augmented Generation (RAG) Pattern
Phase 4 MCP server implements RAG:

```typescript
// 1. Retrieve relevant papers from database
const papers = await searchPapers(query);

// 2. Augment: Add context to prompt
const prompt = `Based on these research papers:
${papers.map(p => `- ${p.title}: ${p.summary}`).join('\n')}

Answer: ${userQuestion}`;

// 3. Generate: LLM synthesizes answer
const answer = await llm.complete(prompt);
```

**Teaching moment:**
RAG vs. fine-tuning vs. prompting:
- **Fine-tuning:** Expensive, static knowledge, for style/format
- **RAG:** Cheap, dynamic knowledge, for facts/data
- **Prompting:** Cheapest, for reasoning/tasks

For research aggregation: **RAG is correct choice** because:
- Knowledge changes frequently (new papers weekly)
- Need citations (which papers support answer?)
- Can update data without retraining
- Cost-effective at our scale

---

### 4. Multi-Step Reasoning with Checkpoints
Our `step.run()` pattern enables **checkpointed reasoning**:

```typescript
// Each step is a "thought" that's preserved
const context = await step.run("gather-context", () => 
  fetchRelevantPapers(query)
);

const analysis = await step.run("analyze", () =>
  analyzePapers(context)
);

const synthesis = await step.run("synthesize", () =>
  synthesizeAnswer(analysis)
);
```

**Why checkpoints matter:**
- Can inspect intermediate results
- Failed steps retry without redoing work
- Natural for reasoning: gather → analyze → synthesize
- Mirrors how humans break down problems

**Agent design principle:**
Break complex reasoning into discrete, inspectable steps rather than one big "think hard" prompt.

---

### 5. Provider Abstraction for Reliability
Phase 2 adds **LLM provider fallback**:

```typescript
const providers = [
  { name: 'gemini', cost: 'free', speed: 'fast' },
  { name: 'groq', cost: 'free', speed: 'faster' },
  { name: 'claude', cost: 'paid', speed: 'medium', quality: 'best' }
];

for (const provider of providers) {
  try {
    return await provider.summarize(paper);
  } catch (error) {
    if (error.isRateLimit || error.isServerError) {
      continue; // Try next provider
    }
    throw error; // Real error, don't retry
  }
}
```

**Agent system consideration:**
Unlike traditional APIs, LLMs have:
- Variable availability (rate limits, outages)
- Quality differences (some better at reasoning, some at summarization)
- Cost differences (free vs. paid tiers)

**Design for this reality:**
- Abstract provider interface
- Fallback chains
- Track which provider succeeded (for quality analysis)
- Don't assume one provider = always available

---

### 6. Idempotency in Agent Systems
Agents might retry operations, so **idempotency is critical**:

```typescript
// Bad: Not idempotent
async function processPaper(paper) {
  await storePaper(paper);  // Might store duplicate
  await generateSummary(paper);  // Expensive!
}

// Good: Idempotent
async function processPaper(paper) {
  const existing = await checkExists(paper.id);
  if (existing) {
    return existing;  // Already processed
  }
  
  const stored = await storePaper(paper);
  const summary = await generateSummary(paper);
  return { stored, summary };
}
```

**Why this matters more for agents:**
- Agents might retry same operation
- User might rephrase same request
- Background jobs might run twice
- Network issues cause duplicate calls

**Make everything idempotent by default.**

---

### 7. Observable Agent Behavior
Inngest UI provides **observability** critical for agent debugging:

```
Function Run: summarize-paper
├─ Step: check-duplicate (0.2s) ✓
├─ Step: store-paper (0.5s) ✓
├─ Step: generate-summary (3.2s) ✓
│  └─ Input: { title: "...", abstract: "..." }
│  └─ Output: { summary: "...", findings: [...] }
└─ Step: store-summary (0.3s) ✓
```

**Agent systems need this because:**
- LLM calls are non-deterministic (same input ≠ same output)
- Need to see what LLM actually returned
- Need to replay with exact same inputs
- Need to understand which step in reasoning failed

**Design principle:**
Build observability in from the start, not bolted on later.

---

### When Discussing Agent Patterns

Always address:
1. **Why this pattern?** (not just what)
2. **What problems does it solve?** (concrete examples)
3. **What are the alternatives?** (and trade-offs)
4. **When would you choose differently?** (edge cases)
5. **How does this connect to other patterns?** (building blocks)

Example response format:
```
"For multi-step reasoning, we use step.run() to checkpoint each step.

This solves:
- Expensive LLM calls re-running on failure
- Hard to debug what went wrong mid-reasoning
- Can't replay just the failed part

Alternatives:
1. One big LLM call (simpler, but expensive to retry)
2. Chain-of-thought in prompt (cheaper, but no observability)
3. State machine (more control, but more code)

We chose step.run() because it balances simplicity with observability.

You'd choose differently if:
- Very simple task (one LLM call sufficient)
- Need complex branching (state machine better)
- Running locally (observability less critical)

This connects to:
- RAG pattern (each retrieval is a step)
- Tool calling (each tool call is a step)
- Error recovery (retry just failed step)
"
```
