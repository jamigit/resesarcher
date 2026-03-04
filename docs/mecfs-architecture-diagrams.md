# ME/CFS Research Pipeline - Architecture Diagrams

This document shows the architecture evolution from proof of concept to full production system.

---

## Proof of Concept (90 minutes)

**Goal:** Validate the concept - can we automatically summarize research papers?

```mermaid
graph TD
    A[Manual Trigger<br/>Click 'Run' in Inngest UI] --> B[Inngest Function:<br/>process-papers]
    B --> C[Step 1: Fetch Papers<br/>PubMed API → 10 papers]
    C --> D[Step 2: For Each Paper]
    D --> E[2a: Store Paper<br/>Supabase INSERT]
    E --> F[2b: Generate Summary<br/>Gemini API]
    F --> G[2c: Store Summary<br/>Supabase INSERT]
    G --> H{More papers?}
    H -->|Yes| D
    H -->|No| I[Complete<br/>10 papers processed]
    
    style A fill:#e1f5ff
    style B fill:#fff4e6
    style I fill:#e7f5e7
```

**Components:**
- **1 Inngest Function** - Does everything sequentially
- **PubMed API** - Free, no auth required
- **Gemini API** - Free tier (15/min, 1500/day)
- **Supabase** - Free tier (500MB database)

**Data Flow:**
1. Manual trigger
2. Fetch 10 papers from PubMed
3. For each paper: store → summarize → store summary
4. Done

**Limitations:**
- Manual trigger only (no automation)
- Sequential processing (slow for many papers)
- No deduplication checks
- No error recovery beyond Inngest auto-retry

---

## MVP - Event-Driven (4-6 hours)

**Goal:** Production-ready automation with weekly updates

```mermaid
graph TD
    A[Weekly Cron<br/>Every Monday 9am UTC] --> B[Function: search-papers]
    B --> C[Fetch from PubMed<br/>50 papers/week]
    C --> D[Emit Events<br/>1 per paper]
    D --> E1[Event: paper.found]
    D --> E2[Event: paper.found]
    D --> E3[Event: paper.found]
    D --> E4[Event: paper.found ...]
    
    E1 --> F1[Function: summarize-paper]
    E2 --> F2[Function: summarize-paper]
    E3 --> F3[Function: summarize-paper]
    E4 --> F4[Function: summarize-paper ...]
    
    F1 --> G1[Check Duplicate]
    G1 -->|New| H1[Store Paper]
    G1 -->|Exists| I1[Skip]
    H1 --> J1[Summarize]
    J1 --> K1[Store Summary]
    
    style A fill:#e1f5ff
    style D fill:#fff4e6
    style K1 fill:#e7f5e7
```

**Components:**
- **2 Inngest Functions**
  - `search-papers` - Weekly cron trigger
  - `summarize-paper` - Event-driven, runs per paper
- **Event System** - Natural parallelization
- **Deduplication** - Check before processing

**Data Flow:**
1. Cron triggers search every Monday
2. Search emits event per paper (50 events)
3. Each event triggers summarization function
4. Functions run in parallel (rate-limited)
5. Papers + summaries stored

**Benefits over PoC:**
- ✅ Automated (no manual intervention)
- ✅ Parallel processing (faster)
- ✅ Deduplication (no duplicate work)
- ✅ Idempotent (can replay events safely)

---

## Phase 2 - Robustness (Week 3-4)

**Goal:** Handle errors gracefully, scale to 1000s of papers

```mermaid
graph TD
    A[Cron: Weekly Search<br/>OR Backfill Trigger] --> B[search-papers]
    B --> C{Search Source}
    C -->|Rotate| D1[Term: ME/CFS treatment]
    C -->|Rotate| D2[Term: CFS pathophysiology]
    C -->|Rotate| D3[Term: PEM mechanisms]
    
    D1 --> E[Fetch Papers]
    D2 --> E
    D3 --> E
    
    E --> F[Emit Events]
    F --> G[paper.found]
    
    G --> H[summarize-paper]
    H --> I[Check Duplicate]
    I -->|Exists| J[NonRetriableError<br/>Skip]
    I -->|New| K[Store Paper]
    
    K --> L{Try Summarize}
    L -->|Try 1| M1[Gemini API]
    M1 -->|Rate Limit| L
    L -->|Try 2| M2[Groq API]
    M2 -->|Rate Limit| L
    L -->|Try 3| M3[Claude API]
    M3 -->|Success| N[Store Summary]
    M3 -->|Fail| O[Inngest Retry]
    O --> L
    
    style J fill:#ffe6e6
    style N fill:#e7f5e7
```

