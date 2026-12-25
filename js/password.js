// Нууц үг: харах/нуух товч, «Нууц үгээ мартсан», шинэ нууц үг тогтоох, нууц үг солих
import { $, $$, esc, toast, openModal, closeModal } from './core.js';

const P = { api: null, errText: (e) => String(e), mode: 'cloud' };
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

// бүх нууц үгийн талбарт 👁 товч нэмнэ
export function pwEyes(root = document) {
  $$('input[type=password]', root).forEach((inp) => {
    if (inp.parentElement.classList.contains('pw')) return;
    const w = document.createElement('div'); w.className = 'pw';
    inp.replaceWith(w); w.append(inp);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'eye'; b.innerHTML = EYE;
    b.setAttribute('aria-label', 'Нууц үгийг харах'); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      b.innerHTML = show ? EYE_OFF : EYE;
      b.setAttribute('aria-pressed', String(show));
      b.setAttribute('aria-label', show ? 'Нууц үгийг нуух' : 'Нууц үгийг харах');
      inp.focus({ preventScroll: true });
    });
    w.append(b);
  });
}
// нууц үгийн талбарыг буцаад нууна (илгээсний дараа, горим солиход)
export function pwHide(root = document) {
  $$('.pw input', root).forEach((inp) => { if (inp.type === 'text') inp.parentElement.querySelector('.eye').click(); });
}

export function openForgot(prefill = '') {
  const m = openModal(`<div class="m-h"><b>🔑 Нууц үг сэргээх</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<form class="pw-form" novalidate>
  <p class="mute">Бүртгэлтэй имэйлээ бичнэ үү. Шинэ нууц үг тогтоох холбоос тэр имэйл рүү очно.</p>
  <label class="fld"><span>Имэйл</span><input name="email" type="email" autocomplete="email" autocapitalize="none" placeholder="name@gmail.com" value="${esc(prefill)}"></label>
  <p class="ferr" role="alert"></p>
  <div class="row end"><button type="button" class="pill" data-close>Болих</button><button class="pill hot">Холбоос илгээх</button></div>
</form>`, { cls: 'narrow' });
  const f = m.querySelector('form'), err = m.querySelector('.ferr'), btn = m.querySelector('button.hot');
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); err.textContent = '';
    const email = f.email.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) { err.textContent = 'Имэйл хаягаа зөв бичнэ үү.'; return f.email.focus(); }
    btn.disabled = true;
    try {
      await P.api.resetPassword(email);
      f.innerHTML = `<div class="pw-sent"><div class="big-ic" aria-hidden="true">📩</div><p><b>${esc(email)}</b> хаяг руу нууц үг сэргээх холбоос илгээлээ.</p>
<p class="mute">Имэйлээ нээгээд холбоос дээр дарна уу. Хэдэн минутад ирэхгүй бол <b>Spam / Promotions</b> хавтсаа шалгаарай. Холбоос нэг цагийн дотор хүчинтэй.</p>
<div class="row end"><button type="button" class="pill hot" data-close>Ойлголоо</button></div></div>`;
    } catch (x) { err.textContent = P.errText(x); } finally { btn.disabled = false; }
  });
  setTimeout(() => (prefill ? btn : f.email).focus(), 50);
}

// recovery = имэйлийн холбоосоор орж ирсэн үед (хуучин нууц үг асуухгүй)
export function openNewPassword({ recovery = false } = {}) {
  const m = openModal(`<div class="m-h"><b>${recovery ? '🔑 Шинэ нууц үг тогтоох' : '🔑 Нууц үг солих'}</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<form class="pw-form" novalidate>
  ${recovery ? '<p class="mute">Та имэйлийн холбоосоор орж ирлээ. Одоо шинэ нууц үгээ тогтооно уу.</p>' : ''}
  <label class="fld"><span>Шинэ нууц үг</span><input name="p1" type="password" minlength="6" autocomplete="new-password" placeholder="6+ тэмдэгт"></label>
  <label class="fld"><span>Шинэ нууц үгээ давтах</span><input name="p2" type="password" minlength="6" autocomplete="new-password" placeholder="Дахин бичнэ үү"></label>
  <p class="ferr" role="alert"></p>
  <div class="row end"><button type="button" class="pill" data-close>${recovery ? 'Дараа' : 'Болих'}</button><button class="pill hot">Хадгалах</button></div>
</form>`, { cls: 'narrow' });
  pwEyes(m);
  const f = m.querySelector('form'), err = m.querySelector('.ferr'), btn = m.querySelector('button.hot');
  f.addEventListener('input', () => { err.textContent = ''; });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); err.textContent = '';
    const a = f.p1.value, b = f.p2.value;
    if (a.length < 6) { err.textContent = 'Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой.'; return f.p1.focus(); }
    if (a !== b) { err.textContent = 'Хоёр нууц үг таарахгүй байна.'; return f.p2.focus(); }
    btn.disabled = true;
    try { await P.api.updatePassword(a); closeModal(); toast('Нууц үг амжилттай солигдлоо ✓'); }
    catch (x) { err.textContent = P.errText(x); } finally { btn.disabled = false; }
  });
  setTimeout(() => f.p1.focus(), 50);
}

// имэйлийн холбоосоор ирсэн эсэх (supabase хаягийн #-ийг цэвэрлэхээс өмнө index.html хадгалсан)
const H = String(window.__mmHash || '');
let recoveryPending = /(^|[#&])type=recovery(&|$)/.test(H);
export function afterSession(loggedIn) {
  if (recoveryPending && loggedIn) { recoveryPending = false; openNewPassword({ recovery: true }); }
}
export function onAuthEvent(ev) { if (ev === 'PASSWORD_RECOVERY') recoveryPending = true; }

export function initPassword({ api, errText, mode }) {
  Object.assign(P, { api, errText, mode });
  pwEyes($('#authForm'));
  $('#forgotPw').addEventListener('click', () => openForgot($('#authForm [name=email]').value.trim()));
  $('#chPw').addEventListener('click', () => openNewPassword());
  // холбоосны хугацаа дууссан гэх мэт алдаа хаягаар ирвэл
  const q = new URLSearchParams(H.replace(/^#/, ''));
  if (q.get('error_description') || q.get('error_code')) {
    const expired = /expired|invalid/i.test(q.get('error_code') + ' ' + q.get('error_description'));
    history.replaceState(null, '', location.pathname + '#feed');
    recoveryPending = false;
    setTimeout(() => {
      const m = openModal(`<div class="m-h"><b>Холбоос ажиллахгүй байна</b><button class="x" data-close aria-label="Хаах">✕</button></div>
<p>${expired ? 'Имэйлийн холбоосны хугацаа дууссан эсвэл аль хэдийн ашиглагдсан байна.' : 'Имэйлийн холбоосоор нэвтэрч чадсангүй.'} Дахин хүсэлт илгээнэ үү.</p>
<div class="row end"><button class="pill" data-close>Хаах</button><button class="pill hot" data-again>Дахин илгээх</button></div>`, { cls: 'narrow' });
      m.querySelector('[data-again]').addEventListener('click', () => { closeModal(); openForgot(); });
    }, 300);
  }
}
