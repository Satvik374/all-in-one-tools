/* ============================================================
   Shared site script: header/footer, theme, search, helpers.
   Loaded on every page. Tool pages also load their own module.
   ============================================================ */

/* ---------- Icon set (inline SVG, stroke-based) ---------- */
const ICONS = {
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 16v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M7 11l5 5 5-5"/><path d="M5 20h14"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>',
};

/* category accent for tool icons by gradient class */
function gradClassFor(cat) {
  return { pdf: 'g-pink', image: 'g-brand', gen: 'g-green', calc: 'g-amber' }[cat] || 'g-brand';
}

/* ---------- Header / Footer injection ---------- */
function buildChrome() {
  const root = location.pathname.includes('/tools/') ? '../' : './';
  const header = document.querySelector('[data-site-header]');
  if (header) {
    header.className = 'site-header';
    header.innerHTML = `
      <div class="container">
        <a class="brand" href="${root}index.html">
          <span class="logo">${ICONS.bolt}</span>
          <span>All-in-One <span style="color:var(--text-faint);font-weight:600">Tools</span></span>
        </a>
        <div class="header-spacer"></div>
        <nav class="header-links">
          <a href="${root}index.html#ai">AI</a>
          <a href="${root}index.html#pdf">PDF</a>
          <a href="${root}index.html#image">Image</a>
          <a href="${root}index.html#gen">Generators</a>
          <a href="${root}index.html#calc">Calculators</a>
        </nav>
        <button class="icon-btn" id="themeToggle" aria-label="Toggle theme"></button>
      </div>`;
    const btn = header.querySelector('#themeToggle');
    btn.addEventListener('click', toggleTheme);
    renderThemeIcon();
  }
  const footer = document.querySelector('[data-site-footer]');
  if (footer) {
    footer.className = 'site-footer';
    footer.innerHTML = `
      <div class="container">
        <span>© ${new Date().getFullYear()} All-in-One Tools · Built for privacy — everything runs in your browser.</span>
        <span class="privacy-badge">${ICONS.shield} No uploads · 100% local</span>
      </div>`;
  }
}

/* ---------- Theme ---------- */
function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); }
function currentTheme() { return document.documentElement.getAttribute('data-theme') || 'dark'; }
function renderThemeIcon() {
  const btn = document.querySelector('#themeToggle');
  if (btn) btn.innerHTML = currentTheme() === 'dark' ? ICONS.sun : ICONS.moon;
}
function toggleTheme() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next); localStorage.setItem('aiot-theme', next); renderThemeIcon();
}
(function initTheme() {
  const saved = localStorage.getItem('aiot-theme') || 'dark';
  applyTheme(saved);
})();

/* ============================================================
   Reusable helpers (exposed on window.AIO)
   ============================================================ */
