// Стикерийн хуудас
import { $, esc, STICKERS, PACKS, stickerSvg } from './core.js';
import { gerSvg } from './stickers.js';
export function initStickers(onSend) {
  $('#packs').innerHTML = PACKS.map((pk) => {
    const list = Object.values(STICKERS).filter((s) => s.pack === pk.id);
    return `<section class="pack"><h2>${esc(pk.name)} <small>${list.length} стикер</small></h2><p>${esc(pk.desc)}</p>
<div class="sgrid">${list.map((s) => `<button class="stile" data-s="${s.id}">${stickerSvg(s.id, false)}<b>${esc(s.label)}</b>${s.who ? `<small>${esc(s.who)}</small>` : ''}</button>`).join('')}</div></section>`;
  }).join('');
  const dlg = $('#stkDlg'); let cur = null;
  $('#packs').addEventListener('click', (e) => {
    const b = e.target.closest('.stile'); if (!b) return; const s = STICKERS[b.dataset.s]; cur = s.id;
    $('#dlgSt').innerHTML = stickerSvg(s.id); $('#dlgT').textContent = s.label; $('#dlgW').textContent = s.who || PACKS.find((p) => p.id === s.pack).name;
    $('#dlgS').textContent = s.story || 'Чатад илгээж, найзыгаа инээлгээрэй. PNG хувилбар нь 512×512 хэмжээтэй тул Telegram стикер багцад шууд тохирно.';
    const a = $('#dlgPng'); a.href = `/stickers/png/${s.id}.png`; a.setAttribute('download', `mongol-mood-${s.id}.png`);
    dlg.showModal();
  });
  $('#dlgSend').addEventListener('click', () => { dlg.close(); onSend?.({ sticker: cur }); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $('#abSt').innerHTML = gerSvg('love');
}
