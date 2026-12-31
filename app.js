
/* Wellora frontend – vanilla JS single page app */
const $app = document.getElementById('app');
const S = { token: localStorage.getItem('wl_token'), email: localStorage.getItem('wl_email'), tmp: {} };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LOGO = (c = '') => `<div class="logo ${c}">🌿 WELLORA</div>`;
const CAT = { food: { label: 'Food', emoji: '🍎', banner: '🥦🥕🍞🥛', cls: 'food' }, cosmetics: { label: 'Cosmetics', emoji: '🧴', banner: '🧴💄🧼🌸', cls: 'cos' } };

/* ===== WELLORA LANGUAGE SYSTEM ===== */

const WELLORA_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी - Hindi' },
  { code: 'kn', name: 'ಕನ್ನಡ - Kannada' },
  { code: 'ta', name: 'தமிழ் - Tamil' },
  { code: 'te', name: 'తెలుగు - Telugu' },
  { code: 'ml', name: 'മലയാളം - Malayalam' },
  { code: 'mr', name: 'मराठी - Marathi' },
  { code: 'gu', name: 'ગુજરાતી - Gujarati' },
  { code: 'bn', name: 'বাংলা - Bengali' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ - Punjabi' },
  { code: 'ur', name: 'اردو - Urdu' },
  { code: 'or', name: 'ଓଡ଼ିଆ - Odia' },
  { code: 'as', name: 'অসমীয়া - Assamese' },
  { code: 'es', name: 'Español - Spanish' },
  { code: 'fr', name: 'Français - French' },
  { code: 'de', name: 'Deutsch - German' },
  { code: 'pt', name: 'Português - Portuguese' },
  { code: 'ar', name: 'العربية - Arabic' },
  { code: 'zh-CN', name: '中文 - Chinese' },
  { code: 'ja', name: '日本語 - Japanese' },
  { code: 'ko', name: '한국어 - Korean' }
];

let welloraLanguage =
  localStorage.getItem('wellora_language') || 'en';

function changeWelloraLanguage(code) {
  welloraLanguage = code;
  localStorage.setItem('wellora_language', code);

  document.cookie =
    'googtrans=/en/' + code + ';path=/;max-age=31536000;SameSite=Lax';

  const selector = document.querySelector('.goog-te-combo');

  if (selector) {
    selector.value = code;
    selector.dispatchEvent(new Event('change'));
  } else {
    location.reload();
  }
}

function syncWelloraLanguageSelector() {
  const selector = document.getElementById('welloraLanguage');
  if (selector) selector.value = welloraLanguage;
}

function languageSelector(label, className = 'language-box') {
  return `<div class="${className}">
    <label for="welloraLanguage">${label}</label>
    <select id="welloraLanguage" onchange="changeWelloraLanguage(this.value)">
      ${WELLORA_LANGUAGES.map(language => `
        <option value="${language.code}" ${welloraLanguage === language.code ? 'selected' : ''}>
          ${language.name}
        </option>
      `).join('')}
    </select>
    <p>Choose your preferred language for Wellora.</p>
  </div>`;
}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600);
}

