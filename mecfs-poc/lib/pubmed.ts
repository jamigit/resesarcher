const BASE_URL = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils'

export interface PubMedPaper {
  pubmed_id: string
  title: string
  abstract: string
  authors: string[]
  publication_date: string
  journal: string
  url: string
}

export async function searchPapers(query: string, limit = 10): Promise<PubMedPaper[]> {
  // 1. Search for IDs
  const searchRes = await fetch(
    `${BASE_URL}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=${limit}&retmode=json&sort=date`
  )
  const searchData = await searchRes.json()
  const ids: string[] = searchData.esearchresult.idlist

  if (ids.length === 0) return []

  // 2. Fetch full records (XML includes abstracts)
  const fetchRes = await fetch(
    `${BASE_URL}/efetch.fcgi?db=pubmed&id=${ids.join(',')}&retmode=xml&rettype=abstract`
  )
  const xml = await fetchRes.text()

  return parsePubMedXml(xml)
}

function extractTag(xml: string, tag: string): string {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`))
  return match ? match[1].replace(/<[^>]+>/g, '').trim() : ''
}

function parsePubMedXml(xml: string): PubMedPaper[] {
  const papers: PubMedPaper[] = []
  const articleRegex = /<PubmedArticle>([\s\S]*?)<\/PubmedArticle>/g
  let match

  while ((match = articleRegex.exec(xml)) !== null) {
    const article = match[1]

    const pubmed_id = extractTag(article, 'PMID')
    const title = extractTag(article, 'ArticleTitle')
    const abstract = extractTag(article, 'AbstractText')
    const journal = extractTag(article, 'Title') // first <Title> is journal
    const year = extractTag(article, 'Year') || extractTag(article, 'MedlineDate')

    // Extract all last names as author list
    const authors: string[] = []
    const authorRegex = /<Author[^>]*>([\s\S]*?)<\/Author>/g
    let authorMatch
    while ((authorMatch = authorRegex.exec(article)) !== null) {
      const lastName = extractTag(authorMatch[1], 'LastName')
      const foreName = extractTag(authorMatch[1], 'ForeName')
      if (lastName) authors.push(foreName ? `${foreName} ${lastName}` : lastName)
    }

    if (pubmed_id && title) {
      papers.push({
        pubmed_id,
        title,
        abstract,
        authors,
        publication_date: year,
        journal,
        url: `https://pubmed.ncbi.nlm.nih.gov/${pubmed_id}/`,
      })
    }
  }

  return papers
}
