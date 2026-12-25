// Зураг: багасгаж шахах, хуулах, аюулгүй эсэхийг шалгах
import { SUPABASE_URL } from './config.js';
const MEDIA = (SUPABASE_URL || '').replace(/\/$/, '') + '/storage/v1/object/public/media/';
// зөвхөн өөрийн Supabase сан эсвэл (демо горимд) data: зураг харуулна
export const safeImg = (u) => typeof u === 'string' && ((SUPABASE_URL && u.startsWith(MEDIA)) || /^data:image\/(webp|jpeg|png);base64,/.test(u));
export function pickFile() {
  return new Promise((res) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
    i.onchange = () => res(i.files[0] || null); i.click();
  });
}
export async function shrink(file, max = 1080, type = 'image/webp', q = 0.82) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((r, j) => { const x = new Image(); x.onload = () => r(x); x.onerror = j; x.src = url; });
    const s = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    let b = await new Promise((r) => c.toBlob(r, type, q));
    if (!b || b.type !== type) b = await new Promise((r) => c.toBlob(r, 'image/jpeg', q));
    return b;
  } finally { URL.revokeObjectURL(url); }
}
export const blobToDataUrl = (b) => new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