async function api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(S.token ? { Authorization: 'Bearer ' + S.token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch (e) { /* empty */ }
  if (res.status === 401 && S.token) { logout(true); throw new Error(data.error || 'Session expired.'); }
  if (!res.ok) { const e = new Error(data.error || 'Request failed.'); e.data = data; throw e; }
  return data;
}

function setSession(token, email) {
  S.token = token; S.email = email;
  localStorage.setItem('wl_token', token); localStorage.setItem('wl_email', email);
}

function logout(silent) {
  S.token = null; localStorage.removeItem('wl_token'); localStorage.removeItem('wl_email');
  location.hash = '#/login'; if (!silent) toast('Logged out');
}

const go = (h) => { location.hash = h; };
const val = (id) => (document.getElementById(id) || {}).value || '';
const showErr = (m) => { const e = document.getElementById('err'); if (e) { e.textContent = m; e.style.display = m ? 'block' : 'none'; } };
const errBox = '<div id="err" class="err" style="display:none"></div>';
const pwField = (id, ph) => `<div class="field">🔒<input id="${id}" type="password" placeholder="${ph}" autocomplete="off"><button type="button" class="eye" onclick="const i=document.getElementById('${id}');i.type=i.type==='password'?'text':'password'" aria-label="Show or hide password">👁</button></div>`;

async function submit(btn, fn) {
  btn.disabled = true; showErr('');
  try { await fn(); } catch (e) { showErr(e.message); } finally { btn.disabled = false; }
}

/* ---------- pages ---------- */
const pages = {};

pages.welcome = () => `<div class="screen center"><div class="hero">${LOGO('big')}<p class="tag">Know What's Inside. Choose What's Right.</p><div class="emoji-row">🧺🥗🧴🌿</div></div>
<h1>Scan. Understand. Decide.</h1><p class="sub">Check the ingredients in your food and cosmetic products before you buy.</p>
${languageSelector('🌐 Select Your Language')}
<button class="btn" onclick="go('#/register')">Get Started</button><p class="small">Already have an account? <button class="link" onclick="go('#/login')">Login</button></p></div>`;

pages.register = () => `<div class="screen center"><button class="back" onclick="go('#/welcome')" aria-label="Back">‹</button>${LOGO()}<h1>Create Your Account</h1><p class="sub">Only your email and a password.</p>${errBox}
<div class="field">✉️<input id="email" type="email" placeholder="Email address" autocomplete="email"></div>${pwField('pw', 'Password (min 8 characters)')}${pwField('pw2', 'Confirm password')}
<button class="btn" id="go">Create Account</button><p class="small">Already have an account? <button class="link" onclick="go('#/login')">Login</button></p></div>`;

pages.register.init = () => document.getElementById('go').onclick = (e) => submit(e.target, async () => {
  const d = await api('/auth/register', 'POST', { email: val('email'), password: val('pw'), confirm: val('pw2') });
  S.tmp = { email: d.email, purpose: 'verify', devOtp: d.devOtp }; go('#/otp');
});


pages.login = () => `
<div class="screen center">
  <button class="back" onclick="go('#/welcome')" aria-label="Back">‹</button>

  ${LOGO()}

  <h1>Welcome Back!</h1>
  <p class="sub">Login to continue</p>

  ${errBox}

  <div class="field">✉️
    <input id="email" type="email" placeholder="Email address" autocomplete="email">
  </div>

  ${pwField('pw', 'Password')}

  <div style="text-align:right">
    <button class="link" onclick="go('#/forgot')">Forgot Password?</button>
  </div>

  <button class="btn" id="go">Login</button>

  <p class="small">
    Don't have an account?
    <button class="link" onclick="go('#/register')">Create Account</button>
  </p>
</div>
`;

pages.login.init = () => {
  syncWelloraLanguageSelector();

  document.getElementById('go').onclick = (e) =>
    submit(e.target, async () => {
      try {
        const d = await api('/auth/login', 'POST', {
          email: val('email'),
          password: val('pw')
        });

        setSession(d.token, d.email);
        go('#/home');

      } catch (err) {
        if (err.data && err.data.needsVerify) {
          S.tmp = {
            email: err.data.email,
            purpose: 'verify',
            devOtp: err.data.devOtp
          };

          go('#/otp');
          return;
        }

        throw err;
      }
    });
};


pages.login.init = () => document.getElementById('go').onclick = (e) => submit(e.target, async () => {
  try {
    const d = await api('/auth/login', 'POST', { email: val('email'), password: val('pw') });
    setSession(d.token, d.email); go('#/home');
  } catch (err) {
    if (err.data && err.data.needsVerify) { S.tmp = { email: err.data.email, purpose: 'verify', devOtp: err.data.devOtp }; go('#/otp'); return; }
    throw err;
  }
});

pages.forgot = () => `<div class="screen center"><button class="back" onclick="go('#/login')" aria-label="Back">‹</button>${LOGO()}<h1>Forgot Password?</h1><p class="sub">Enter your registered email. We'll send you an OTP to reset your password.</p>${errBox}
<div class="field">✉️<input id="email" type="email" placeholder="Email address"></div><button class="btn" id="go">Send OTP</button>
<p class="small"><button class="link" onclick="go('#/login')">Back to Login</button></p></div>`;

pages.forgot.init = () => document.getElementById('go').onclick = (e) => submit(e.target, async () => {
  const d = await api('/auth/forgot', 'POST', { email: val('email') });
  S.tmp = { email: d.email, purpose: 'reset', devOtp: d.devOtp }; go('#/otp');
});

pages.otp = () => {
  if (!S.tmp.email) { go('#/login'); return ''; }
  return `<div class="screen center"><button class="back" onclick="history.back()" aria-label="Back">‹</button>${LOGO()}<h1>Enter OTP</h1><p class="sub">We have sent a 6-digit code to ${esc(S.tmp.email)}</p>${errBox}
${S.tmp.devOtp ? `<div class="info">Demo mode (no email server): your OTP is <b>${esc(S.tmp.devOtp)}</b></div>` : ''}
<div class="otp">${[0, 1, 2, 3, 4, 5].map((i) => `<input maxlength="1" inputmode="numeric" data-i="${i}" aria-label="Digit ${i + 1}">`).join('')}</div>
<button class="btn" id="go">Verify</button><p class="small" id="rs">Resend OTP in <span id="cd">45</span>s</p></div>`;
};

pages.otp.init = () => {
  const boxes = [...document.querySelectorAll('.otp input')];
  if (!boxes.length) return;
  boxes.forEach((b, i) => {
    b.oninput = () => { b.value = b.value.replace(/\D/g, ''); if (b.value && boxes[i + 1]) boxes[i + 1].focus(); };
    b.onkeydown = (e) => { if (e.key === 'Backspace' && !b.value && boxes[i - 1]) boxes[i - 1].focus(); };
    b.onpaste = (e) => { const t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (t) { e.preventDefault(); t.split('').forEach((c, k) => boxes[k] && (boxes[k].value = c)); } };
  });
  boxes[0].focus();
  let n = 45; const cd = document.getElementById('cd');
  const timer = setInterval(() => {
    if (!document.getElementById('cd')) return clearInterval(timer);
    n--; if (n > 0) cd.textContent = String(n).padStart(2, '0');
    else { clearInterval(timer); document.getElementById('rs').innerHTML = '<button class="link" id="resend">Resend OTP</button>'; document.getElementById('resend').onclick = resend; }
  }, 1000);

  async function resend() {
    try {
      const d = await api('/auth/resend', 'POST', { email: S.tmp.email, purpose: S.tmp.purpose });
      S.tmp.devOtp = d.devOtp; toast('A new OTP has been sent'); route();
    } catch (e) { showErr(e.message); }
  }

  document.getElementById('go').onclick = (e) => submit(e.target, async () => {
    const code = boxes.map((b) => b.value).join('');
    if (code.length < 6) throw new Error('Enter the 6-digit code.');
    const d = await api('/auth/verify', 'POST', { email: S.tmp.email, code, purpose: S.tmp.purpose });
    if (S.tmp.purpose === 'verify') { setSession(d.token, d.email); S.tmp = {}; toast('Email verified'); go('#/home'); }
    else { S.tmp.resetToken = d.resetToken; go('#/reset'); }
  });
};

pages.reset = () => S.tmp.resetToken ? `<div class="screen center">${LOGO()}<h1>Set New Password</h1><p class="sub">Choose a strong password.</p>${errBox}${pwField('pw', 'New password')}${pwField('pw2', 'Confirm new password')}<button class="btn" id="go">Update Password</button></div>` : (go('#/login'), '');

pages.reset.init = () => { const b = document.getElementById('go'); if (b) b.onclick = (e) => submit(e.target, async () => {
  await api('/auth/reset', 'POST', { resetToken: S.tmp.resetToken, password: val('pw'), confirm: val('pw2') });
  S.tmp = {}; toast('Password updated. A confirmation email was sent.'); go('#/login');
}); };

/* ---- app shell ---- */
const bar = (title, back) => `<div class="bar">${back ? `<button class="back" style="padding:0" onclick="${back === true ? 'history.back()' : `go('${back}')`}" aria-label="Back">‹</button>` : `<button class="icon-btn" onclick="menu()" aria-label="Menu">☰</button>`}<div class="logo sm">${title || '🌿 WELLORA'}</div><button class="icon-btn" onclick="go('#/history')" aria-label="Scan history">🕘</button></div>`;

window.menu = () => {
  const d = document.createElement('div'); d.className = 'drawer-bg';
  d.innerHTML = `<div class="drawer"><div class="drawer-menu">${[['🏠', 'Home', '#/home'], ['📖', 'Guidelines', '#/guidelines'], ['🔑', 'Change Password', '#/password']].map((m) => `<button data-h="${m[2]}">${m[0]} ${m[1]}</button>`).join('')}
    ${languageSelector('⚙️ Settings · Language', 'language-box drawer-language')}
    <button data-h="out">🚪 Logout</button>
  </div></div>`;
  d.onclick = (e) => { const h = e.target.dataset.h; if (h === 'out') logout(); else if (h) go(h); if (h || e.target === d || e.target.classList.contains('drawer')) d.remove(); };
  document.body.appendChild(d);
};

pages.home = () => `<div class="screen">${bar()}
<button class="scan-card" onclick="go('#/scan/food')"><span class="cam">📷</span><span><b>Scan Product</b><span class="tag">Take a photo or upload an image</span></span></button>
<div class="grid2">${['food', 'cosmetics'].map((c) => `<div class="cat ${CAT[c].cls}"><span class="big">${CAT[c].emoji}</span><b>${CAT[c].label}</b>
<button onclick="go('#/list/${c}')">📋 My List</button><button onclick="go('#/search/${c}')">🔍 Search &amp; Add</button></div>`).join('')}</div>
<div class="tiles"><button class="tile" onclick="go('#/list/food')"><span>📝</span>My Lists</button><button class="tile" onclick="go('#/history')"><span>🕘</span>Scan History</button><button class="tile" onclick="go('#/guidelines')"><span>📖</span>Guidelines</button></div></div>`;

pages.section = (cat) => `<div class="screen">${bar(CAT[cat].emoji + ' ' + CAT[cat].label, '#/home')}<div class="banner ${CAT[cat].cls}">${CAT[cat].banner}</div>
<div class="grid2" style="margin:0 0 8px"><button class="tile" onclick="go('#/list/${cat}')"><span>📋</span>My List</button><button class="tile" onclick="go('#/search/${cat}')"><span>🔍</span>Search &amp; Add</button></div>
<h2>Popular Ingredients</h2><div class="chips" id="pop"></div><p class="small"><button class="link" onclick="go('#/search/${cat}')">View All →</button></p></div>`;

pages.section.init = async (cat) => {
  const list = await api(`/ingredients?category=${cat}&popular=1`);
  document.getElementById('pop').innerHTML = list.map((i) => `<button class="chip" onclick="go('#/ingredient/${i.id}')">${esc(i.name)}</button>`).join('');
};

pages.list = (cat) => `<div class="screen">${bar('My ' + CAT[cat].label + ' List', '#/' + cat)}${errBox}
<button class="btn ghost" style="margin:0 0 14px" onclick="go('#/search/${cat}')">+ Add Ingredient</button><div id="items"></div></div>`;

pages.list.init = async (cat) => {
  const items = await api('/lists/' + cat);
  const box = document.getElementById('items');
  box.innerHTML = items.length ? items.map((i) => `<div class="card item"><span><span class="nm">${esc(i.name)}</span><span class="badge ${i.reason}">${i.reason}</span></span><button class="del" data-id="${i.id}" aria-label="Delete ${esc(i.name)}">🗑</button></div>`).join('')
    : '<div class="empty">Your list is empty.<br>Add ingredients you want to avoid.</div>';
  box.querySelectorAll('.del').forEach((b) => b.onclick = async () => { if (!confirm('Delete this ingredient?')) return; try { await api(`/lists/${cat}/${b.dataset.id}`, 'DELETE'); toast('Deleted'); route(); } catch (e) { showErr(e.message); } });
};

pages.search = (cat) => `<div class="screen">${bar('Search & Add', '#/' + cat)}${errBox}
<div class="field">🔍<input id="q" placeholder="Search ${CAT[cat].label.toLowerCase()} ingredients" autocomplete="off"></div><div id="res"></div>
<h2>Not found? Add your own</h2><div class="field"><input id="own" placeholder="Custom ingredient name"></div>
<select id="why"><option>Allergy</option><option selected>skip list</option><option>Other</option></select><button class="btn" id="addown">Add to My List</button></div>`;

pages.search.init = (cat) => {
  const res = document.getElementById('res');
  async function load() {
    const l = await api(`/ingredients?category=${cat}&q=${encodeURIComponent(val('q'))}`);
    res.innerHTML = l.length ? l.map((i) => `<div class="card item"><button class="link" style="text-decoration:none;color:inherit;text-align:left;flex:1" onclick="go('#/ingredient/${i.id}')"><span class="nm">${esc(i.name)}</span> <span class="tag">${esc(i.tag)}</span></button><button class="chip" data-id="${i.id}">+ Add</button></div>`).join('') : '<div class="empty">No matches.</div>';
    res.querySelectorAll('[data-id]').forEach((b) => b.onclick = () => add({ ingredientId: b.dataset.id, reason: b.dataset.id && (l.find((x) => x.id === b.dataset.id).tag === 'Allergen' ? 'Allergy' : 'skip list') }));
  }
  async function add(body) { try { await api('/lists/' + cat, 'POST', body); toast('Added to your list'); showErr(''); } catch (e) { showErr(e.message); } }
  let t; document.getElementById('q').oninput = () => { clearTimeout(t); t = setTimeout(() => load().catch((e) => showErr(e.message)), 200); };
  document.getElementById('addown').onclick = async () => { await add({ name: val('own'), reason: val('why') }); document.getElementById('own').value = ''; };
  load().catch((e) => showErr(e.message));
};

pages.ingredient = (id) => `<div class="screen">${bar('Ingredient Details', true)}${errBox}<div id="d"></div></div>`;

pages.ingredient.init = async (id) => {
  const i = await api('/ingredients/' + id);
  document.getElementById('d').innerHTML = `<div class="card"><h1 style="margin:0">${esc(i.name)}</h1><span class="tag">${CAT[i.category].label}</span><span class="badge ${i.tag === 'Allergen' ? 'Allergy' : 'skip list'}">${esc(i.tag)}</span></div>
<h2>Common uses</h2><p>${esc(i.uses)}</p><h2>Safety information</h2><p>${esc(i.safety)}</p><h2>Sources</h2><p>${i.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener" style="color:var(--g)">${esc(s.name)}</a>`).join(' | ')}</p>
<button class="btn" id="add" style="margin-top:18px">Add to My List</button>`;
  document.getElementById('add').onclick = async () => { try { await api('/lists/' + i.category, 'POST', { ingredientId: i.id, reason: i.tag === 'Allergen' ? 'Allergy' : 'skip list' }); toast('Added to your list'); } catch (e) { showErr(e.message); } };
};

const SLIDES = [['📷', 'Scan the Product', 'Open the camera or upload an image. Make sure the label is clear and well-lit.'], ['🔤', 'Extract Text', 'Wellora reads the ingredient text from your photo.'], ['✏️', 'Review & Correct', 'Fix any words the scanner got wrong.'], ['🔍', 'Compare with Your List', 'Ingredients are matched against your saved list.'], ['⚠️', 'View Results', 'See which ingredients match and why they matter.'], ['🌿', 'Start Using WELLORA', 'Build your lists and scan with confidence.']];

pages.guidelines = () => `<div class="screen">${bar('Guidelines', '#/home')}<div class="tag" style="text-align:right" id="cnt"></div><div class="slide" id="sl"></div><div class="dots" id="dots"></div>
<div class="row"><button class="icon-btn" id="prev" aria-label="Previous">‹</button><button class="btn" id="next" style="width:auto;padding:12px 28px">Next</button></div></div>`;

pages.guidelines.init = () => {
  let n = 0;
  const draw = () => {
    const s = SLIDES[n];
    document.getElementById('sl').innerHTML = `<div class="big">${s[0]}</div><h1>${n + 1}. ${s[1]}</h1><p class="sub">${s[2]}</p>`;
    document.getElementById('cnt').textContent = `${n + 1}/${SLIDES.length}`;
    document.getElementById('dots').innerHTML = SLIDES.map((_, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('');
    document.getElementById('next').textContent = n === SLIDES.length - 1 ? 'Start Using WELLORA' : 'Next';
  };
  document.getElementById('prev').onclick = () => { n = Math.max(0, n - 1); draw(); };
  document.getElementById('next').onclick = () => { if (n === SLIDES.length - 1) go('#/home'); else { n++; draw(); } };
  draw();
};

pages.password = () => `<div class="screen">${bar('Change Password', '#/home')}${errBox}${pwField('cur', 'Current password')}${pwField('pw', 'New password (min 8)')}<button class="btn" id="go">Update Password</button></div>`;

pages.password.init = () => document.getElementById('go').onclick = (e) => submit(e.target, async () => {
  await api('/auth/change-password', 'POST', { current: val('cur'), password: val('pw') }); toast('Password updated'); go('#/home');
});

/* ---- scan flow ---- */
pages.scan = (cat) => `<div class="screen">${bar('Scan Product', '#/home')}${errBox}
<div class="steps"><span class="on">1 Capture</span><span class="on">2 Extract</span><span class="on">3 Review</span><span>4 Compare</span><span>5 Results</span></div>
<div class="seg"><button data-c="food" class="${cat === 'food' ? 'on' : ''}">🍎 Food</button><button data-c="cosmetics" class="${cat === 'cosmetics' ? 'on' : ''}">🧴 Cosmetics</button></div>
<div class="field"><input id="pname" placeholder="Product name (optional)"></div>
<img id="prev" class="preview" alt="Product preview" style="display:none">
<input id="file" type="file" accept="image/*" capture="environment" hidden>
<button class="btn ghost" id="pick" style="margin:0 0 10px">📷 Take photo / Upload image</button>
<div class="info" id="ocr" style="display:none"></div>
<textarea id="txt" placeholder="Ingredient text appears here after scanning. You can also type or paste it, e.g. Wheat flour, Sugar, Milk solids, Peanut flour"></textarea>
<button class="btn" id="go">Compare with My List</button></div>`;

pages.scan.init = (cat) => {
  document.querySelectorAll('.seg button').forEach((b) => b.onclick = () => go('#/scan/' + b.dataset.c));
  const file = document.getElementById('file'), info = document.getElementById('ocr');
  document.getElementById('pick').onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files[0]; if (!f) return;
    const img = document.getElementById('prev'); img.src = URL.createObjectURL(f); img.style.display = 'block';
    info.style.display = 'block'; info.textContent = 'Reading text from image…';
    try {
      if (!window.Tesseract) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'; s.onload = ok; s.onerror = () => no(new Error('offline')); document.head.appendChild(s); });
      const r = await window.Tesseract.recognize(f, 'eng', { logger: (m) => { if (m.status === 'recognizing text') info.textContent = `Reading text… ${Math.round(m.progress * 100)}%`; } });
      document.getElementById('txt').value = r.data.text.replace(/\n+/g, ' ').trim();
      info.textContent = 'Text extracted. Please review and correct it before comparing.';
    } catch (e) { info.textContent = 'Could not read the image automatically. Please type the ingredients below.'; }
  };
  document.getElementById('go').onclick = (e) => submit(e.target, async () => {
    const r = await api('/scan', 'POST', { category: cat, text: val('txt'), productName: val('pname') });
    go('#/result/' + r.id);
  });
};

const when = (t) => new Date(t).toLocaleString([], { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

pages.history = () => `<div class="screen">${bar('Scan History', '#/home')}${errBox}<div id="h"></div></div>`;

pages.history.init = async () => {
  const l = await api('/history'); const box = document.getElementById('h');
  box.innerHTML = l.length ? l.map((h) => `<div class="card item"><button class="link" style="text-decoration:none;color:inherit;text-align:left;flex:1" onclick="go('#/result/${h.id}')"><span class="nm">${esc(h.productName)}</span><br><span class="tag">${CAT[h.category].label} · ${when(h.date)}</span><br>${h.matches ? `<span class="badge Allergy">⚠ ${h.matches} match${h.matches > 1 ? 'es' : ''}</span>` : '<span class="badge ok">No match</span>'}</button><button class="del" data-id="${h.id}" aria-label="Delete scan">🗑</button></div>`).join('') : '<div class="empty">No scans yet.<br>Scan a product to see it here.</div>';
  box.querySelectorAll('.del').forEach((b) => b.onclick = async () => { if (!confirm('Delete this scan?')) return; await api('/history/' + b.dataset.id, 'DELETE'); toast('Scan deleted'); route(); });
};


/* ---------- RESULT PAGE WITH WORKING AI BUTTON ---------- */

pages.result = () => `
<div class="screen">
  ${bar('Results', '#/home')}
  ${errBox}
  <div id="r"></div>
