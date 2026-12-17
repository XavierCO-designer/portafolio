(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const MARCAS = window.MARCAS || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- menú móvil ---------- */
  const mBtn = $('.nav__menu'), mNav = $('#menu-movil');
  if (mBtn && mNav) {
    const setMenu = (open) => {
      mBtn.setAttribute('aria-expanded', String(open)); mBtn.textContent = open ? 'Cerrar' : 'Menú';
      mNav.hidden = !open; body.style.overflow = open ? 'hidden' : '';
    };
    mBtn.addEventListener('click', () => setMenu(mBtn.getAttribute('aria-expanded') !== 'true'));
    $$('a', mNav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mNav.hidden) { setMenu(false); mBtn.focus(); } });
  }

  /* ---------- XAVIER letra por letra ---------- */
  $$('[data-split]').forEach((el) => {
    const t = el.textContent;
    el.textContent = '';
    [...t].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = c; s.style.transitionDelay = `${0.08 * i}s`;
      el.appendChild(s);
    });
  });

  /* ---------- preloader: cuenta las piezas reales ---------- */
  const loader = $('.loader');
  const total = MARCAS.reduce((n, b) => n + b.piezas.length, 0);
  const finish = () => { loader && loader.classList.add('is-done'); body.classList.remove('is-loading'); body.classList.add('is-ready'); };
  if (loader && !reduce) {
    body.classList.add('is-loading');
    const nEl = $('.loader__n', loader), bEl = $('.loader__brand', loader), bar = $('.loader__bar span', loader);
    const start = performance.now(), dur = 1900;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      nEl.textContent = String(Math.round(e * total)).padStart(3, '0');
      bar.style.transform = `scaleX(${e})`;
      const b = MARCAS[Math.min(MARCAS.length - 1, Math.floor(e * MARCAS.length))];
      if (b) bEl.textContent = b.name;
      if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 280);
    };
    requestAnimationFrame(tick);
  } else { finish(); }

  /* ---------- cursor, luz y MacBook ---------- */
  const cursor = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), light = $('.light');
  const mac = $('[data-tilt]'), mega = $('.hero__mega');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, lx = mx, ly = my;
  if (fine && !reduce) {
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const loop = () => {
      rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18);
      lx = lerp(lx, mx, 0.07); ly = lerp(ly, my, 0.07);
      if (dot) dot.style.transform = `translate(${mx}px, ${my}px)`;
      if (ring) ring.style.translate = `${rx}px ${ry}px`;
      if (light) light.style.transform = `translate(${lx}px, ${ly}px)`;
      if (mac && scrollY < innerHeight) {
        const dx = (mx / innerWidth - 0.5), dy = (my / innerHeight - 0.5);
        mac.style.transform = `rotateY(${dx * 16}deg) rotateX(${-dy * 10}deg) translateZ(0)`;
        if (mega) mega.style.transform = `translate(${dx * -40}px, ${dy * -18}px)`;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    const setMode = (m) => { cursor.classList.toggle('is-view', m === 'view'); cursor.classList.toggle('is-link', m === 'link'); };
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest('.card__btn, .row__link, a, button');
      setMode(!t ? '' : t.matches('.card__btn, .row__link') ? 'view' : 'link');
    });
  }

  /* ---------- botones magnéticos ---------- */
  if (fine && !reduce) {
    $$('[data-magnetic]').forEach((el) => {
      const k = el.hasAttribute('data-strong') ? 0.22 : 0.35;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * k}px, ${(e.clientY - r.top - r.height / 2) * k}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- títulos que se decodifican ---------- */
  const glyphs = 'XAVIER#/%01<>+=*';
  const scramble = (el) => {
    const final = el.dataset.final || el.textContent;
    el.dataset.final = final;
    let f = 0; const frames = 26;
    const step = () => {
      el.textContent = [...final].map((c, i) => (c === ' ' || i < (f / frames) * final.length) ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join('');
      if (++f <= frames) requestAnimationFrame(step); else el.textContent = final;
    };
    step();
  };

  /* ---------- entradas al hacer scroll ---------- */
  $$('.sec-title, .sec-note, .rows .row, .svc__item, .contact__lead, .contact__links').forEach((el) => el.setAttribute('data-reveal', ''));
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    if (en.target.hasAttribute('data-scramble') && !reduce) scramble(en.target);
    io.unobserve(en.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-reveal], [data-scramble]').forEach((el, i) => { if (el.matches('.row')) el.style.transitionDelay = `${(i % 14) * 0.04}s`; io.observe(el); });

  /* ---------- vista previa flotante en el índice ---------- */
  const peek = $('.peek'); let peekImg = null;
  if (peek) { peekImg = document.createElement('img'); peekImg.alt = ''; peek.appendChild(peekImg); }
  if (peek && fine && !reduce) {
    let px = 0, py = 0, tx = 0, ty = 0, vx = 0, on = false;
    $$('.row').forEach((row) => {
      row.addEventListener('pointerenter', () => { peekImg.src = row.dataset.preview; peek.classList.add('is-on'); on = true; });
      row.addEventListener('pointerleave', () => { peek.classList.remove('is-on'); on = false; });
    });
    addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const loop = () => {
      const nx = lerp(px, tx, 0.14); vx = nx - px; px = nx; py = lerp(py, ty, 0.14);
      if (on) peek.style.transform = `translate(${px + 190}px, ${py}px) translate(-50%, -50%) rotate(${Math.max(-18, Math.min(18, vx * 0.6))}deg)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- galería horizontal fijada ---------- */
  const work = $('.work'), track = $('.work__track'), sticky = $('.work__sticky'), cur = $('.work__cur');
  const panels = $$('.panel');
  let pinned = false;
  const layout = () => {
    pinned = !reduce && innerWidth > 720;
    work.classList.toggle('is-pinned', pinned);
    if (!pinned) { work.style.height = ''; track.style.transform = ''; return; }
    const dist = track.scrollWidth - innerWidth + 120;
    work.style.height = `${dist + innerHeight}px`;
    work.dataset.dist = dist;
  };
  let lastX = 0;
  const onScroll = () => {
    const y = scrollY;
    $('.nav').classList.toggle('is-scrolled', y > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    $('.progress span').style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (pinned) {
      const top = work.offsetTop, dist = +work.dataset.dist;
      const p = Math.min(1, Math.max(0, (y - top) / dist));
      const x = -p * dist;
      track.style.transform = `translate3d(${x}px, 0, 0)`;
      const v = Math.max(-60, Math.min(60, x - lastX)); lastX = x;
      track.style.setProperty('--shift', `${v * 0.5}px`);
      let idx = 0;
      panels.forEach((pn, i) => { if (pn.getBoundingClientRect().left < innerWidth * 0.5) idx = i; });
      cur.textContent = String(idx + 1).padStart(2, '0');
    }
    words();
  };
  addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  addEventListener('resize', () => { layout(); onScroll(); });
  addEventListener('load', () => { layout(); onScroll(); });
  layout();

  /* ---------- manifiesto palabra por palabra ---------- */
  const mt = $('[data-words]');
  let ws = [];
  if (mt) {
    const hot = new Set(['detiene', 'editable']);
    mt.innerHTML = mt.textContent.split(' ').map((w) => `<span class="w${hot.has(w.replace(/[.,]/g, '')) ? ' hot' : ''}">${w}</span>`).join(' ');
    ws = $$('.w', mt);
  }
  function words() {
    if (!ws.length) return;
    const r = mt.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const n = Math.round(p * ws.length);
    ws.forEach((w, i) => { w.classList.toggle('is-lit', i < n); w.classList.toggle('is-hot', i < n && w.classList.contains('hot')); });
  }

  /* ---------- visor ---------- */
  const dlg = $('.viewer');
  if (dlg && dlg.showModal) {
    const img = document.createElement('img'); $('.viewer__fig', dlg).appendChild(img);
    const brandEl = $('.viewer__brand', dlg), countEl = $('.viewer__count', dlg);
    let b = null, i = 0, opener = null;
    const show = () => {
      const p = b.piezas[i];
      img.src = p; img.alt = `Post de ${b.name}, pieza ${i + 1}`;
      img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
      brandEl.textContent = b.name;
      countEl.textContent = `${String(i + 1).padStart(2, '0')} / ${String(b.piezas.length).padStart(2, '0')}`;
    };
    const open = (slug, k, from) => { b = MARCAS.find((m) => m.slug === slug); if (!b) return; i = k; opener = from; show(); dlg.showModal(); };
    document.addEventListener('click', (e) => {
      const c = e.target.closest('.card__btn');
      if (c) { open(c.dataset.brand, +c.dataset.index, c); return; }
      const r = e.target.closest('.row__link');
      if (r && innerWidth > 720) { e.preventDefault(); open(r.parentElement.dataset.brand, 0, r); }
    });
    $('.viewer__prev', dlg).addEventListener('click', () => { i = (i - 1 + b.piezas.length) % b.piezas.length; show(); });
    $('.viewer__next', dlg).addEventListener('click', () => { i = (i + 1) % b.piezas.length; show(); });
    $('.viewer__close', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.classList.contains('viewer__in')) dlg.close(); });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') $('.viewer__next', dlg).click();
      if (e.key === 'ArrowLeft') $('.viewer__prev', dlg).click();
    });
    let sx = null;
    dlg.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) $(dx < 0 ? '.viewer__next' : '.viewer__prev', dlg).click();
    });
    dlg.addEventListener('close', () => opener && opener.focus());
  }
})();