const AIO = {
  icon: (name) => ICONS[name] || '',

  el(tag, attrs = {}, html) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') e.className = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    if (html != null) e.innerHTML = html;
    return e;
  },

  bytes(n) {
    if (n === 0 || n == null) return '0 B';
    const u = ['B', 'KB', 'MB', 'GB']; const i = Math.floor(Math.log(n) / Math.log(1024));
    return (n / Math.pow(1024, i)).toFixed(i ? 1 : 0) + ' ' + u[i];
  },

  toast(msg, type = 'ok') {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) { wrap = AIO.el('div', { class: 'toast-wrap' }); document.body.appendChild(wrap); }
    const ic = type === 'err' ? ICONS.warn : type === 'info' ? ICONS.info : ICONS.check;
    const t = AIO.el('div', { class: 'toast ' + type }, ic + '<span>' + msg + '</span>');
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(10px)'; setTimeout(() => t.remove(), 250); }, 3000);
  },

  download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = AIO.el('a', { href: url, download: filename });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  },

  /* Wire a dropzone element + hidden file input.
     opts: { accept, multiple, onFiles(fileArray) } */
  dropzone(zoneEl, inputEl, opts = {}) {
    const fire = (files) => {
      const arr = Array.from(files || []);
      if (!arr.length) return;
      if (opts.accept) {
        const ok = arr.filter(f => AIO._accepts(f, opts.accept));
        if (ok.length !== arr.length) AIO.toast('Some files were skipped (wrong type)', 'info');
        if (!ok.length) return;
        opts.onFiles(ok);
      } else opts.onFiles(arr);
    };
    zoneEl.addEventListener('click', () => inputEl.click());
    zoneEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputEl.click(); } });
    inputEl.addEventListener('change', () => { fire(inputEl.files); inputEl.value = ''; });
    ['dragenter', 'dragover'].forEach(ev => zoneEl.addEventListener(ev, e => { e.preventDefault(); zoneEl.classList.add('dragover'); }));
    ['dragleave', 'drop'].forEach(ev => zoneEl.addEventListener(ev, e => { e.preventDefault(); zoneEl.classList.remove('dragover'); }));
    zoneEl.addEventListener('drop', e => fire(e.dataTransfer.files));
  },

  _accepts(file, accept) {
    const types = accept.split(',').map(s => s.trim().toLowerCase());
    const name = file.name.toLowerCase(), mime = (file.type || '').toLowerCase();
    return types.some(t => {
      if (t.startsWith('.')) return name.endsWith(t);
      if (t.endsWith('/*')) return mime.startsWith(t.slice(0, -1));
      return mime === t;
    });
  },

  /* Backend base URL: same-origin when served by server.js, else assume local server.
     Override by setting localStorage 'aiot-api' to a full base URL. */
  apiBase() {
    const override = localStorage.getItem('aiot-api');
    if (override) return override.replace(/\/$/, '');
    if (location.protocol === 'file:') return 'http://localhost:3000';
    return '';
  },
  async api(path, options) {
    const r = await fetch(AIO.apiBase() + path, options);
    let data; try { data = await r.json(); } catch { data = {}; }
    if (!r.ok) throw new Error(data.error || ('Request failed (' + r.status + ')'));
    return data;
  },

  readAsDataURL: (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }),
  readAsArrayBuffer: (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsArrayBuffer(file); }),

  loadImage: (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }),

  /* Searchable dropdown. mount = empty element.
     items = [{code, name}], opts = { value, placeholder, onChange(code) }
     returns { value:()=>code, set(code), items(newItems) } */
  combo(mount, items, opts = {}) {
    mount.classList.add('combo');
    mount.innerHTML = `<button type="button" class="combo-input"></button>
      <div class="combo-pop hidden"><input class="combo-search" type="text" placeholder="${opts.placeholder || 'Search…'}" autocomplete="off"/><div class="combo-opts"></div></div>`;
    const btn = mount.querySelector('.combo-input');
    const pop = mount.querySelector('.combo-pop');
    const search = mount.querySelector('.combo-search');
    const list = mount.querySelector('.combo-opts');
    let data = items.slice(), value = opts.value || (data[0] && data[0].code), activeIdx = 0;

    const labelFor = (c) => { const it = data.find(d => d.code === c); return it ? `${it.code} — ${it.name}` : c; };
    const renderBtn = () => { btn.textContent = labelFor(value); };

    function renderList() {
      const q = search.value.trim().toLowerCase();
      const filtered = data.filter(d => !q || d.code.toLowerCase().includes(q) || d.name.toLowerCase().includes(q));
      list.innerHTML = '';
      if (!filtered.length) { list.innerHTML = '<div class="combo-empty">No matches</div>'; return; }
      activeIdx = Math.max(0, filtered.findIndex(d => d.code === value));
      filtered.forEach((d, i) => {
        const row = AIO.el('div', { class: 'combo-opt' + (i === activeIdx ? ' active' : ''), role: 'option' });
        if (d.code === value) row.setAttribute('aria-selected', 'true');
        row.innerHTML = `<span class="code">${d.code}</span><span class="name">${d.name}</span>`;
        row.addEventListener('mousedown', (e) => { e.preventDefault(); pick(d.code); });
        row.addEventListener('mouseenter', () => { activeIdx = i; highlight(); });
        list.appendChild(row);
      });
    }
    function highlight() { list.querySelectorAll('.combo-opt').forEach((r, i) => r.classList.toggle('active', i === activeIdx)); const a = list.children[activeIdx]; if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' }); }
    function open() { pop.classList.remove('hidden'); search.value = ''; renderList(); search.focus(); }
    function close() { pop.classList.add('hidden'); }
    function pick(code) { value = code; renderBtn(); close(); if (opts.onChange) opts.onChange(code); }

    btn.addEventListener('click', () => pop.classList.contains('hidden') ? open() : close());
    search.addEventListener('input', renderList);
    search.addEventListener('keydown', (e) => {
      const rows = list.querySelectorAll('.combo-opt');
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = Math.min(rows.length - 1, activeIdx + 1); highlight(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = Math.max(0, activeIdx - 1); highlight(); }
      else if (e.key === 'Enter') { e.preventDefault(); const r = rows[activeIdx]; if (r) pick(r.querySelector('.code').textContent); }
      else if (e.key === 'Escape') { close(); btn.focus(); }
    });
    document.addEventListener('click', (e) => { if (!mount.contains(e.target)) close(); });

    renderBtn();
    return {
      value: () => value,
      set: (code) => { value = code; renderBtn(); if (opts.onChange) opts.onChange(code); },
      items: (newItems) => { data = newItems.slice(); if (!data.find(d => d.code === value)) value = data[0] && data[0].code; renderBtn(); },
    };
  },

  /* progress bar element helper */
  progress(container, label) {
    container.innerHTML = `<div class="progress-label">${label || 'Working…'}</div><div class="progress"><span></span></div>`;
    const bar = container.querySelector('.progress > span');
    const lbl = container.querySelector('.progress-label');
    return { set: (p, text) => { bar.style.width = Math.max(0, Math.min(100, p)) + '%'; if (text) lbl.textContent = text; }, done: () => container.innerHTML = '' };
  },
};
window.AIO = AIO;

document.addEventListener('DOMContentLoaded', buildChrome);