</div>
`;

pages.result.init = async (id) => {
  const container = document.getElementById('r');

  try {
    const r = await api('/history/' + id);
    const c = CAT[r.category];
    const scannedProductName = String(r.productName || '');
    const initialProductName =
      scannedProductName.toLowerCase() === 'unnamed product'
        ? ''
        : scannedProductName;

    container.innerHTML = `
      <div class="res-head">
        <div class="pic">${c.emoji}</div>
        <div>
          <b>${esc(r.productName)}</b>
          <div class="tag">${c.label} · ${when(r.date)}</div>
        </div>
      </div>

      <h2>Detected Ingredients</h2>

      <div>
        ${(r.ingredients || []).map(i => `
          <div class="r-row">
            <span>${esc(i.name)}</span>
            ${
              i.match
                ? `<span class="bad">⚠ ${esc(i.reason)} match (${esc(i.listName)})</span>`
                : '<span class="tag">No match</span>'
            }
          </div>
        `).join('')}
      </div>

      <p class="small">
        ${r.matches} of ${r.total} ingredients match your saved list (${r.percent}%).
      </p>

      ${
        r.matches
          ? '<div class="alert">⚠ This product contains ingredients that match your saved avoid list.</div>'
          : '<div class="alert ok">✓ No matches with your saved list.</div>'
      }

      <div class="ai-insights">
        <div class="ai-heading">
          <span class="ai-sparkle">🔎</span>
          <h2>Search Product</h2>
        </div>

        <p class="ai-status">
          Enter a product name to browse Google for details, ingredients, pros and cons.
        </p>

        <label class="ai-product-label" for="aiProductName">Product name</label>
        <div class="field ai-product-field">
          🔎<input id="aiProductName" type="text" maxlength="100"
            placeholder="Brand and product name"
            value="${esc(initialProductName)}" autocomplete="off">
        </div>

        <button class="btn ghost" id="googleProductSearch" type="button">
          🌐 Search Google
        </button>

        <p class="ai-status" id="googleSearchMessage" aria-live="polite" hidden></p>
      </div>

      <button class="btn" style="margin-top:16px"
        onclick="go('#/scan/${r.category}')">
        Scan Another Product
      </button>
    `;

    const googleSearchButton = document.getElementById('googleProductSearch');
    const googleSearchMessage = document.getElementById('googleSearchMessage');
    const aiProductInput = document.getElementById('aiProductName');

    aiProductInput.addEventListener('input', () => {
      googleSearchMessage.textContent = '';
      googleSearchMessage.hidden = true;
    });

    googleSearchButton.onclick = () => {
      const productName = aiProductInput.value.trim();
      if (!productName) {
        googleSearchMessage.textContent = 'Enter a product name to search Google.';
        googleSearchMessage.hidden = false;
        aiProductInput.focus();
        return;
      }

      googleSearchMessage.textContent = '';
      const query = `${productName} ${r.category} product ingredients pros and cons`;
      const searchUrl = new URL('https://www.google.com/search');
      searchUrl.searchParams.set('q', query);
      window.open(searchUrl.href, '_blank', 'noopener,noreferrer');
    };

  } catch (error) {
    container.innerHTML = `
      <div class="alert">
        Unable to load scan results. Please try again.
      </div>
    `;

    console.error('Results error:', error);
  }
};


/* ---------- router ---------- */
const PUBLIC = ['welcome', 'register', 'login', 'forgot', 'otp', 'reset'];

function tabs(name, arg) {
  const t = [['🏠', 'Home', '#/home', 'home'], ['🍎', 'Food', '#/food', 'food'], ['📷', 'Scan', '#/scan/food', 'scan'], ['🧴', 'Beauty', '#/cosmetics', 'cosmetics'], ['🕘', 'History', '#/history', 'history']];
  const cur = name === 'section' ? arg : name;
  return `<nav class="tabs">${t.map((x) => `<button class="${x[3] === cur ? 'on' : ''} ${x[3] === 'scan' ? 'mid' : ''}" onclick="go('${x[2]}')" aria-label="${x[1]}"><span>${x[0]}</span><small>${x[1]}</small></button>`).join('')}</nav>`;
}

async function route() {
  const parts = (location.hash.replace(/^#\//, '') || (S.token ? 'home' : 'welcome')).split('/');
  let name = parts[0], arg = parts[1];
  if (['food', 'cosmetics'].includes(name)) { arg = name; name = 'section'; }
  if (!pages[name]) name = S.token ? 'home' : 'welcome';
  if (!PUBLIC.includes(name) && !S.token) return go('#/login');
  if (PUBLIC.includes(name) && S.token && ['welcome', 'login', 'register'].includes(name)) return go('#/home');
  if (['list', 'search', 'scan'].includes(name) && !CAT[arg]) arg = 'food';
  $app.innerHTML = pages[name](arg) || '';
  if (!PUBLIC.includes(name)) $app.insertAdjacentHTML('beforeend', tabs(name, arg));
  window.scrollTo(0, 0);
  if (pages[name].init) { try { await pages[name].init(arg); } catch (e) { showErr(e.message); } }
}

// Wellora visual startup: rotating pastel palette + short splash screen.
(function startWelloraVisuals() {
  const palettes = [
    ['#c7a7ff','#a0eee0','#ffc1dc','#b7d5ff'],
    ['#ffc0d9','#ffe0a8','#cbb8ff','#a8e9df'],
    ['#a8e9df','#b8d4ff','#e4c2ff','#ffd0b7'],
    ['#d2baff','#ffbdd8','#b5e8ff','#c7f0d5']
  ];
  let paletteIndex = 0;

  const applyPalette = () => {
    const p = palettes[paletteIndex];
    ['--scene-a','--scene-b','--scene-c','--scene-d'].forEach((key,i) => {
      document.documentElement.style.setProperty(key,p[i]);
    });
    paletteIndex = (paletteIndex + 1) % palettes.length;
  };

  applyPalette();
  window.setInterval(applyPalette, 9000);

  const intro = document.getElementById('wellora-intro');
  if (intro) {
    const hideIntro = () => window.setTimeout(() => intro.classList.add('is-hidden'), 1900);
    if (document.readyState === 'complete') hideIntro();
    else window.addEventListener('load', hideIntro, { once:true });
    window.setTimeout(() => intro.classList.add('is-hidden'), 4500);
  }
})();

window.addEventListener('hashchange', route);
route();
