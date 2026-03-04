# ME/CFS Research Pipeline - Documentation Guide

## Which Document Do I Need?

```mermaid
graph TD
    A[Start Here] --> B{What do you need?}
    
    B -->|Quick overview| C[Architecture Diagrams]
    B -->|Ready to build| D[Proof of Concept Guide]
    B -->|Understanding stages| E[Product Roadmap v2]
    B -->|Step-by-step tasks| F[Implementation Checklist v2]
    
    D --> G{PoC Complete?}
    G -->|Yes, continue| H[Implementation Guide]
    G -->|No, iterate| D
    
    H --> I{Need help?}
    I -->|Something broke| J[Troubleshooting Guide]
    I -->|Writing code| K[Coding Patterns]
    I -->|Common queries| L[API Reference]
    
    style A fill:#e1f5ff
    style D fill:#e7f5e7
    style H fill:#fff4e6
```

---

## Document Overview

### 📋 Planning & Strategy

#### **Product Roadmap v2** (`mecfs-product-roadmap-v2.md`)
**Use when:** Planning your journey from PoC to production  
**Contains:**
- Phase 0 (PoC) through Phase 5 (Community)
- Decision points at each phase
- Time and cost estimates
- Success criteria

**Start here if:** You want to understand the full path and make strategic decisions

---

#### **Architecture Diagrams** (`mecfs-architecture-diagrams.md`)
**Use when:** Understanding system design and evolution  
**Contains:**
- Visual diagrams for each phase
- Data flow diagrams
- Technology stack overview
- Comparison matrices

**Start here if:** You're a visual learner or explaining to others

---

### 🛠️ Building

#### **Proof of Concept Guide** (`mecfs-proof-of-concept.md`)
**Use when:** Building your first working version (90 minutes)  
**Contains:**
- Complete code for 6 files
- Step-by-step setup
- Testing instructions
- Decision criteria

**Start here if:** You want to validate the idea this weekend

---

#### **PoC Checklist** (`mecfs-poc-checklist.md`)
**Use when:** Following along with PoC guide  
**Contains:**
- Simple checkbox list
- Setup → Code → Test → Validate
- Troubleshooting checklist
- Quick commands

**Start here if:** You want a simple task list for PoC

---

#### **Implementation Guide** (`mecfs-implementation-guide.md`)
**Use when:** Building the full MVP (4-6 hours)  
**Contains:**
- Complete production setup
- All code files with explanations
- Local testing workflow
- Deployment steps

**Start here if:** PoC succeeded and you want automation

---

#### **Implementation Checklist v2** (`mecfs-implementation-checklist-v2.md`)
**Use when:** Tracking progress across all phases  
**Contains:**
- 113 tasks across all phases
- Clear upgrade paths
- Progress tracking
- Success criteria

**Start here if:** You want a comprehensive task tracker

---

### 🧑‍💻 Development

#### **Coding Patterns** (`claude-coding-patterns.md`)
**Use when:** Writing or reviewing code  
**Contains:**
- TypeScript conventions
- Inngest patterns
- Supabase patterns
- LLM integration patterns
- Anti-patterns to avoid

**Start here if:** You need code style guidance

---

#### **API Reference** (`claude-api-reference.md`)
**Use when:** Looking up common operations  
**Contains:**
- 30+ SQL query templates
- API endpoints and curl commands
- CLI commands for tools
- Common command sequences

**Start here if:** You need a quick reference

---

### 🐛 Support

#### **Troubleshooting Guide** (`claude-troubleshooting-guide.md`)
**Use when:** Something isn't working  
**Contains:**
- 10+ common issues with solutions
- Debugging techniques
- Error recovery procedures
- Health check commands

**Start here if:** You're stuck or seeing errors

---

#### **Project Context** (`claude-project-context.md`)
**Use when:** Uploading to Claude Project or onboarding  
**Contains:**
- High-level architecture
- Technology decisions
- Environment variables
- Development workflow
- Common operations

**Start here if:** You need context for AI assistance

---

## Usage by Role

