// Кирилл, латин бичвэрийг нэг хэлбэрт оруулж харьцуулах.
// «баярлалаа», «bayrlalaa», «bayarlalaa» гурвыг ижил гэж танина.

const CYR = {
  а: 'a', б: 'b', в: 'u', г: 'g', д: 'd', е: 'e', ё: 'yu', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n',
  о: 'u', ө: 'u', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ү: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sh',
  ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

export function norm(s) {
  let t = String(s || '').toLowerCase();
  // латин бичлэгийн хувилбаруудыг нэгтгэнэ
  t = t.replace(/kh/g, 'h').replace(/ts/g, 'c').replace(/x/g, 'h').replace(/[ovwq]/g, 'u').replace(/ö|ü/g, 'u');
  t = t.replace(/[а-яёөү]/g, (c) => CYR[c] ?? c);
  t = t.replace(/[^a-z0-9 ]+/g, ' ').replace(/(.)\1+/g, '$1').replace(/\s+/g, ' ').trim();
  return t;
}

// эгшиггүй араг яс — «sn bn uu» гэх мэт товчилсон бичлэгт
export const skel = (s) => norm(s).replace(/[aeiu ]/g, '').replace(/(.)\1+/g, '$1');

export function makeMatcher(intents) {
  const rules = intents.map((it) => ({
    it,
    kws: it.kw.map((k) => {
      const whole = k.startsWith('=');
      const raw = whole ? k.slice(1) : k;
      const n = norm(raw);
      return { whole, n, s: skel(raw), multi: n.includes(' ') };
    }),
  }));
  return (text) => {
    const n = norm(text), words = n.split(' '), wset = new Set(words);
    const wsk = words.map((w) => skel(w)), s = wsk.join('');
    for (const r of rules) {
      for (const k of r.kws) {
        if (!k.n) continue;
        if (k.whole) { if (wset.has(k.n)) return r.it; continue; }
        if (n.includes(k.n)) return r.it;
        // товчилсон бичлэг: нэг үг бол үгийн эхэнд, олон үг бол нийт араг ясанд
        if (!k.multi && k.s.length >= 4 && wsk.some((w) => w.startsWith(k.s))) return r.it;
        if (k.multi && k.s.length >= 5 && s.includes(k.s)) return r.it;
      }
    }
    return null;
  };
}
