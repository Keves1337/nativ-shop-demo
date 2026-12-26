// Storefront behaviour. Pages work as plain links and forms; this adds the cart, the line-up, the close look and the fit check.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, say = t => setTimeout(() => { const box = $('#say'); box.textContent = ''; setTimeout(() => { box.textContent = t; }, 60); });
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const ils = n => { const b = el('bdi', { className: 'num' }); b.textContent = '₪' + n.toLocaleString('he-IL'); return b; };

document.addEventListener('click', e => {
  const pic = e.target.closest('.card a, .it.on a')?.querySelector('img'); if (!pic) return;
  $$('.pic img, .it img').forEach(i => { i.style.viewTransitionName = ''; }); if ($('#shot')) $('#shot').style.viewTransitionName = 'none'; pic.style.viewTransitionName = 'shot';
});

/* ---------- category menu: opens on hover, on a tap and from the keyboard (arrow button, Escape closes) ---------- */
const cats = $('.cats'); if (cats) {
  const top = $('.top'), tops = [...cats.children]; let open = null, timer = 0, touch = false;
  const show = li => { clearTimeout(timer); if (open === li) return; tops.forEach(x => { x.classList.toggle('open', x === li); $('button', x).setAttribute('aria-expanded', x === li); }); top.classList.toggle('menu', !!li); top.classList.toggle('swapmenu', !!(open && li)); open = li; };
  const later = (li, ms) => { clearTimeout(timer); timer = setTimeout(() => show(li), ms); };
  tops.forEach(li => {
    li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') later(li, open ? 110 : 70); }); li.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(null, 220); });
    $('button', li).onclick = () => show(open === li && !li.matches(':hover') ? null : open === li ? (touch ? null : li) : li);
    const link = $('a', li); link.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }); $('button', li).addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }); link.addEventListener('click', e => { if (touch && e.detail) { e.preventDefault(); show(open === li ? null : li); } });   // a tap opens the panel; its first link leads to the whole category
    $('button', li).addEventListener('keydown', e => { touch = true; });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { const li = open; show(null); if (li.contains(document.activeElement)) $('button', li).focus(); } });
  cats.addEventListener('focusout', e => { if (open && e.relatedTarget && !open.contains(e.relatedTarget)) show(null); }); document.addEventListener('pointerdown', e => { if (open && !open.contains(e.target)) show(null); });
}

