// Turns content/ into static pages. No dependencies.
//   node growth/build.mjs            preview of blog, feed and sitemap in growth/out/
//   node growth/build.mjs --site     after the CRA build (npm's postbuild): writes into build/,
//                                    plus a page per route with its own head tags, and 404.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const intoSite = process.argv.includes('--site');
const out = intoSite ? path.resolve(root, '..', process.env.BUILD_PATH || 'build') : path.join(root, 'out');
const site = JSON.parse(fs.readFileSync(path.join(root, 'site.json'), 'utf8'));
const routes = JSON.parse(fs.readFileSync(path.join(root, '../src/data/routes.json'), 'utf8'));
const withDrafts = process.argv.includes('--drafts');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const abs = p => new URL(p, site.url).href;
const jsonLd = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const person = {
  '@type': 'Person', name: site.name, alternateName: site.alternateName, jobTitle: site.jobTitle,
  url: abs('/'), image: abs(site.image), sameAs: site.sameAs
};

// Small Markdown subset: headings, lists, quotes, fenced code, links, images, bold, italic, code.
const safeUrl = u => (/^(https?:\/\/|\/|#|\.)/.test(u) ? u : '#');
function inline(text) {
  const code = [];
  return esc(text.replace(/`([^`]+)`/g, (_, c) => `\u0000${code.push(c) - 1}\u0000`))
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, u) => `<img src="${safeUrl(u)}" alt="${alt}">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${safeUrl(u)}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(code[i])}</code>`);
}
function markdown(src) {
  const lines = src.split('\n');
  const html = [];
  let i = 0;
  const take = re => {
    const got = [];
    while (i < lines.length && re.test(lines[i])) got.push(lines[i++].replace(re, ''));
    return got;
  };
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) i++;
    else if (line.startsWith('```')) {
      const body = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) body.push(lines[i]);
      i++;
      html.push(`<pre><code>${esc(body.join('\n'))}</code></pre>`);
    } else if ((m = line.match(/^(#{1,3}) +(.*)/))) {
      const level = m[1].length + 1; // the page title is the only h1
      html.push(`<h${level}>${inline(m[2])}</h${level}>`);
      i++;
    } else if (/^[-*] /.test(line)) html.push(`<ul>${take(/^[-*] /).map(x => `<li>${inline(x)}</li>`).join('')}</ul>`);
    else if (/^\d+\. /.test(line)) html.push(`<ol>${take(/^\d+\. /).map(x => `<li>${inline(x)}</li>`).join('')}</ol>`);
    else if (line.startsWith('>')) html.push(`<blockquote><p>${inline(take(/^> ?/).join(' '))}</p></blockquote>`);
    else {
      const body = [lines[i++]];
      while (i < lines.length && lines[i].trim() && !/^(#{1,3} |[-*] |\d+\. |>|```)/.test(lines[i])) body.push(lines[i++]);
      html.push(`<p>${inline(body.join(' '))}</p>`);
    }
  }
  return html.join('\n');
}

function readPost(file) {
  const raw = fs.readFileSync(path.join(root, 'content/posts', file), 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const meta = Object.fromEntries(m[1].split('\n').map(l => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
  for (const key of ['title', 'date', 'description']) if (!meta[key]) throw new Error(`${file}: missing ${key}`);
  if (Number.isNaN(Date.parse(meta.date))) throw new Error(`${file}: date must be YYYY-MM-DD`);
  return { ...meta, slug: file.replace(/\.md$/, ''), body: m[2] };
}

const css = `:root{color-scheme:light dark}body{font:17px/1.65 system-ui,sans-serif;max-width:42rem;margin:0 auto;padding:1.5rem}
a{color:LinkText}nav{display:flex;flex-wrap:wrap;gap:1rem;font:14px ui-monospace,monospace;margin-bottom:2.5rem}h1{line-height:1.2}
pre{overflow-x:auto;padding:1rem;border:1px solid #8884;border-radius:8px}img{max-width:100%}small{opacity:.7}li{margin:.3rem 0}`;

const image = site.ogImage && abs(site.ogImage);
function headTags({ url, title, shareTitle = title, description, data, type = 'website' }) {
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    url && `<link rel="canonical" href="${abs(url)}">`,
    url && `<meta property="og:url" content="${abs(url)}">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:site_name" content="${esc(site.name)}">`,
    `<meta property="og:title" content="${esc(shareTitle)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    image && `<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
    image && `<meta property="og:image:alt" content="${esc(`${site.name}, ${site.jobTitle}`)}"><meta name="twitter:image" content="${image}">`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
    `<meta name="twitter:title" content="${esc(shareTitle)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<link rel="alternate" type="application/rss+xml" title="${esc(site.name)}" href="/feed.xml">`,
    data && jsonLd({ '@context': 'https://schema.org', ...data })
  ].filter(Boolean).join('\n');
}

function page({ body, ...head }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${headTags(head)}
<style>${css}</style></head><body>
<nav><a href="/">${esc(site.name)}</a><a href="/blog/">Blog</a><a href="/books/">Books</a><a href="/projects/">Projects</a></nav>
<main>${body}</main></body></html>
`;
}

// Fails the build rather than publishing contact details.
const contact = /[\w.+-]+@[\w-]+\.[a-z]{2,}|mailto:|tel:\+?\d|\+\d[\d ()./-]{8,}\d/i;
const files = new Map();
function emit(file, content) {
  const hit = content.match(contact);
  if (hit) throw new Error(`${file}: looks like contact details ("${hit[0].slice(0, 6)}…"). Nothing was written.`);
  files.set(file, content);
}

const posts = fs.readdirSync(path.join(root, 'content/posts'))
  .filter(f => f.endsWith('.md')).map(readPost)
  .filter(p => withDrafts || p.draft !== 'true')
  .sort((a, b) => b.date.localeCompare(a.date));

for (const p of posts) {
  const url = `/blog/${p.slug}/`;
  emit(`blog/${p.slug}/index.html`, page({
    url, type: 'article', title: `${p.title} · ${site.name}`, description: p.description,
    data: { '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, url: abs(url), author: person },
    body: `<article><h1>${esc(p.title)}</h1><small>${p.date}</small>\n${markdown(p.body)}</article>`
  }));
}

emit('blog/index.html', page({
  url: '/blog/', title: `Blog · ${site.name}`, description: `Notes by ${site.name} on motion tracking, local AI and things built.`,
  body: `<h1>Blog</h1>${posts.length
    ? `<ul>${posts.map(p => `<li><a href="/blog/${p.slug}/">${esc(p.title)}</a> <small>${p.date}</small><br>${esc(p.description)}</li>`).join('')}</ul>`
    : '<p>Nothing here yet.</p>'}`
}));

emit('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(site.name)}</title><link>${abs('/blog/')}</link><description>${esc(site.description)}</description>
${posts.map(p => `<item><title>${esc(p.title)}</title><link>${abs(`/blog/${p.slug}/`)}</link><guid>${abs(`/blog/${p.slug}/`)}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join('\n')}
</channel></rss>
`);

if (intoSite) {
  const template = fs.readFileSync(path.join(out, 'index.html'), 'utf8')
    .replace(/<title>[\s\S]*?<\/title>|<meta name="description"[^>]*>/g, '');
  const withHead = head => template.replace('</head>', () => `${head}</head>`);
  // a second run would stack a second set of tags on the first
  if (template.includes('rel="canonical"')) throw new Error('index.html already has head tags. Run npm run build.');
  for (const [url, meta] of Object.entries(routes)) {
    const data = url === '/' ? { '@graph': [person, { '@type': 'WebSite', name: site.name, url: abs('/') }] } : undefined;
    emit(`${url.slice(1)}index.html`, withHead(headTags({ ...meta, url, data })));
  }
  // GitHub Pages serves this for unknown addresses; the app then shows its own "not found"
  emit('404.html', withHead(`<title>Page not found · ${esc(site.name)}</title><meta name="robots" content="noindex">`));
}

const paths = [...Object.keys(routes), '/blog/', ...posts.map(p => `/blog/${p.slug}/`), ...site.extraSitemapPaths];
emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(p => `<url><loc>${abs(p)}</loc></url>`).join('\n')}
</urlset>
`);

if (!intoSite) fs.rmSync(out, { recursive: true, force: true });
for (const [file, content] of files) {
  const target = path.join(out, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}
console.log(`${posts.length} post(s), ${files.size} files.`);
