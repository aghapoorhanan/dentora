import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
})
try {
  const { render } = await server.ssrLoadModule('/src/entry-server.tsx')
  let html = await readFile('dist/index.html', 'utf8')
  html = html.replace('<div id="root"></div>', () => '<div id="root">' + render() + '</div>')
  const siteUrl = process.env.SITE_URL
  let robots = 'User-agent: *\nAllow: /\n'

  if (siteUrl) {
    const url = new URL(siteUrl)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
      throw new Error('SITE_URL must be an HTTP(S) URL without credentials, a query, or a fragment.')
    }
    if (!url.pathname.endsWith('/')) url.pathname += '/'
    const xml = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    const canonical = xml(url.href)
    const image = xml(new URL('media/hero.webp', url).href)
    html = html.replace('content="./media/hero.webp"', 'content="' + image + '"')
    html = html.replace('</head>', '<link rel="canonical" href="' + canonical + '" /><meta property="og:url" content="' + canonical + '" /></head>')
    const schema = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'DENTORA', url: url.href, inLanguage: 'fa' })
    html = html.replace('</head>', '<script type="application/ld+json">' + schema + '</script></head>')
    await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + canonical + '</loc></url></urlset>')
    robots += 'Sitemap: ' + new URL('sitemap.xml', url).href + '\n'
  }

  await Promise.all([writeFile('dist/index.html', html), writeFile('dist/robots.txt', robots)])
} finally {
  await server.close()
}
