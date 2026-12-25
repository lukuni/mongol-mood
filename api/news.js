// Vercel Function: Монголын мэдээний товч жагсаалт (RSS).
// Анхдагч эх сурвалж — Google News (монгол хэлээр, «Монгол» хайлт). Өөр RSS ашиглах бол
// Vercel → Environment Variables → NEWS_FEEDS = https://...rss,https://...rss (таслалаар) гэж тохируулна.
const DEF = ['https://news.google.com/rss/search?q=%D0%9C%D0%BE%D0%BD%D0%B3%D0%BE%D0%BB&hl=mn&gl=MN&ceid=MN:mn'];
const ent = (s) => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').trim();
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, 'i')); return m ? ent(m[1]) : ''; };

export function parse(xml, feed) {
  const out = [];
  for (const m of String(xml).matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const x = m[0]; let t = tag(x, 'title'), src = tag(x, 'source');
    const link = tag(x, 'link'), date = tag(x, 'pubDate');
    if (!src) { try { src = new URL(feed).hostname.replace(/^www\./, ''); } catch {} }
    if (src && t.endsWith(' - ' + src)) t = t.slice(0, -(src.length + 3));
    if (t && /^https?:\/\//.test(link)) out.push({ t: t.slice(0, 200), link, date: date ? new Date(date).toISOString() : null, src: src.slice(0, 60) });
  }
  return out;
}
export default async function handler(req, res) {
  if (req.method !== 'GET') { res.status(405).json({ error: 'method' }); return; }
  const feeds = (process.env.NEWS_FEEDS || '').split(',').map((s) => s.trim()).filter((s) => /^https:\/\//.test(s));
  const list = feeds.length ? feeds.slice(0, 5) : DEF;
  const all = [];
  await Promise.all(list.map(async (f) => {
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 6000);
      const r = await fetch(f, { signal: ctl.signal, headers: { 'user-agent': 'MongolMood/1.0 (+https://mongol-mood.vercel.app)' } });
      clearTimeout(tm);
      if (r.ok) all.push(...parse(await r.text(), f));
    } catch {}
  }));
  const seen = new Set();
  const items = all.filter((x) => !seen.has(x.t) && seen.add(x.t)).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 20);
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
  res.status(items.length ? 200 : 502).json({ items });
}
