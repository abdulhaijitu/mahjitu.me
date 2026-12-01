{
  const root = document.documentElement;
  const titles = { en: root.dataset.titleEn || document.title, bn: root.dataset.titleBn || document.title };
  const langBtns = document.querySelectorAll('.lang button');
  const topicSel = document.getElementById('f-topic');
  const syncTopics = () => { if (!topicSel) return; const bn = root.dataset.lang === 'bn'; [...topicSel.options].forEach((o) => { o.textContent = bn ? o.dataset.bn : o.value; }); };
  const setLang = (l, save) => {
    root.dataset.lang = l; root.lang = l; document.title = titles[l];
    langBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === l ? 'true' : 'false'));
    syncTopics();
    if (save) { try { localStorage.setItem('lang', l); } catch (e) {} }
  };
  langBtns.forEach((b) => b.addEventListener('click', () => setLang(b.dataset.l, true)));
  setLang(root.dataset.lang === 'bn' ? 'bn' : 'en', false);

  const chips = document.querySelectorAll('.chip');
  const cards = document.querySelectorAll('#work .card');
  const empty = document.getElementById('empty');
  chips.forEach((c) => c.addEventListener('click', () => {
    const f = c.dataset.f;
    chips.forEach((x) => x.setAttribute('aria-pressed', x === c ? 'true' : 'false'));
    let n = 0;
    cards.forEach((card) => { const show = f === 'All' || card.dataset.cat === f; card.hidden = !show; card.classList.remove('show'); if (show) { n++; void card.offsetWidth; card.classList.add('show', 'in'); } });
    if (empty) empty.hidden = n > 0;
  }));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const groups = new Map();
  document.querySelectorAll('.reveal').forEach((el) => {
    const p = el.parentElement; const i = groups.get(p) || 0; groups.set(p, i + 1);
    el.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms');
  });
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  } else { document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in')); }

  const hdr = document.querySelector('header');
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const form = document.getElementById('cform');
  if (form) {
    let via = 'wa';
    form.querySelectorAll('.fbtn').forEach((b) => b.addEventListener('click', () => { via = b.dataset.via; }));
    const fields = ['f-name', 'f-contact', 'f-msg'].map((id) => document.getElementById(id));
    const err = document.getElementById('f-err');
    fields.forEach((f) => f.addEventListener('input', () => { f.classList.remove('bad'); if (fields.every((x) => x.value.trim())) err.hidden = true; }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const missing = fields.filter((f) => !f.value.trim());
      fields.forEach((f) => f.classList.toggle('bad', !f.value.trim()));
      if (missing.length) { err.hidden = false; missing[0].focus(); return; }
      const [n, c, m] = fields.map((f) => f.value.trim());
      const topic = topicSel.value;
      const text = 'Name: ' + n + '\nContact: ' + c + '\nTopic: ' + topic + '\n\n' + m;
      if (via === 'mail') location.href = 'mailto:hello@mahjitu.me?subject=' + encodeURIComponent('Website enquiry: ' + topic) + '&body=' + encodeURIComponent(text);
      else window.open('https://wa.me/8801777656517?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

  const menuBtn = document.querySelector('.menu-btn');
  const setMenu = (open) => { hdr.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  menuBtn.addEventListener('click', () => setMenu(!hdr.classList.contains('open')));
  document.querySelectorAll('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', (e) => { if (!hdr.contains(e.target)) setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 1120) setMenu(false); });

  const top = document.querySelector('.totop');
  const prog = top.querySelector('.prog');
  const onTop = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const k = max > 0 ? scrollY / max : 0;
    prog.style.strokeDashoffset = (132 * (1 - k)).toFixed(1);
    top.classList.toggle('show', scrollY > 500);
  };
  addEventListener('scroll', onTop, { passive: true }); onTop();
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  const bnDigits = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
  if (!reduce) document.querySelectorAll('[data-count]').forEach((el) => {
    const end = +el.dataset.count, start = end > 100 ? end - 13 : 0, bn = el.lang === 'bn', t0 = performance.now() + 500, dur = 1400;
    const tick = (tm) => { const k = Math.min(1, Math.max(0, (tm - t0) / dur)), v = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3))); el.textContent = bn ? bnDigits(v) : v; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });

  /* editorial hero */
  const xh = document.querySelector('.xh');
  if (xh) {
    const play = root.classList.contains('xh-play');
    const startIn = () => xh.classList.add('xh-in');
    if (play && !reduce) {
      try { sessionStorage.setItem('xhSplash', '1'); } catch (e) {}
      setTimeout(startIn, 1500);
      setTimeout(() => { root.classList.remove('xh-play'); }, 2300);
    } else { requestAnimationFrame(startIn); }

    // typewriter note
    const typed = xh.querySelector('.xh-typed');
    const counter = xh.querySelector('.xh-note-n');
    const msgs = [...xh.querySelectorAll('.xh-note-msgs span')];
    let mi = 0, timer = 0;
    const lang = () => (root.dataset.lang === 'bn' ? 'bn' : 'en');
    const digits = (n) => (lang() === 'bn' ? String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) : String(n));
    const show = (i) => {
      clearTimeout(timer);
      const text = msgs[i].dataset[lang()];
      counter.textContent = digits(i + 1) + '/' + digits(msgs.length);
      if (reduce) { typed.textContent = text; timer = setTimeout(() => show((i + 1) % msgs.length), 5000); mi = i; return; }
      let c = 0; mi = i;
      const step = () => {
        typed.textContent = text.slice(0, ++c);
        if (c < text.length) timer = setTimeout(step, /[,.।]/.test(text[c - 1]) ? 260 : 38);
        else timer = setTimeout(() => show((i + 1) % msgs.length), 2800);
      };
      typed.textContent = ''; timer = setTimeout(step, 400);
    };
    if (msgs.length) { setTimeout(() => show(0), play ? 2300 : 900); langBtns.forEach((b) => b.addEventListener('click', () => show(mi))); }

    // product carousel
    const pcards = [...xh.querySelectorAll('.xh-pcard')];
    const dots = [...xh.querySelectorAll('.xh-pdots button')];
    let pi = 0, ptimer = 0, paused = false;
    const go = (n) => {
      if (n === pi) return;
      pcards[pi].classList.remove('is-on'); pcards[pi].classList.add('is-out');
      const old = pcards[pi]; setTimeout(() => old.classList.remove('is-out'), 800);
      pi = n; pcards[pi].classList.add('is-on');
      dots.forEach((d, k) => d.setAttribute('aria-pressed', k === pi ? 'true' : 'false'));
    };
    const loop = () => { clearInterval(ptimer); if (!reduce) ptimer = setInterval(() => { if (!paused && !document.hidden) go((pi + 1) % pcards.length); }, 4200); };
    dots.forEach((d, k) => d.addEventListener('click', () => { go(k); loop(); }));
    const prod = xh.querySelector('.xh-prod');
    prod.addEventListener('mouseenter', () => { paused = true; });
    prod.addEventListener('mouseleave', () => { paused = false; });
    loop();

    // cursor, spotlight and depth (mouse + wide screens only)
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine && !reduce) {
      root.classList.add('xh-fine');
      const cur = xh.querySelector('.xh-cursor');
      const ring = cur.querySelector('.xh-ring'), dot = cur.querySelector('.xh-dot');
      const fig = xh.querySelector('.xh-figure');
      const l1s = xh.querySelectorAll('.xh-l1'), l2s = xh.querySelectorAll('.xh-l2'), pts = xh.querySelectorAll('.xh-portrait');
      const wide = matchMedia('(min-width: 1024px)');
      let mx = 0, my = 0, rx = 0, ry = 0, r = 0, rTarget = 0, sx = 0, sy = 0, px = 0, py = 0, tpx = 0, tpy = 0, raf = 0, inside = false;
      const tick = () => {
        rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
        ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
        dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
        if (wide.matches) {
          const b = fig.getBoundingClientRect();
          sx += (mx - b.left - sx) * 0.16; sy += (my - b.top - sy) * 0.16;
          r += (rTarget - r) * 0.12;
          fig.style.setProperty('--xx', sx.toFixed(1) + 'px'); fig.style.setProperty('--xy', sy.toFixed(1) + 'px'); fig.style.setProperty('--xr', r.toFixed(1) + 'px');
          px += (tpx - px) * 0.08; py += (tpy - py) * 0.08;
          l1s.forEach((el) => { el.style.translate = `${(-px * 6).toFixed(2)}px ${(-py * 2.4).toFixed(2)}px`; });
          l2s.forEach((el) => { el.style.translate = `${(-px * 10).toFixed(2)}px ${(-py * 3).toFixed(2)}px`; });
          pts.forEach((el) => { el.style.translate = `${(px * 14).toFixed(2)}px 0`; });
        }
        if (inside || r > 0.5 || Math.abs(mx - rx) > 0.5) raf = requestAnimationFrame(tick); else raf = 0;
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
      xh.addEventListener('pointermove', (e) => {
        mx = e.clientX; my = e.clientY;
        if (!inside) { inside = true; rx = mx; ry = my; const b = fig.getBoundingClientRect(); sx = mx - b.left; sy = my - b.top; cur.classList.add('on'); }
        tpx = (e.clientX / innerWidth) * 2 - 1; tpy = (e.clientY / innerHeight) * 2 - 1;
        const overUi = e.target.closest('a,button,.xh-note,.xh-prod,.xh-intro');
        cur.classList.toggle('link', !!e.target.closest('a,button'));
        rTarget = overUi ? 0 : 150;
        kick();
      });
      xh.addEventListener('pointerleave', () => { inside = false; rTarget = 0; tpx = 0; tpy = 0; cur.classList.remove('on'); kick(); });
    }
  }

  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
}