**New Components:**
- **Rotating Search Terms** - Broader coverage
- **LLM Provider Fallback**
  - Primary: Gemini (free)
  - Fallback: Groq (free)
  - Last resort: Claude (paid)
- **Backfill Function** - Process historical papers
- **Error Categorization**
  - NonRetriableError - Don't retry (duplicates)
  - RetriableError - Auto-retry (rate limits, network)

**Data Flow:**
1. Different search term each week
2. Provider rotation on rate limits
3. Automatic retries with backoff
4. Checkpoint progress for backfill

**Benefits:**
- ✅ Survives rate limits
- ✅ Broader paper coverage
- ✅ Historical data processing
- ✅ Better error recovery

---

## Phase 3 - Quality & Structure (Week 5-8)

**Goal:** Structured, searchable knowledge base

```mermaid
graph TD
    A[paper.found Event] --> B[summarize-paper]
    B --> C[Store Paper]
    C --> D{Classify Paper}
    
    D -->|Treatment Study| E1[Extract Treatment Data]
    D -->|Mechanistic Study| E2[Extract Mechanism Data]
    
    E1 --> F1[Tags:<br/>- Treatment type<br/>- Outcome<br/>- Symptoms]
    E2 --> F2[Tags:<br/>- System<br/>- Mechanism<br/>- Biomarkers]
    
    F1 --> G[Generate Summary<br/>with LLM]
    F2 --> G
    
    G --> H[Structured Output:<br/>JSON with fields]
    H --> I[Store Summary<br/>+ Classification<br/>+ Tags]
    
    I --> J[(Database)]
    J --> K[Papers Table]
    J --> L[Summaries Table]
    J --> M[Tags Table]
    J --> N[Paper_Tags Junction]
    
    style D fill:#fff4e6
    style H fill:#e1f5ff
    style I fill:#e7f5e7
```

**Database Schema Evolution:**

```mermaid
erDiagram
    PAPERS ||--|| SUMMARIES : has
    PAPERS ||--o{ PAPER_TAGS : has
    TAGS ||--o{ PAPER_TAGS : referenced_by
    
    PAPERS {
        uuid id PK
        text pubmed_id UK
        text title
        text abstract
        text classification
        date publication_date
    }
    
    SUMMARIES {
        uuid id PK
        uuid paper_id FK
        text summary
        text[] key_findings
        text llm_provider
    }
    
    TAGS {
        uuid id PK
        text name UK
        text category
        text normalized_name
    }
    
    PAPER_TAGS {
        uuid paper_id FK
        uuid tag_id FK
    }
```

**New Components:**
- **Classification LLM Call** - Treatment vs Mechanistic
- **Tag Extraction** - Structured data from abstracts
- **Tag Normalization** - Standardize names
- **Enhanced Prompts** - Extract specific fields

**Benefits:**
- ✅ Searchable by treatment/outcome/mechanism
- ✅ Can compare treatments
- ✅ Can identify research trends
- ✅ Structured data for analysis

---

## Phase 4 - Intelligent Querying (Week 9-12)

**Goal:** Natural language access via MCP server

```mermaid
graph TD
    A[User Query:<br/>'Compare CoQ10 vs LDN for fatigue'] --> B[Claude.ai<br/>or Cursor IDE]
    
    B --> C{MCP Protocol}
    C --> D[MCP Server<br/>FastMCP/TypeScript]
    
    D --> E{Route to Tool}
    
    E -->|search_treatments| F1[Query Supabase<br/>Filter: treatment + outcome]
    E -->|compare_treatments| F2[Query Supabase<br/>Get both treatments]
    E -->|summarize_topic| F3[Query Supabase<br/>Get related papers]
    
    F1 --> G1[Return Results<br/>with citations]
    F2 --> G2[Synthesize with LLM<br/>Compare outcomes]
    F3 --> G3[Synthesize with LLM<br/>Multi-paper summary]
    
    G1 --> H[Response to Claude]
    G2 --> H
    G3 --> H
    
    H --> I[Claude responds<br/>with natural language<br/>+ PubMed citations]
    
    style A fill:#e1f5ff
    style D fill:#fff4e6
    style I fill:#e7f5e7
```