### Solo Developer (You)

**Week 1 - Validate:**
1. Read: Product Roadmap v2 (Phase 0)
2. Build: Proof of Concept Guide
3. Use: PoC Checklist
4. Decide: Continue or stop

**Week 2 - Automate:**
1. Read: Product Roadmap v2 (Phase 1)
2. Build: Implementation Guide
3. Use: Implementation Checklist v2
4. Reference: Coding Patterns

**Ongoing:**
- Keep open: API Reference
- When stuck: Troubleshooting Guide
- When coding: Coding Patterns

---

### Collaborator / Team Member

**Onboarding:**
1. Read: Product Context
2. Review: Architecture Diagrams
3. Understand: Product Roadmap v2

**Contributing:**
1. Follow: Coding Patterns
2. Reference: API Reference
3. Track: Implementation Checklist v2

**Debugging:**
1. Check: Troubleshooting Guide
2. Run: Health checks from API Reference

---

### AI Assistant (Claude)

**Upload to Claude Project:**
1. Project Context (required)
2. Coding Patterns (required)
3. Architecture Diagrams (helpful)
4. API Reference (helpful)
5. Troubleshooting Guide (helpful)

**For coding tasks:**
- Reference: Coding Patterns
- Query: API Reference

**For architecture questions:**
- Reference: Architecture Diagrams
- Reference: Product Roadmap v2

---

## Reading Order by Goal

### Goal: Validate Idea (This Weekend)

```
1. Architecture Diagrams (10 min read)
   → Understand PoC architecture

2. Proof of Concept Guide (90 min build)
   → Build working prototype

3. PoC Checklist (follow along)
   → Track progress

Result: 10 papers summarized, decision made
```

---

### Goal: Build MVP (Next Weekend)

```
Prerequisites: PoC completed and validated

1. Product Roadmap v2 - Phase 1 (10 min read)
   → Understand what you're building

2. Implementation Guide (4-6 hrs build)
   → Build production version

3. Implementation Checklist v2 (track)
   → Check off tasks

4. Coding Patterns (reference)
   → Code quality

Result: Automated weekly pipeline
```

---

### Goal: Add Advanced Features (Month 2-3)

```
Prerequisites: MVP running smoothly

1. Product Roadmap v2 - Phases 2-5 (30 min read)
   → Understand options

2. Architecture Diagrams (20 min read)
   → See how features integrate

3. Implementation Checklist v2 (weeks)
   → Build feature by feature

4. API Reference (reference)
   → Common operations

Result: Production system with advanced features
```

---

### Goal: Debug Issues

```
When something breaks:

1. Troubleshooting Guide (start here)
   → Find common issue

2. API Reference (quick queries)
   → Check database state

3. Architecture Diagrams (if confused)
   → Understand data flow

4. Coding Patterns (if code issue)
   → Review patterns

Result: Issue resolved
```

---

### Goal: Learn Agent Patterns

```
Focus on MCP server (Phase 4):

1. Product Roadmap v2 - Phase 4 (10 min)
   → Understand goals

2. Architecture Diagrams - Phase 4 (10 min)
   → See MCP architecture

3. Implementation Checklist v2 - Phase 4 (track)
   → Build tools

4. Coding Patterns - MCP section (reference)
   → Best practices

Result: Working MCP server, agent knowledge
```

---

## Quick Reference Matrix

| Need | Read This | Time |
|------|-----------|------|
| **High-level overview** | Product Roadmap v2 | 30 min |
| **Visual architecture** | Architecture Diagrams | 20 min |
| **Build PoC** | PoC Guide + Checklist | 90 min |
| **Build MVP** | Implementation Guide | 4-6 hrs |
| **Track all tasks** | Implementation Checklist v2 | Ongoing |
| **Code guidance** | Coding Patterns | Reference |
| **SQL queries** | API Reference | Reference |
| **Fix problems** | Troubleshooting Guide | As needed |
| **Onboard AI** | Project Context | One-time |

---

## Document Relationships

