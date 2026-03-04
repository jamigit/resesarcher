import { NonRetriableError } from 'inngest'
import { inngest } from '../client'
import { searchPapers } from '../../lib/pubmed'
import { summarizePaper } from '../../lib/llm'
import { supabase } from '../../lib/supabase'

// PubMed often returns just "2026" or "2025 Jan" — Postgres DATE needs YYYY-MM-DD
function toPostgresDate(raw: string): string | null {
  if (!raw) return null
  if (/^\d{4}$/.test(raw.trim())) return `${raw.trim()}-01-01`
  const parsed = new Date(raw)
  if (!isNaN(parsed.getTime())) return parsed.toISOString().split('T')[0]
  const year = raw.match(/\d{4}/)?.[0]
  return year ? `${year}-01-01` : null
}

const SEARCH_QUERY =
  'ME/CFS OR "chronic fatigue syndrome" OR "myalgic encephalomyelitis"'

export const processPapers = inngest.createFunction(
  { id: 'process-papers', name: 'Process ME/CFS Papers' },
  { event: 'mecfs/papers.process' },
  async ({ step }) => {
    // Step 1: Fetch papers from PubMed
    // Teaching: This is a separate step so if the DB write fails later,
    // we don't re-fetch from PubMed (a free but rate-limited API).
    const papers = await step.run('fetch-papers', async () => {
      return searchPapers(SEARCH_QUERY, 10)
    })

    const results = { processed: 0, skipped: 0, errors: 0 }

    for (const paper of papers) {
      // Step 2: Store the paper record
      // Teaching: Separate from summarization so if summarization fails,
      // the paper is already stored and won't be re-inserted on retry.
      const paperId = await step.run(`store-paper-${paper.pubmed_id}`, async () => {
        const { data: existing, error: findError } = await supabase
          .from('papers')
          .select('id')
          .eq('pubmed_id', paper.pubmed_id)
          .maybeSingle()

        if (findError) throw findError

        if (existing) {
          // Teaching: NonRetriableError tells Inngest "don't retry this step,
          // this is expected". A normal throw would cause retries with backoff.
          throw new NonRetriableError(`Paper ${paper.pubmed_id} already exists`)
        }

        const { data: inserted, error: insertError } = await supabase
          .from('papers')
          .insert({
            pubmed_id: paper.pubmed_id,
            title: paper.title,
            abstract: paper.abstract,
            authors: paper.authors,
            publication_date: toPostgresDate(paper.publication_date),
            journal: paper.journal,
            url: paper.url,
          })
          .select('id')
          .single()

        if (insertError) throw insertError

        return inserted.id as string
      }).catch((err: Error) => {
        if (err.message.includes('already exists')) {
          results.skipped++
          return null
        }
        results.errors++
        return null
      })

      if (!paperId) continue

      // Step 3: Rate-limit buffer — Gemini free tier allows 15 req/min
      // Teaching: step.sleep() is DURABLE — Inngest pauses the function and
      // resumes it later. Unlike setTimeout, it survives server restarts and
      // won't block Vercel's 60s timeout. This is a key pattern for working
      // with rate-limited APIs in long-running workflows.
      await step.sleep(`rate-limit-${paper.pubmed_id}`, '8s')

      // Step 4: Generate the summary via Gemini
      // Teaching: CRITICAL — this is its own step. If step 5 (store-summary)
      // fails, Inngest retries only step 5, NOT this LLM call. LLM calls cost
      // money and time; you never want to re-run them unnecessarily.
      const summary = await step.run(`summarize-${paper.pubmed_id}`, async () => {
        return summarizePaper(paper.title, paper.abstract)
      })

      // Step 5: Store the summary
      // Teaching: Cheap DB write is isolated. If this fails (DB timeout, etc.),
      // Inngest retries just this step — the LLM result is already in memory
      // from step 3's checkpoint and won't be re-generated.
      await step.run(`store-summary-${paper.pubmed_id}`, async () => {
        const { error } = await supabase.from('summaries').insert({
          paper_id: paperId,
          summary: summary.summary,
          key_findings: summary.key_findings,
          llm_provider: 'google',
          llm_model: 'gemini-2.0-flash',
        })

        if (error) throw error
      })

      results.processed++
    }

    return results
  }
)