**MCP Tools Architecture:**

```mermaid
graph LR
    A[MCP Server] --> B[Search Tools]
    A --> C[Synthesis Tools]
    A --> D[Meta Tools]
    
    B --> B1[search_treatments<br/>symptom, outcome]
    B --> B2[search_mechanisms<br/>system, biomarker]
    B --> B3[get_paper_details<br/>pubmed_id]
    
    C --> C1[compare_treatments<br/>treatment_a, treatment_b]
    C --> C2[summarize_topic<br/>topic, max_papers]
    C --> C3[identify_gaps<br/>research_area]
    
    D --> D1[get_treatment_categories]
    D --> D2[get_biomarkers]
    D --> D3[get_research_trends]
    
    style A fill:#fff4e6
    style B fill:#e1f5ff
    style C fill:#ffe6f0
    style D fill:#f0f0f0
```

**Components:**
- **MCP Server** - SSE endpoint
- **Tool Implementations** - TypeScript/Python functions
- **Database Queries** - Complex SQL with filters
- **LLM Synthesis** - For multi-paper questions

**Usage Flow:**
1. User asks question in Claude
2. Claude decides which tool(s) to call
3. MCP server queries database
4. Results returned with citations
5. Claude synthesizes natural language response

**Benefits:**
- ✅ Natural language queries
- ✅ Multi-step reasoning
- ✅ Comparison across papers
- ✅ Accessible from any MCP client

---

## Phase 5 - Community Platform (Month 4+)

**Goal:** Public access and community features

```mermaid
graph TD
    A[Users] --> B{Access Method}
    
    B -->|Web Browser| C[Next.js Web UI]
    B -->|Claude.ai| D[Public MCP Server]
    B -->|Cursor/IDE| D
    B -->|API| E[REST API]
    
    C --> F[Search Interface]
    C --> G[Browse Papers]
    C --> H[View Summaries]
    C --> I[Export Citations]
    
    D --> J[MCP Tools]
    J --> J1[search_treatments]
    J --> J2[compare_treatments]
    J --> J3[summarize_topic]
    
    E --> K[GET /papers]
    E --> L[GET /summaries]
    E --> M[POST /search]
    
    F --> N[(Supabase)]
    G --> N
    H --> N
    J --> N
    K --> N
    L --> N
    M --> N
    
    N --> O[Rate Limiting<br/>Per IP/API Key]
    
    style A fill:#e1f5ff
    style N fill:#fff4e6
    style O fill:#ffe6e6
```

**Public Interface Architecture:**

```mermaid
graph TD
    A[Public Traffic] --> B[Vercel Edge Network]
    B --> C{Route}
    
    C -->|/| D[Web UI<br/>Next.js Pages]
    C -->|/api/papers| E[REST API<br/>Rate Limited]
    C -->|/api/mcp| F[MCP Server<br/>SSE Endpoint]
    
    D --> G[Search Page]
    D --> H[Browse Page]
    D --> I[Paper Detail Page]
    D --> J[About/FAQ]
    
    E --> K[IP Rate Limiter<br/>100 req/hour]
    F --> L[API Key Required<br/>1000 req/day]
    
    K --> M[(Supabase)]
    L --> M
    
    M --> N[RLS Policies<br/>Public read-only]
    
    style B fill:#e1f5ff
    style K fill:#ffe6e6
    style L fill:#ffe6e6
    style N fill:#fff4e6
```

**Components:**
- **Web UI** - Search, browse, export
- **Public MCP Server** - API key required
- **REST API** - Simple queries
- **Rate Limiting** - Prevent abuse
- **RLS Policies** - Database security

**Security:**
```mermaid
graph LR
    A[Anonymous User] --> B{Access Level}
    
    B -->|Public| C[Read Papers<br/>Read Summaries<br/>Search]
    B -->|With API Key| D[MCP Tools<br/>Higher Limits<br/>Complex Queries]
    B -->|Authenticated| E[Save Searches<br/>Annotations<br/>Personal Notes]
    
    C --> F[RLS: Public Read]
    D --> G[Rate Limit: 1000/day]
    E --> H[RLS: User-specific]
    
    style A fill:#e1f5ff
    style F fill:#e7f5e7
    style G fill:#fff4e6
    style H fill:#ffe6f0
```

---

## Complete System Architecture (All Phases)