/* ---------- line-up: seven appliances on one floor; the chosen one steps forward ---------- */
const lineup = $('.lineup'); if (lineup) {
  const list = $$('.it', lineup), n = list.length, word = $('[data-title]', lineup), plus = $('.add', lineup), swatches = i => $(`.finish[data-for="${i}"]`, lineup); let now = 0, busy = 0;
  const fill = d => { $('.buy p[data-full]', lineup).textContent = d.full; $('.buy p[data-price]', lineup).textContent = '₪' + d.price + (+d.stock ? '' : ' · אזל'); plus.dataset.add = d.id; plus.dataset.name = d.full; plus.href = '/nativ-shop-demo/p/' + d.id + '/'; };
  const tell = d => say(`${d.full}, ₪${d.price}${+d.stock ? '' : ', אזל'}`);
  const place = first => list.forEach((it, i) => {
    let k = ((i - now) % n + n) % n; if (k > n / 2) k -= n; const jump = first || Math.abs(k - (it.k ?? k)) > n / 2, on = k === 0; it.k = k;
    if (jump) it.classList.add('jump'); it.style.setProperty('--k', k); it.style.setProperty('--a', Math.abs(k)); it.classList.toggle('on', on); it.classList.toggle('far', Math.abs(k) > 2);
    const a = $('a', it); a.tabIndex = on ? 0 : -1; it.toggleAttribute('data-off', !on); if (on) it.removeAttribute('aria-hidden'); else it.setAttribute('aria-hidden', 'true');
    if (jump) { void it.offsetWidth; it.classList.remove('jump'); }
  });
  // Motion: letters roll in one by one, the glass flexes and a band of light crosses it, the text block follows in order
  const glass = $('.pill', lineup), ease = 'cubic-bezier(.2,.7,.1,1)', spell = t => { $('[data-heard]', lineup).textContent = t; word.replaceChildren(...[...t].map(ch => el('span', { textContent: ch }))); };
  const flex = dir => { if (calm) return; glass.animate([{ transform: 'none' }, { transform: 'scale(.94,1.012)', offset: .3 }, { transform: 'scale(1.018,.997)', offset: .68 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' }); sweep(dir); };
  const sweep = dir => { if (!calm) glass.animate([{ transform: `translateX(${dir * 130}%) skewX(-14deg)`, opacity: 1 }, { transform: `translateX(${dir * -130}%) skewX(-14deg)`, opacity: 1 }], { duration: 950, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::after' }); };
  const enter = () => { if (calm) return; [...word.children].forEach((s, i) => s.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 620, delay: i * 45, easing: ease, fill: 'backwards' })); $$('.buy > :not([hidden])', lineup).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 60, easing: ease, fill: 'backwards' })); };
  // The new finish is wiped over the old one, then takes its place
  const paint = (img, src) => { if (calm) { img.src = src; return; } $('.wipe', img.parentElement)?.remove(); const over = el('img', { src, alt: '', className: 'wipe' }); over.decode().then(() => { img.after(over); over.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0)' }], { duration: 650, easing: 'cubic-bezier(.6,0,.2,1)' }).finished.then(() => { if (!over.isConnected) return; img.src = src; img.decode().finally(() => over.remove()); }, () => {}); }).catch(() => { img.src = src; }); sweep(1); };
  if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) { let wait = 0; lineup.addEventListener('pointermove', e => { if (wait) return; wait = requestAnimationFrame(() => { wait = 0; const r = glass.getBoundingClientRect(); glass.style.setProperty('--mx', `${e.clientX - r.left}px`); glass.style.setProperty('--my', `${e.clientY - r.top}px`); }); }, { passive: true }); }
  const go = to => {
    const back = ((to - now) % n + n) % n > n / 2;
    now = (to % n + n) % n; const it = list[now], set = swatches(now), chosen = set && $('[aria-pressed=true]', set), d = chosen ? chosen.dataset : it.dataset, mine = ++busy; place();
    lineup.className = `lineup live l-${it.dataset.key}`; $('[data-count]', lineup).textContent = now + 1; lineup.classList.add('swap'); flex(back ? 1 : -1);
    setTimeout(() => { if (mine !== busy) return; spell(it.dataset.name); $$('.finish', lineup).forEach(f => { f.hidden = f !== set; }); fill(d); lineup.classList.remove('swap'); enter(); }, calm ? 0 : 260); tell(d);
  };
  place(true); requestAnimationFrame(() => lineup.classList.add('live')); $$('[data-go]', lineup).forEach(b => { b.onclick = () => go(now + +b.dataset.go); });
  lineup.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d || e.target.closest('.finish')) return; e.preventDefault(); const inside = e.target.closest('.it'); go(now + d); if (inside) $('a', list[now]).focus({ preventScroll: true }); });
  let x0 = null, moved = false; lineup.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; }); addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 50) { moved = true; go(now + (d > 0 ? 1 : -1)); setTimeout(() => { moved = false; }); } }); addEventListener('pointercancel', () => { x0 = null; }); lineup.addEventListener('dragstart', e => e.preventDefault());
  list.forEach((it, i) => { $('a', it).addEventListener('click', e => { if (moved) return e.preventDefault(); if (i !== now) { e.preventDefault(); go(i); } });
    const own = swatches(i) ? $$('button', swatches(i)) : []; own.forEach(b => { b.onclick = () => { own.forEach(o => o.setAttribute('aria-pressed', o === b)); paint($('img', it), `/nativ-shop-demo/img/${b.dataset.id}-t.webp`); $('a', it).href = '/nativ-shop-demo/p/' + b.dataset.id + '/'; $('a', it).ariaLabel = b.dataset.full; fill(b.dataset); tell(b.dataset); }; }); });
}

