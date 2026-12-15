/* Newsletter corner: after 2 minutes on the site a small smoked-glass card slides in at the
   bottom corner and stays there on every page, without blocking anything. Email only.
   Signups go to Sendmsg (form 197 -> group "סטודיו - מתעניינים") and to Supabase as a
   "רשימת תפוצה" lead, so they show in the admin newsletter tab, exactly like /newsletter/.
   Closed with the x: hidden for 21 days. Joined: never again.
   Test: add ?nlpopup=1 to any page to show it after one second. */
(() => {
  if (/^\/(newsletter|admin)(\/|$)/.test(location.pathname)) return;
  const DELAY = 120 * 1000;          // 2 minutes of visible time on the site (all pages together)
  const QUIET_DAYS = 21;
  const KEY = 'to-nl', MS = 'to-nl-ms';
  const MARK = 'רשימת תפוצה';
  const force = /[?&]nlpopup=1/.test(location.search);

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!force && saved && (saved.s === 'joined' || Date.now() - saved.t < QUIET_DAYS * 864e5)) return;
  const remember = s => { try { localStorage.setItem(KEY, JSON.stringify({ s, t: Date.now() })); } catch (e) {} };

  const TXT = {
    he: { title: 'לקבלת טיפים, חידושים וטרנדים לבית', sub: 'הישר מהסטודיו.', email: 'המייל שלכם', go: 'הצטרפות', close: 'סגירה', bad: 'המייל לא נראה תקין', fail: 'לא הצליח, נסו שוב', ok: 'תודה, אתם בפנים ✓', pill: 'לקבלת טיפים ועדכונים', agree: 'בהצטרפות מאשרים לקבל מהסטודיו טיפים, עדכונים והצעות במייל. אפשר להסיר בכל רגע.', priv: 'פרטיות' },
    en: { title: 'Get home design tips, news & trends', sub: 'Straight from the studio.', email: 'Your email', go: 'Join', close: 'Close', bad: 'That email doesn\'t look right', fail: 'Didn\'t work, try again', ok: 'Thank you, you\'re in ✓', pill: 'Get tips & updates', agree: 'By joining you agree to receive tips, updates and offers from the studio by email. Unsubscribe anytime.', priv: 'Privacy' }
  };
  const L = () => (document.documentElement.lang || 'he').slice(0, 2) === 'en' ? 'en' : 'he';

  const CSS = `
.tnc{position:fixed;z-index:25;bottom:22px;left:22px;width:340px;max-width:calc(100vw - 32px);color:#F6F1EA;
  font-family:"Assistant","Arial Hebrew",Arial,sans-serif;-webkit-font-smoothing:antialiased;
  background:rgba(38,31,26,.66);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);
  border:1px solid rgba(255,255,255,.22);border-radius:20px;padding:14px 14px 12px;
  box-shadow:0 18px 50px -18px rgba(20,14,10,.55),inset 0 1px 0 rgba(255,255,255,.18);
  opacity:0;transform:translateY(18px);transition:opacity .7s ease,transform .8s cubic-bezier(.16,1,.3,1)}
.tnc.on{opacity:1;transform:none}
.tnc.now{transition:none}
.tnc *{box-sizing:border-box;margin:0;padding:0}
.tnc form{display:block;max-width:none;width:auto}
.tnc-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:0 4px 10px}
.tnc .tnc-t{color:#F6F1EA;font-family:"Bellefair","Frank Ruhl Libre",serif;font-size:18px;line-height:1.2;letter-spacing:.01em}
.tnc[dir=ltr] .tnc .tnc-t{color:#F6F1EA;font-family:"Italiana","Didot",serif;letter-spacing:.03em}
.tnc .tnc-s{color:rgba(246,241,234,.78);font-size:13.5px;line-height:1.45;margin-top:4px}
.tnc-x{flex:none;width:26px;height:26px;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:rgba(246,241,234,.8);cursor:pointer;display:grid;place-items:center;transition:background .2s}
.tnc-x:hover{background:rgba(255,255,255,.22);color:#fff}
.tnc-x svg{width:10px;height:10px}
.tnc-f{display:flex;align-items:center;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:4px;transition:border-color .2s,background .2s}
.tnc-f:focus-within{background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.55)}
.tnc-f.bad{border-color:#E7A58C}
.tnc-f input{flex:1;min-width:0;height:36px;background:none;border:0;outline:none;color:#fff;font:inherit;font-size:15px;padding:0 12px;direction:ltr;text-align:start}
.tnc[dir=rtl] .tnc-f input{text-align:right}
.tnc[dir=rtl] .tnc-f input:placeholder-shown{direction:rtl}
.tnc-f input::placeholder{color:rgba(246,241,234,.68)}
.tnc-go{flex:none;height:36px;border:0;border-radius:999px;background:#F6F1EA;color:#2A221C;font:inherit;font-size:14px;padding:0 18px;cursor:pointer;transition:background .2s,transform .15s}
.tnc-go:hover{background:#fff}.tnc-go:active{transform:scale(.97)}.tnc-go:disabled{opacity:.6}
.tnc-msg{font-size:12.5px;color:#F3C3AE;margin:7px 6px 0}
.tnc-msg:empty{display:none}
.tnc .tnc-n{font-size:12px;line-height:1.45;color:rgba(246,241,234,.85);margin:8px 6px 0}.tnc-n a{color:inherit}
.tnc .tnc-ok{color:#F6F1EA;font-family:"Bellefair",serif;font-size:19px;text-align:center;padding:6px 0 4px}
.tnc-hp{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);opacity:0}
.tnc button:focus-visible{outline:2px solid #F6F1EA;outline-offset:2px}
.tnc-pill{display:none}
@media (max-width:700px){
  .tnc{bottom:14px;left:14px;width:auto;padding:0;border-radius:999px}
  .tnc .tnc-body{display:none}
  .tnc-pill{display:flex;align-items:center;gap:8px;border:0;background:none;color:#F6F1EA;font:inherit;font-size:14px;padding:10px 16px 10px 14px;cursor:pointer}
  .tnc-pill i{width:7px;height:7px;border-radius:50%;background:#E9CFA9;box-shadow:0 0 0 3px rgba(233,207,169,.25)}
  .tnc.open{left:14px;right:14px;border-radius:20px;padding:14px 14px 12px}
  .tnc.open .tnc-body{display:block}.tnc.open .tnc-pill{display:none}
}
@media (prefers-reduced-motion:reduce){.tnc{transition:none}}`;

  let root;
  const X_SVG = '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7"/></svg>';

  function show(animate) {
    const t = TXT[L()];
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('aside');
    root.className = 'tnc' + (animate ? '' : ' now');
    root.dir = L() === 'en' ? 'ltr' : 'rtl';
    root.lang = L();
    root.setAttribute('aria-label', t.title);
    root.innerHTML = `<button class="tnc-pill" type="button" aria-expanded="false"><i></i>${t.pill}</button>
<div class="tnc-body">
  <div class="tnc-top"><div><div class="tnc-t">${t.title}</div><div class="tnc-s">${t.sub}</div></div><button class="tnc-x" type="button" aria-label="${t.close}">${X_SVG}</button></div>
  <form novalidate>
    <input class="tnc-hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">
    <div class="tnc-f"><input name="email" type="email" autocomplete="email" inputmode="email" maxlength="160" placeholder="${t.email}" aria-label="${t.email}" required><button class="tnc-go" type="submit">${t.go}</button></div>
    <div class="tnc-msg" role="status"></div>
    <p class="tnc-n">${t.agree} <a href="/privacy/">${t.priv}</a></p>
  </form>
</div>`;
    document.body.appendChild(root);
    root.querySelector('.tnc-x').addEventListener('click', () => { remember('later'); hide(); });
    const pill = root.querySelector('.tnc-pill');
    pill.addEventListener('click', () => { root.classList.add('open'); pill.setAttribute('aria-expanded', 'true'); setTimeout(() => root.querySelector('input[name=email]').focus(), 50); });
    root.querySelector('form').addEventListener('submit', submit);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('on')));
  }

  function hide() {
    root.classList.remove('now', 'on');
    setTimeout(() => root.remove(), 700);
  }

  async function submit(e) {
    e.preventDefault();
    const t = TXT[L()], f = e.target, msg = f.querySelector('.tnc-msg'), box = f.querySelector('.tnc-f'), btn = f.querySelector('.tnc-go');
    msg.textContent = ''; box.classList.remove('bad');
    if (f.elements.company.value) return done();
    const email = f.elements.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { box.classList.add('bad'); msg.textContent = t.bad; f.elements.email.focus(); return; }
    btn.disabled = true;
    const toSendmsg = fetch('https://panel.sendmsg.co.il/AddUserFromSite.aspx', {
      method: 'POST', mode: 'no-cors', keepalive: true,
      body: new URLSearchParams({ id: '197', form: 'a26c8073-232d-4f0b-8b24-83abefd7b7b3', email, 'FAKE-I_agree': 'true' })
    }).then(() => true, () => false);
    const [a, b] = await Promise.all([toSendmsg, saveLead(email)]);
    if (a || b) { remember('joined'); done(); }
    else { msg.textContent = t.fail; btn.disabled = false; }
  }

  function done() {
    root.querySelector('.tnc-body').innerHTML = `<div class="tnc-ok" role="status">${TXT[L()].ok}</div>`;
    setTimeout(hide, 3500);
  }

  // same row the /newsletter/ page saves, so it lands in the admin "נרשמים לניוזלטר" tab.
  // The form asks only for an email, so the name is the part before the @.
  async function saveLead(email) {
    try {
      const C = window.TO_CONFIG || await loadConfig();
      if (!C || !C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return false;
      const headers = { apikey: C.SUPABASE_ANON_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
      if (/^eyJ/.test(C.SUPABASE_ANON_KEY)) headers.Authorization = 'Bearer ' + C.SUPABASE_ANON_KEY;
      let sid = null; try { sid = sessionStorage.getItem('to-sid'); } catch (e) {}
      const r = await fetch(C.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/leads', { method: 'POST', headers, keepalive: true,
        body: JSON.stringify({ name: email.split('@')[0].slice(0, 120), phone: null, email, message: MARK, source: MARK, lang: L(), session_id: sid }) });
      return r.ok;
    } catch (e) { return false; }
  }
  function loadConfig() {
    return new Promise(res => {
      const s = document.createElement('script'); s.src = '/js/config.js';
      s.onload = () => res(window.TO_CONFIG); s.onerror = () => res(null);
      document.head.appendChild(s);
    });
  }

  if (force) { setTimeout(() => show(true), 1000); return; }
  let spent = 0; try { spent = +sessionStorage.getItem(MS) || 0; } catch (e) {}
  if (spent >= DELAY) { show(false); return; }       // already earned on an earlier page: just be there
  let last = Date.now();
  const timer = setInterval(() => {
    const now = Date.now();
    if (document.visibilityState === 'visible') spent += Math.min(now - last, 5000);
    last = now;
    try { sessionStorage.setItem(MS, String(spent)); } catch (e) {}
    if (spent >= DELAY) { clearInterval(timer); show(true); }
  }, 1000);
  document.addEventListener('visibilitychange', () => { last = Date.now(); });
})();
