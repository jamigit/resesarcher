import OpenAI, { APIError } from 'openai'

// Gemini via OpenAI-compatible endpoint
const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY!,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
})

const MODEL = 'gemini-2.0-flash'

export interface PaperSummary {
  summary: string
  key_findings: string[]
}

export async function summarizePaper(title: string, abstract: string): Promise<PaperSummary> {
  if (!abstract) {
    return { summary: 'No abstract available.', key_findings: [] }
  }

  // Teaching: We let 429 throw naturally (not caught here) so Inngest retries
  // the step with exponential backoff. Only non-retriable errors should be
  // caught and swallowed — transient failures should always propagate.
  let response
  try {
    response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content:
          'You are a medical research assistant specializing in ME/CFS (Myalgic Encephalomyelitis/Chronic Fatigue Syndrome). Summarize research papers accurately and in plain language for patients and carers.',
      },
      {
        role: 'user',
        content: `Summarize this ME/CFS research paper.\n\nTitle: ${title}\nAbstract: ${abstract}\n\nRespond with valid JSON only, no markdown:\n{"summary": "2-3 sentence plain-language summary", "key_findings": ["finding 1", "finding 2", "finding 3"]}`,
      },
    ],
    })
  } catch (err) {
    // Re-throw rate limit errors so Inngest retries with backoff
    if (err instanceof APIError && err.status === 429) throw err
    // Re-throw server errors (5xx) — also retriable
    if (err instanceof APIError && err.status >= 500) throw err
    throw err
  }

  const content = response.choices[0].message.content ?? '{}'
  return parseJsonResponse(content)
}

function parseJsonResponse(raw: string): PaperSummary {
  // Strip markdown code fences if present
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim()
  try {
    const parsed = JSON.parse(cleaned)
    return {
      summary: typeof parsed.summary === 'string' ? parsed.summary : '',
      key_findings: Array.isArray(parsed.key_findings) ? parsed.key_findings : [],
    }
  } catch {
    // Fallback: return raw as summary
    return { summary: raw.trim(), key_findings: [] }
  }
}