```mermaid
graph TB
    subgraph "Data Ingestion"
        A1[Weekly Cron] --> B1[search-papers]
        A2[Backfill Trigger] --> B2[backfill-papers]
        B1 --> C[PubMed API]
        B2 --> C
        C --> D[paper.found Events]
    end
    
    subgraph "Processing Pipeline"
        D --> E[summarize-paper Function]
        E --> F{Provider Selection}
        F -->|Primary| G1[Gemini]
        F -->|Fallback| G2[Groq]
        F -->|Last Resort| G3[Claude]
        G1 --> H[Classification]
        G2 --> H
        G3 --> H
        H --> I[Tag Extraction]
        I --> J[Store All Data]
    end
    
    subgraph "Data Storage"
        J --> K[(Supabase PostgreSQL)]
        K --> K1[Papers Table]
        K --> K2[Summaries Table]
        K --> K3[Tags Table]
        K --> K4[Paper_Tags Table]
    end
    
    subgraph "Access Layer"
        K --> L1[Web UI<br/>Next.js]
        K --> L2[MCP Server<br/>SSE]
        K --> L3[REST API]
    end
    
    subgraph "Clients"
        L1 --> M1[Web Browsers]
        L2 --> M2[Claude.ai]
        L2 --> M3[Cursor IDE]
        L3 --> M4[Custom Apps]
    end
    
    style D fill:#fff4e6
    style J fill:#e7f5e7
    style K fill:#e1f5ff
```

---

## Technology Stack Overview

```mermaid
graph LR
    subgraph "Frontend"
        A1[Next.js 14+]
        A2[React 18]
        A3[Tailwind CSS]
    end
    
    subgraph "Backend"
        B1[Inngest<br/>Orchestration]
        B2[Vercel<br/>Hosting]
        B3[FastMCP<br/>or MCP SDK]
    end
    
    subgraph "Data"
        C1[Supabase<br/>PostgreSQL]
        C2[Full-text Search<br/>pg_trgm]
    end
    
    subgraph "External APIs"
        D1[PubMed E-utilities<br/>Free, no auth]
        D2[Gemini 2.0 Flash<br/>Free tier]
        D3[Groq<br/>Free tier]
    end
    
    A1 --> B2
    A2 --> A1
    A3 --> A1
    
    B1 --> B2
    B3 --> B2
    
    B1 --> C1
    B1 --> D1
    B1 --> D2
    B1 --> D3
    
    style B1 fill:#fff4e6
    style C1 fill:#e1f5ff
    style D1 fill:#e7f5e7
```

---

## Migration Path

```mermaid
graph TD
    A[Proof of Concept<br/>90 minutes<br/>6 files] -->|Summaries good?| B{Decision}
    
    B -->|Yes| C[Add Cron + Dedup<br/>+20 minutes]
    C --> D[MVP Complete<br/>Weekly automation]
    
    D --> E{Need more features?}
    E -->|Yes| F[Phase 2: Robustness<br/>Provider rotation<br/>Backfill]
    
    F --> G{Need structure?}
    G -->|Yes| H[Phase 3: Structure<br/>Classification<br/>Tags]
    
    H --> I{Need querying?}
    I -->|Yes| J[Phase 4: MCP<br/>Natural language access]
    
    J --> K{Share publicly?}
    K -->|Yes| L[Phase 5: Community<br/>Web UI<br/>Public access]
    
    B -->|No| M[Iterate prompts<br/>Try different LLM]
    M --> N{Fixed?}
    N -->|Yes| C
    N -->|No| O[Stop<br/>Concept not viable]
    
    style A fill:#e1f5ff
    style D fill:#e7f5e7
    style L fill:#ffe6f0
    style O fill:#ffe6e6
```

---

## Deployment Architecture

```mermaid
graph TD
    subgraph "Development"
        A1[Local Machine]
        A2[Inngest Dev Server<br/>localhost:8288]
        A3[Next.js Dev<br/>localhost:3000]
    end
    
    subgraph "Production"
        B1[GitHub Repo]
        B1 --> B2[Vercel<br/>Auto-deploy]
        B2 --> B3[Edge Network<br/>Global CDN]
    end
    
    subgraph "Services"
        C1[Inngest Cloud<br/>Function execution]
        C2[Supabase Cloud<br/>Database]
    end
    
    subgraph "External"
        D1[PubMed]
        D2[LLM APIs]
    end
    
    A1 --> A2
    A1 --> A3
    A2 --> A3
    
    B3 --> C1
    B3 --> C2
    C1 --> C2
    
    C1 --> D1
    C1 --> D2
    
    style B2 fill:#e1f5ff
    style C1 fill:#fff4e6
    style C2 fill:#e7f5e7
```

