import { PAGES } from './content.js';

const W = 1600, H = 900;
const stage = document.getElementById('stage');
const chrome = document.getElementById('chrome');
const dots = document.getElementById('dots');
const overlay = document.getElementById('index-overlay');
stage.appendChild(chrome);

/* ───────────── tiny DOM helper ───────────── */
export function h(tag, attrs, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className += (el.className ? ' ' : '') + v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}

/* ───────────── phone ───────────── */
const CAPTION = {
  before: '现状 · 线上版本，真实代码运行',
  live: '新体验 · 可以直接上手',
  concept: '生成示意 · 概念图',
};
class Phone {
  constructor() {
    this.loading = h('div.loading', null, h('i'));
    this.screen = h('div.screen', null, this.loading);
    this.el = h('div.phone', null, this.screen);
    this.dot = h('span.dot');
    this.text = h('span');
    this.replayBtn = h('button.replay', { title: '重播（R）', onclick: () => this.replay() }, '↻ 重播');
    this.cap = h('div.phone-cap', null, this.dot, this.text, this.replayBtn);
    this.current = null;
    this.spec = null;
    this.token = 0;
  }
  key(spec) { return spec ? (spec.url || spec.image || '') : ''; }
  show(spec, force = false) {
    if (!spec) return;
    const same = this.spec && this.key(this.spec) === this.key(spec);
    this.spec = spec;
    this.cap.dataset.kind = spec.kind || 'live';
    this.text.textContent = spec.caption || CAPTION[spec.kind || 'live'];
    this.replayBtn.hidden = !spec.url;
    if (same && !force && this.current) return;
    const token = ++this.token;
    const layer = h('div.layer');
    const reveal = () => {
      if (token !== this.token) return layer.remove();
      layer.classList.add('on');
      this.loading.classList.remove('on');
      const old = this.current; this.current = layer;
      if (old) setTimeout(() => { old.remove(); }, 520);
    };
    this.loading.classList.add('on');
    if (spec.url) {
      const frame = h('iframe', { allow: 'autoplay; accelerometer; gyroscope; fullscreen', title: spec.caption || '演示' });
      let done = false;
      const finish = () => { if (done) return; done = true; setTimeout(reveal, spec.settle ?? 700); };
      frame.addEventListener('load', () => { hookKeys(frame); finish(); });
      setTimeout(finish, 6000); // never leave a blank phone
      frame.src = spec.url;
      layer.append(frame);
    } else if (spec.image) {
      const img = h('img', { src: spec.image, alt: spec.alt || '', style: spec.fit ? { objectFit: spec.fit } : null });
      if (spec.bg) layer.style.background = spec.bg;
      if (spec.fit === 'contain') img.addEventListener('load', () => {
        try { // extend the picture's own edge colours to fill the tall screen
          const c = document.createElement('canvas'); c.width = 1; c.height = 16;
          const g = c.getContext('2d'); g.drawImage(img, 0, 0, 1, 16);
          const px = (y) => { const d = g.getImageData(0, y, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
          layer.style.background = `linear-gradient(${px(0)} 0%, ${px(0)} 28%, ${px(15)} 72%, ${px(15)} 100%)`;
        } catch { /* tainted canvas */ }
      }, { once: true });
      if (spec.tag) layer.append(h('span.concept-tag', null, spec.tag));
      if (spec.headline) {
        const d = new Date();
        const wk = '日一二三四五六'[d.getDay()];
        layer.append(h('div.concept-head', null,
          h('small', null, `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}  ·  ${d.getMonth() + 1}月${d.getDate()}日 星期${wk}`),
          h('span.lead', null, spec.headline.lead), h('b', null, spec.headline.word), h('span.sub', null, spec.headline.sub)));
      }
      img.addEventListener('load', reveal, { once: true });
      img.addEventListener('error', reveal, { once: true });
      layer.append(img);
    }
    this.screen.insertBefore(layer, this.loading);
  }
  replay() { if (this.spec) this.show(this.spec, true); }
  unload() {
    this.token++;
    if (this.current) this.current.remove();
    this.current = null; this.spec = null;
  }
}

/* keys pressed inside a demo iframe still drive the deck */
function hookKeys(frame) {
  try { frame.contentWindow.addEventListener('keydown', onKey, true); } catch { /* cross-origin */ }
}

/* ───────────── pages ───────────── */
const built = PAGES.map(() => null);

function buildPage(i) {
  if (built[i]) return built[i];
  const page = PAGES[i];
  const el = h('section.page', { class: 't-' + page.theme, 'data-id': page.id });
  const ctx = { page, el, phone: null, stepEls: [], tabs: [], go: goStep, goPage, tier, mark };
  if (page.render) {
    page.render(ctx, h);
  } else {
    renderCase(ctx);
  }
  for (const g of page.glows || []) el.prepend(h('div.glow', { style: g }));
  stage.insertBefore(el, chrome);
  built[i] = ctx;
  return ctx;
}

function renderCase(ctx) {
  const { page, el } = ctx;
  const phone = ctx.phone = new Phone();
  const tabs = h('div.tabs');
  const body = h('div.body');
  page.steps.forEach((step, si) => {
    const tab = h('button.tab', { onclick: () => goStep(si) }, h('b', null, String(si + 1).padStart(2, '0')), step.tab);
    tabs.append(tab); ctx.tabs.push(tab);
    const sEl = h('div.step');
    STEP_RENDER[step.type](sEl, step, ctx);
    body.append(sEl); ctx.stepEls.push(sEl);
  });
  const style = page.style;
  el.append(h('div.case', null,
    h('div.phone-col', null, phone.el, phone.cap),
    h('div.panel', null,
      h('div.headrow', null,
        h('div.kicker', null, h('b', null, page.no), h('i'), page.group),
        h('div.style-row', null,
          h('span.lab', null, '风格'),
          h('div.swatches', null, style.colors.map(c => h('span', { style: { background: c } }))),
          h('div.style-words', null, style.words.map((w, k) => [k ? h('em', null, '·') : null, w])),
          style.thumbs ? h('div.style-thumbs', null, style.thumbs.map(t => h('img', { src: t, alt: '' }))) : null)),
      h('h1.title', null, page.title),
      h('div.idea', null, h('span.lab', null, '设计想法'), h('p', null, page.idea)),
      tabs, body)));
}

/* ───────────── step renderers ───────────── */
const ICON = {
  tap: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="3.2"/><path d="M12 12.5v8M7.5 5.5a6 6 0 0 1 9 0"/></svg>',
  hold: '<svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="4.5"/><circle cx="12" cy="10" r="1.5"/><path d="M12 15v6"/></svg>',
  drag: '<svg viewBox="0 0 24 24"><path d="M4 12h16M16 8l4 4-4 4M8 8l-4 4 4 4"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 20V4M7 9l5-5 5 5"/></svg>',
  pinch: '<svg viewBox="0 0 24 24"><path d="M5 5l5 5M19 19l-5-5M5 10V5h5M19 14v5h-5"/></svg>',
  flip: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"/></svg>',
  say: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  photo: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></svg>',
};
const icon = (k) => h('span', { html: ICON[k] || '', style: { display: 'inline-flex' } }).firstChild;
const TIER_TEXT = { rule: '规则拼装', library: '预生成素材库', realtime: '实时生成' };
export const tier = (t) => h('span.tier.' + t, null, TIER_TEXT[t]);
const legend = () => h('div.legend', null, ['rule', 'library', 'realtime'].map(t => h('span', null, tier(t))));
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M14 7l5 5-5 5"/></svg>';

const put = (el, ...k) => el.append(...k.flat(Infinity).filter(x => x != null && x !== false));

const STEP_RENDER = {
  before(el, s) {
    put(el, 
      h('h3', null, s.headline, s.sub ? h('small', null, s.sub) : null),
      h('ol.points', null, s.points.map((p, k) => h('li', null, h('span.n', null, String(k + 1).padStart(2, '0')), h('div', null, h('b', null, p[0]), h('span', null, p[1]))))),
      s.note ? h('div.src-note', null, s.note) : null);
  },
  four(el, s, ctx) {
    put(el, 
      h('h3', null, s.headline, s.sub ? h('small', null, s.sub) : null),
      h('div.four', null, s.four.map(([k, t, d]) => h('div.fc', { class: k === '个性化' ? 'hl' : null }, h('span.fk', null, k), h('b', null, t), h('p', null, d)))),
      s.tryit ? h('div.tryit', null, h('span.lab', null, '上手试试'), s.tryit.map(([ic, t]) => h('span.chip', null, icon(ic), t))) : null,
      s.compare ? h('div.compare', null, h('img', { src: s.compare.before, alt: '现状' }), h('span.arrow', null, '→'), h('span', null, s.compare.text)) : null);
    if (s.extra) {
      const x = h('div.extra');
      if (s.extra.title) put(x, h('div.extra-title', null, h('b', null, s.extra.title), s.extra.note ? h('span', null, s.extra.note) : null));
      put(x, EXTRA[s.extra.type](s.extra, ctx));
      put(el, x);
    }
  },
  after(el, s, ctx) {
    put(el, 
      h('h3', null, s.headline, s.sub ? h('small', null, s.sub) : null),
      h('div.principles', null, s.principles.map((p, k) => h('div.principle', null, h('span.n', null, String(k + 1).padStart(2, '0')), h('b', null, p[0]), h('p', null, p[1])))),
      s.tryit ? h('div.tryit', null, h('span.lab', null, '上手试试'), s.tryit.map(([ic, t, spec]) => spec
        ? h('button.chip', { onclick: (e) => { mark(e.currentTarget, 'button.chip'); ctx.phone.show(spec); } }, icon(ic), t)
        : h('span.chip', null, icon(ic), t))) : null,
      s.compare ? h('div.compare', null, h('img', { src: s.compare.before, alt: '现状' }), h('span.arrow', null, '→'), h('span', null, s.compare.text)) : null);
  },
  magnets(el, s, ctx) {
    put(el, h('h3', null, s.headline, s.sub ? h('small', null, s.sub) : null));
    put(el, h('div', { style: { marginTop: '18px' } }, EXTRA.magnets({ items: s.items }, ctx)));
    if (s.tiers) put(el, h('div.mrow', { style: { marginTop: '18px' } },
      h('div.rl', null, h('b', null, '门槛和去处'), h('span', null, '门槛决定工艺等级')),
      h('div.tryit', { style: { marginTop: 0 } }, s.tiers.map(t => h('button.chip', { onclick: (e) => { mark(e.currentTarget, '.magnet, button.chip'); ctx.phone.show(t.phone); } }, h('b', null, t.label), h('span', { style: { opacity: .7 } }, t.sub))))));
  },
  // 泛化：每个模块一个页签，页签下面横排一列小手机样机；点小手机，左边大手机切过去
  matrix(el, s, ctx) {
    put(el, h('h3', null, s.headline, s.sub ? h('small', null, s.sub) : null));
    const desc = h('div.mod-desc');
    const tabs = h('div.mod-tabs');
    const rowEl = h('div.minis');
    const show = (k, load) => {
      const row = s.rows[k];
      [...tabs.children].forEach((t, i) => t.classList.toggle('on', i === k));
      desc.replaceChildren(...[
        h('div.md-k', null, row.hl ? h('span.md-hl', null, '个性化') : null, h('b', null, row.label)),
        h('p', null, row.rule || ''), row.note ? h('small', null, row.note) : null].filter(Boolean));
      rowEl.replaceChildren(...row.cells.map((c, i) => mini(c, ctx, rowEl)));
      rowEl.classList.remove('in'); void rowEl.offsetWidth; rowEl.classList.add('in');
      if (load && row.cells[0]?.phone) { rowEl.firstChild.classList.add('on'); ctx.phone.show(row.cells[0].phone); }
    };
    s.rows.forEach((row, k) => tabs.append(h('button.mod-tab', { onclick: () => show(k, true) },
      h('i', null, String(k + 1).padStart(2, '0')), row.label, h('em', null, row.cells.length))));
    put(el, h('div.mod', null, desc, h('div.mod-foot', null, tabs, rowEl)));
    if (s.foot) put(el, h('div.mfoot', null, s.foot));
    el._reset = () => show(0, false);
    show(0, false);
  },
  flow(el, s, ctx) {
    put(el, h('div.flowhead', null, h('h3', null, s.headline, s.sub ? h('small', null, s.sub) : null), legend()));
    const col = (title, items) => h('div.fcol', null, h('h4', null, title), items.map(it => h('div.it', null,
      Array.isArray(it) ? [it[0], it[1] ? h('small', null, it[1]) : null, it[2] ? h('div', null, tier(it[2])) : null] : it)));
    const arrow = () => h('div.farrow', { html: ARROW });
    put(el, h('div.flow', null,
      col('用户提供', s.input), arrow(), col('理解', s.understand), arrow(), col('生成', s.generate), arrow(), col('产出', s.output)));
    if (s.extra) {
      const x = h('div.extra');
      if (s.extra.title) put(x, h('div.extra-title', null, h('b', null, s.extra.title), s.extra.note ? h('span', null, s.extra.note) : null));
      put(x, EXTRA[s.extra.type](s.extra, ctx));
      put(el, x);
    }
  },
};

function mark(node, sel) {
  const scope = node.closest('.step') || node.parentElement;
  scope.querySelectorAll(sel).forEach(n => n.classList.toggle('on', n === node));
}

function mini(c, ctx, scope) {
  const b = h('button.mini', { onclick: (e) => { scope.querySelectorAll('.mini').forEach(n => n.classList.toggle('on', n === e.currentTarget)); if (c.phone) ctx.phone.show(c.phone); } },
    h('div.mini-ph', null, h('div.mini-sc', null, c.thumb ? h('img', { src: c.thumb, alt: '', loading: 'lazy', onerror: (e) => e.target.remove() }) : null),
      c.tier === 'realtime' ? h('span.mini-tag', null, '✦ 生成') : null),
    h('div.mini-tx', null, h('b', { class: c.quote ? 'q' : null }, c.label), c.sub ? h('span', null, c.sub) : null));
  return b;
}

function cell(c, ctx) {
  const b = h('button.cell', { onclick: (e) => { mark(e.currentTarget, '.cell, .pair, .magnet'); if (c.phone) ctx.phone.show(c.phone); } },
    h('div.th', null, c.thumb ? h('img', { src: c.thumb, alt: '', loading: 'lazy', onerror: (e) => e.target.remove() }) : null),
    h('div.tx', null, h('b', { class: c.quote ? 'q' : null }, c.label), c.sub ? h('span', null, c.sub) : null, c.tier ? tier(c.tier) : null));
  if (c.default) b.classList.add('on');
  return b;
}

const EXTRA = {
  pairs(x, ctx) {
    return h('div.pairs', null, x.items.map(p => h('figure.pair', { onclick: (e) => { mark(e.currentTarget, '.pair, .cell, .magnet'); if (p.phone) ctx.phone.show(p.phone); } },
      h('img', { src: p.from, alt: '原图' }), h('span.to', null, '→'), h('img', { src: p.to, alt: '生成结果' }), h('figcaption', null, p.caption))));
  },
  layers(x) {
    const strip = h('div.lstrip');
    x.layers.forEach((l, k) => {
      if (k) strip.append(h('span.op', null, '+'));
      strip.append(h('figure.lt', null,
        h('div.lt-img' + (l.cls ? '.' + l.cls : ''), null, (l.imgs || [{ src: l.src, style: l.style }]).map(im => h('img', { src: im.src, alt: '', style: im.style || {} }))),
        h('figcaption', null, h('b', null, l.name), h('span', null, l.note))));
    });
    if (x.result) {
      strip.append(h('span.op', null, '='));
      strip.append(h('figure.lt.result', null, h('div.lt-img', null, h('img', { src: x.result.src, alt: '' })), h('figcaption', null, h('b', null, x.result.name), h('span', null, x.result.note))));
    }
    return strip;
  },
  fan(x, ctx) {
    const fig = (it, cls) => h('figure.fan-it' + (cls || ''), { onclick: (e) => { mark(e.currentTarget, '.fan-it, .cell, .pair'); if (it.phone) ctx.phone.show(it.phone); } },
      h('img', { src: it.src, alt: it.label }), h('figcaption', null, h('b', null, it.label), h('span', null, it.sub)));
    return h('div.fan', null, fig(x.source, '.src'), h('span.fan-arrow', { html: ARROW }), h('div.fan-out', null, x.items.map(it => fig(it))));
  },
  anatomy(x) {
    return h('div.anatomy', null, x.items.map(a => h('div', null, h('em', null, a.k), h('b', null, a.t), h('span', null, a.d), a.tier ? h('div', { style: { marginTop: '8px' } }, tier(a.tier)) : null)));
  },
  magnets(x, ctx) {
    return h('div.magnet-grid', null, x.items.map(m => h('button.magnet', { onclick: (e) => { mark(e.currentTarget, '.magnet, .cell, .pair'); if (m.phone) ctx.phone.show(m.phone); } },
      h('img', { src: m.img, alt: m.name }), h('div', null, h('b', null, m.name), h('span', null, m.why), m.small ? h('small', null, m.small) : null))));
  },
};
export { EXTRA, STEP_RENDER, mark };

/* ───────────── navigation ───────────── */
let cur = -1, step = 0;

function goPage(i, s = 0, dir = 1) {
  i = Math.max(0, Math.min(PAGES.length - 1, i));
  const prev = cur;
  const ctx = buildPage(i);
  if (prev !== i) {
    if (prev >= 0) {
      const old = built[prev];
      old.el.classList.remove('active');
      if (old.phone) setTimeout(() => { if (cur !== prev) old.phone.unload(); }, 650);
      old.leave?.();
    }
    ctx.el.classList.add('active');
    cur = i;
    // warm the next page so its DOM exists before we arrive
    if (i + 1 < PAGES.length) setTimeout(() => buildPage(i + 1), 800);
  }
  const n = stepsOf(i);
  goStep(s < 0 ? n - 1 : Math.min(s, Math.max(0, n - 1)), true);
  chrome.style.setProperty('--chrome-ink', PAGES[i].chromeInk || '#8a8172');
  // letterbox bars take the page colour instead of black
  document.body.style.background = getComputedStyle(ctx.el).getPropertyValue('--bg2').trim() || '#0d0c0a';
  [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
}

function stepsOf(i) { return (PAGES[i].steps || []).length; }

function goStep(s, fromPage = false) {
  const ctx = built[cur];
  const page = PAGES[cur];
  const n = stepsOf(cur);
  if (!n) { step = 0; writeHash(); ctx.enter?.(0); return; }
  s = Math.max(0, Math.min(n - 1, s));
  const changed = s !== step || fromPage;
  step = s;
  ctx.stepEls.forEach((el, k) => el.classList.toggle('active', k === s));
  ctx.tabs.forEach((t, k) => { t.classList.toggle('active', k === s); t.classList.toggle('done', k < s); });
  const def = page.steps[s];
  if (changed) {
    // reset selection marks to the default cell of this step
    const sEl = ctx.stepEls[s];
    sEl?._reset?.();
    sEl?.querySelectorAll('.cell, .pair, .magnet, button.chip, .fan-it').forEach(c => c.classList.remove('on'));
    sEl?.querySelector('[data-default], .cell.default')?.classList.add('on');
    if (def.phone && ctx.phone) ctx.phone.show(def.phone);
    const firstMini = def.type === 'matrix' && sEl?.querySelector('.mini');
    if (firstMini) firstMini.classList.add('on');
    ctx.enter?.(s);
  }
  writeHash();
}

function next() {
  if (step < stepsOf(cur) - 1) goStep(step + 1);
  else if (cur < PAGES.length - 1) goPage(cur + 1, 0, 1);
}
function prev() {
  if (step > 0) goStep(step - 1);
  else if (cur > 0) goPage(cur - 1, -1, -1);
}

function writeHash() { history.replaceState(null, '', `#${cur + 1}.${step + 1}`); }
function readHash() {
  const m = /^#(\d+)(?:\.(\d+))?/.exec(location.hash);
  return m ? [Number(m[1]) - 1, Number(m[2] || 1) - 1] : [0, 0];
}

function onKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (!overlay.hidden) { if (k === 'Escape') toggleIndex(false); return; }
  if (k === 'ArrowRight') { goPage(cur + 1); }
  else if (k === 'ArrowLeft') { goPage(cur - 1, 0, -1); }
  else if (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) { next(); }
  else if (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) { prev(); }
  else if (/^[1-9]$/.test(k)) { goStep(Number(k) - 1); }
  else if (k === 'Escape') { toggleIndex(true); }
  else if (k === 'f' || k === 'F') { toggleFull(); }
  else if (k === 'r' || k === 'R') { built[cur]?.phone?.replay(); }
  else if (k === 'Home') { goPage(0); }
  else if (k === 'End') { goPage(PAGES.length - 1); }
  else return;
  e.preventDefault();
}
window.addEventListener('keydown', onKey, true);

function toggleFull() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.();
}
function toggleIndex(on) {
  overlay.hidden = !on;
}

/* chrome + index */
PAGES.forEach((p, i) => {
  dots.append(h('li', { title: p.navTitle || p.title, onclick: () => goPage(i) }));
  document.getElementById('index-list').append(h('li', { onclick: () => { toggleIndex(false); goPage(i); } },
    h('i', null, p.no || String(i).padStart(2, '0')), h('b', null, p.navTitle || p.title), h('span', null, p.group || '')));
});
overlay.addEventListener('click', (e) => { if (e.target === overlay) toggleIndex(false); });
document.getElementById('btn-index').onclick = () => toggleIndex(true);
document.getElementById('btn-full').onclick = toggleFull;

/* scale stage to window */
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
}
addEventListener('resize', fit);
fit();

const [hp, hs] = readHash();
goPage(hp, hs);