```mermaid
graph TD
    A[Architecture Diagrams] --> B[Product Roadmap v2]
    B --> C{Choose Phase}
    
    C -->|Phase 0| D[PoC Guide]
    D --> E[PoC Checklist]
    
    C -->|Phase 1| F[Implementation Guide]
    
    D --> G{Success?}
    G -->|Yes| F
    G -->|No| H[Troubleshooting Guide]
    
    F --> I[Implementation Checklist v2]
    
    I --> J[Coding Patterns]
    I --> K[API Reference]
    I --> H
    
    L[Project Context] -.->|For AI| J
    L -.->|For AI| K
    L -.->|For AI| H
    
    style D fill:#e7f5e7
    style F fill:#fff4e6
    style H fill:#ffe6e6
```

---

## File Size & Complexity

| Document | Lines | Complexity | Read Time |
|----------|-------|------------|-----------|
| PoC Checklist | ~150 | Simple | 5 min |
| PoC Guide | ~800 | Medium | 20 min |
| Implementation Guide | ~1500 | Medium | 45 min |
| Product Roadmap v2 | ~1000 | Medium | 30 min |
| Architecture Diagrams | ~1200 | Low (visual) | 20 min |
| Implementation Checklist v2 | ~600 | Medium | 15 min |
| Coding Patterns | ~800 | High | 30 min |
| API Reference | ~700 | Low (lookup) | 5 min |
| Troubleshooting Guide | ~900 | Medium | 20 min |
| Project Context | ~500 | Low | 15 min |

---

## Print/Save Recommendations

### For Offline Development

**Print these:**
1. API Reference (SQL queries, commands)
2. Troubleshooting Guide (quick fixes)
3. PoC Checklist (follow along)

**Keep open in tabs:**
1. Coding Patterns
2. Implementation Guide (when building)
3. Inngest dashboard
4. Supabase dashboard

---

### For Team Sharing

**Share these:**
1. Architecture Diagrams (explain system)
2. Product Roadmap v2 (show vision)
3. Project Context (onboarding)

**Keep internal:**
1. API keys and credentials
2. Production URLs
3. Database connection strings

---

## Updates & Maintenance

### When to Update Documents

**After each phase completion:**
- [ ] Update Implementation Checklist v2 (mark complete)
- [ ] Update Product Roadmap v2 (add learnings)
- [ ] Update Architecture Diagrams (if changed)

**After finding new patterns:**
- [ ] Add to Coding Patterns
- [ ] Add to API Reference (if reusable)

**After resolving new issues:**
- [ ] Add to Troubleshooting Guide
- [ ] Update PoC Guide (if affects setup)

**Monthly:**
- [ ] Review all docs for accuracy
- [ ] Update version numbers
- [ ] Add new learnings

---

## Getting Help

### Where to Look First

```
1. Is it a common problem?
   → Troubleshooting Guide

2. Need a SQL query?
   → API Reference

3. Forgot how to do X?
   → Implementation Guide or Coding Patterns

4. Understanding architecture?
   → Architecture Diagrams

5. Still stuck?
   → Ask in Inngest/Supabase Discord
   → Reference Project Context for background
```

---

## Document Versions

- **v0.1** - Initial documentation set
- **v0.2** - Added PoC-first approach
- **v0.3** - Added architecture diagrams
- **Current** - v0.3

---

## Quick Start Paths

### Path 1: Absolute Beginner
```
1. Architecture Diagrams (understand system)
2. PoC Guide (build something)
3. PoC Checklist (stay on track)
4. Troubleshooting Guide (when stuck)
```

### Path 2: Experienced Developer
```
1. Architecture Diagrams (quick scan)
2. PoC Guide (skim code, run it)
3. Implementation Guide (read through)
4. Coding Patterns (internalize standards)
```

### Path 3: Claude Project Setup
```
1. Upload: Project Context
2. Upload: Coding Patterns  
3. Upload: Architecture Diagrams
4. Upload: API Reference
5. Ready to code with AI assistance
```

---

**Remember:** Start small (PoC), validate, then build more only if valuable.