/* ---------- close look: one point of the photo at a time ---------- */
const points = $$('[data-point]'); points.forEach(b => {
  const dot = $(`.dot${b.dataset.point}`), show = () => { points.forEach(o => o.setAttribute('aria-expanded', o === b)); $$('.dot').forEach(d => d.classList.toggle('on', d === dot)); };
  b.onclick = dot.onclick = show; b.onpointerenter = dot.onpointerenter = e => { if (e.pointerType === 'mouse') show(); }; if (b.getAttribute('aria-expanded') === 'true') show();
});

/* ---------- does it fit: niche and product drawn to one scale ---------- */
const fit = $('.fit'); if (fit) {
  const p = { w: +fit.dataset.w, h: +fit.dataset.h, d: +fit.dataset.d }, hole = $('.hole', fit), raw = $('img', hole), box = $('.niche', fit), NAME = { w: 'ברוחב', h: 'בגובה', d: 'בעומק' };
  // Cut away the empty margin, so the drawing is the product itself and not its photo
  let img = raw; const trim = () => {
    const S = 240, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(raw, 0, 0, S, S); const d = x.getImageData(0, 0, S, S).data; let a = S, b = S, r = 0, t = 0;
    for (let i = 0; i < S * S; i++) if (d[i * 4 + 3] > 40 && Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) < 250) { const u = i % S, v = i / S | 0; a = Math.min(a, u); r = Math.max(r, u); b = Math.min(b, v); t = Math.max(t, v); }
    if (r <= a || t <= b) return; a = Math.round(a + (r - a) * (+fit.dataset.front || 0)); const fx = raw.naturalWidth / S, fy = raw.naturalHeight / S; c.width = (r - a + 1) * fx; c.height = (t - b + 1) * fy; c.getContext('2d').drawImage(raw, a * fx, b * fy, c.width, c.height, 0, 0, c.width, c.height); raw.replaceWith(c); img = c; update();
  };
  const update = () => {
    const n = Object.fromEntries(['w', 'h', 'd'].map(k => [k, +$('#n' + k).value])), ok = Object.values(n).every(x => x > 0 && x <= 400); if (!ok) { $('.verdict').textContent = 'צריך למלא שלוש מידות, עד 400 ס״מ'; return; }
    const s = Math.min((box.clientWidth - 130) / Math.max(n.w, p.w), (box.clientHeight - 70) / Math.max(n.h, p.h)); hole.style.width = n.w * s + 'px'; hole.style.height = n.h * s + 'px'; img.style.width = p.w * s + 'px'; img.style.height = p.h * s + 'px'; img.style.maxWidth = 'none';
    $('.dimw').textContent = n.w + ' ס״מ'; $('.dimh').textContent = n.h + ' ס״מ'; const r = x => Math.round(x * 10) / 10, short = Object.keys(NAME).filter(k => n[k] < p[k]); box.classList.toggle('no', short.length > 0);
    $('.verdict').textContent = short.length ? 'לא ייכנס. חסר ' + short.map(k => `${r(p[k] - n[k])} ס״מ ${NAME[k]}`).join(', ') : `נכנס. נשארים ${r(n.w - p.w)} ס״מ ברוחב, ${r(n.h - p.h)} בגובה ו־${r(n.d - p.d)} בעומק. כדאי לבדוק כמה אוורור היצרן דורש`;
  };
  $$('input', fit).forEach(i => { i.oninput = update; }); new ResizeObserver(update).observe(box); update(); raw.decode().then(trim).catch(() => { /* the untrimmed photo stays */ });
}
