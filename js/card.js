// Хөдөлгөөнт карт («GIF болгох»): од гялалзсан шөнийн дэвсгэр дээр Бяцхан Монгол + таны үг.
// Чатад «card» мессеж болж очно (зураг хадгалахгүй), «GIF татах» нь браузер дотроо GIF үүсгэнэ.
import { esc, toast, STICKERS, stickerSvg, openModal, closeModal } from './core.js';
import { emojify } from './emoji.js';

export const CARD_ST = ['mn-hello', 'mn-cheer', 'mn-thanks', 'mn-heart', 'mn-hug', 'mn-buuz', 'mn-airag', 'mn-horse', 'mn-camel', 'mn-sheep', 'mn-grandpa', 'mn-grandma', 'mn-warrior', 'mn-cool', 'mn-cat', 'mn-sleep', 'mn-lamb', 'mn-wink', 'mn-ger', 'mn-zugeer'];
const stars = Array.from({ length: 14 }, (_, i) => ({ x: (i * 37 + 11) % 100, y: (i * 53 + 7) % 46 + 2, d: (i % 5) * 0.35, s: 2 + (i % 3) }));

export function cardHtml(text, st, { big = false } = {}) {
  const s = STICKERS[st]?.img ? st : 'mn-hello';
  return `<div class="gcard${big ? ' big' : ''}" role="img" aria-label="Карт: ${esc(text)}">${stars.map((p) => `<i style="left:${p.x}%;top:${p.y}%;width:${p.s}px;height:${p.s}px;animation-delay:${p.d}s"></i>`).join('')}
<div class="gc-st">${stickerSvg(s, false)}</div><p class="gc-t">${emojify(esc(text))}</p></div>`;
}

// ---- GIF үүсгэх (gifenc) ----
function wrap(ctx, text, maxW) {
  const words = String(text).split(/\s+/), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines.slice(0, 4);
}
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
export async function makeGif(text, st, size = 360) {
  const { GIFEncoder, quantize, applyPalette } = await import('../vendor/gifenc.js');
  const img = await loadImg(STICKERS[st]?.img || STICKERS['mn-hello'].img);
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d', { willReadFrequently: true });
  const enc = GIFEncoder(), N = 18;
  const font = `700 ${Math.round(size * 0.067)}px Georgia, "Times New Roman", serif`;
  for (let f = 0; f < N; f++) {
    const t = f / N, grd = g.createLinearGradient(0, 0, 0, size);
    grd.addColorStop(0, '#2b1860'); grd.addColorStop(1, '#170d38'); g.fillStyle = grd; g.fillRect(0, 0, size, size);
    stars.forEach((p) => { const a = 0.35 + 0.65 * Math.abs(Math.sin((t + p.d) * Math.PI * 2)); g.fillStyle = `rgba(255,224,130,${a})`; const r = p.s * size / 360; g.beginPath(); g.arc(p.x / 100 * size, p.y / 100 * size * 0.9, r, 0, 7); g.fill(); });
    g.strokeStyle = '#e7b23f'; g.lineWidth = size * 0.014; g.strokeRect(size * 0.03, size * 0.03, size * 0.94, size * 0.94);
    const bob = Math.sin(t * Math.PI * 2) * size * 0.025, w = size * 0.5;
    g.drawImage(img, (size - w) / 2, size * 0.08 + bob, w, w);
    g.fillStyle = '#fff'; g.font = font; g.textAlign = 'center'; g.textBaseline = 'top';
    const lines = wrap(g, text, size * 0.84), lh = size * 0.08, y0 = size * 0.64 - Math.max(0, lines.length - 2) * lh * 0.5;
    lines.forEach((l, i) => g.fillText(l, size / 2, y0 + i * lh));
    const { data } = g.getImageData(0, 0, size, size);
    const pal = quantize(data, 128), idx = applyPalette(data, pal);
    enc.writeFrame(idx, size, size, { palette: pal, delay: 90 });
  }
  enc.finish();
  return new Blob([enc.bytes()], { type: 'image/gif' });
}
export async function downloadGif(text, st) {
  toast('GIF бэлдэж байна…');
  try {
    const blob = await makeGif(text, st); const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'mongol-mood.gif'; document.body.append(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('GIF татагдлаа');
  } catch (e) { console.error(e); toast('GIF үүсгэж чадсангүй'); }
}

// карт засах цонх: текст, дүр сонгох → илгээх / татах
export function cardEditor(text, { st = 'mn-hello', onSend, sticks } = {}) {
  let cur = st, t = String(text || '').slice(0, 120);
  const list = sticks?.length ? [...new Set([...sticks, ...CARD_ST])] : CARD_ST;
  const m = openModal(`<div class="m-h"><b>🎞 GIF карт</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<div class="gc-prev"></div>
<label class="fld"><span>Карт дээрх үг</span><input class="gc-in" maxlength="120" value="${esc(t)}"></label>
<b class="gc-lab">Дүр сонгох</b><div class="gc-pick">${list.map((id) => `<button type="button" data-st="${id}" aria-label="${esc(STICKERS[id]?.label || '')}">${stickerSvg(id, false)}</button>`).join('')}</div>
<div class="row end">${onSend ? '<button class="pill" data-a="gif">GIF татах</button><button class="pill hot" data-a="send">Чатад илгээх</button>' : '<button class="pill hot" data-a="gif">GIF татах</button>'}</div>
<p class="mute gc-note">Зураг дээр удаан дараад хадгалж болно. «GIF татах» нь хөдөлгөөнт зураг болгож татна.</p>`, { cls: 'wide' });
  const draw = () => { m.querySelector('.gc-prev').innerHTML = cardHtml(t || '…', cur, { big: true }); m.querySelectorAll('[data-st]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.st === cur)); };
  m.querySelector('.gc-in').addEventListener('input', (e) => { t = e.target.value; draw(); });
  m.addEventListener('click', (e) => {
    const b = e.target.closest('[data-st]'); if (b) { cur = b.dataset.st; draw(); }
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'gif') { if (!t.trim()) return toast('Үгээ бичнэ үү'); downloadGif(t.trim(), cur); }
    if (a === 'send') { if (!t.trim()) return toast('Үгээ бичнэ үү'); closeModal(); onSend({ text: t.trim(), st: cur }); }
  });
  draw();
}