---

## Data Flow - Paper Processing

```mermaid
sequenceDiagram
    participant Cron
    participant Search as search-papers
    participant PubMed
    participant Inngest
    participant Summarize as summarize-paper
    participant LLM as Gemini/Groq
    participant DB as Supabase
    
    Cron->>Search: Trigger (Monday 9am)
    Search->>PubMed: Search for papers
    PubMed-->>Search: Return 50 papers
    
    loop For each paper
        Search->>Inngest: Emit paper.found event
    end
    
    Inngest->>Summarize: Trigger (parallel)
    Summarize->>DB: Check if exists
    DB-->>Summarize: Not found
    
    Summarize->>DB: Insert paper
    Summarize->>LLM: Summarize abstract
    LLM-->>Summarize: Return summary
    Summarize->>DB: Insert summary
    
    Note over Summarize,DB: Process repeats<br/>for each paper<br/>in parallel
```

---

## Error Recovery Flow

```mermaid
stateDiagram-v2
    [*] --> Processing: paper.found event
    
    Processing --> CheckDuplicate
    CheckDuplicate --> Duplicate: Already exists
    CheckDuplicate --> StorePaper: New paper
    
    Duplicate --> [*]: Skip (NonRetriableError)
    
    StorePaper --> Summarize
    
    Summarize --> TryGemini
    TryGemini --> Success: 200 OK
    TryGemini --> TryGroq: 429 Rate Limit
    
    TryGroq --> Success: 200 OK
    TryGroq --> Retry: 429 Rate Limit
    
    Retry --> TryGemini: Wait & Retry
    
    Success --> StoreSummary
    StoreSummary --> [*]: Complete
    
    note right of Retry
        Inngest automatic retry
        with exponential backoff
    end note
```

---

## Comparison Matrix

| Feature | PoC | MVP | Phase 2 | Phase 3 | Phase 4 | Phase 5 |
|---------|-----|-----|---------|---------|---------|---------|
| **Time to Build** | 90 min | 4-6 hrs | +1 week | +1 week | +1 week | +1 week |
| **Automation** | Manual | Cron | Cron | Cron | Cron | Cron |
| **Processing** | Sequential | Parallel | Parallel | Parallel | Parallel | Parallel |
| **Papers/Week** | 10 | 50 | 50+ | 50+ | 50+ | 50+ |
| **Deduplication** | No | Yes | Yes | Yes | Yes | Yes |
| **LLM Fallback** | No | No | Yes | Yes | Yes | Yes |
| **Classification** | No | No | No | Yes | Yes | Yes |
| **Tags** | No | No | No | Yes | Yes | Yes |
| **Search** | SQL only | SQL only | SQL only | Advanced | Advanced | Advanced |
| **MCP Server** | No | No | No | No | Yes | Yes |
| **Web UI** | No | No | No | No | No | Yes |
| **Public Access** | No | No | No | No | No | Yes |

---

## Cost Projection

```mermaid
graph LR
    A[PoC: $0/month] -->|Add automation| B[MVP: $0/month]
    B -->|Scale up| C[Phase 2: $0-5/month]
    C -->|Add features| D[Phase 3: $0-10/month]
    D -->|MCP server| E[Phase 4: $5-15/month]
    E -->|Public access| F[Phase 5: $10-50/month]
    
    style A fill:#e7f5e7
    style B fill:#e7f5e7
    style C fill:#fff4e6
    style F fill:#ffe6e6
```

**Free tiers (as of 2024):**
- Vercel: 100GB bandwidth
- Supabase: 500MB database
- Inngest: 1000 runs/day
- Gemini: 1500 requests/day
- Groq: 14,400 requests/day

---

## Summary

**Start simple, scale as needed:**

1. **Proof of Concept (90 min)** - Validate the idea
2. **MVP (4-6 hrs)** - Automate and parallelize
3. **Phase 2 (Week 3-4)** - Handle errors, scale data
4. **Phase 3 (Week 5-8)** - Structure and search
5. **Phase 4 (Week 9-12)** - Intelligent querying
6. **Phase 5 (Month 4+)** - Public platform

Each phase is optional. Stop when you have what you need.
