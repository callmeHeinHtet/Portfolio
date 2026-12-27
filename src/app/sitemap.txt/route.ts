import sitemap from '../sitemap'

// Search Console can also ingest a plain-text list when XML retrieval fails.
export const dynamic = 'force-static'

export function GET() {
  return new Response(sitemap().map(page => page.url).join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
