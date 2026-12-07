{
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.burger');
  const fc = document.querySelector('.float-call');
  const onScroll = () => { nav && nav.classList.toggle('solid', window.scrollY > 30); fc && fc.classList.toggle('on', window.scrollY > window.innerHeight * 0.8); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  if (burger) burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  document.querySelectorAll('.links a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); document.body.style.overflow = '';
  }));

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  // cold smoke canvas
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('canvas.smoke').forEach(cv => {
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, puffs = [], sparks = [], running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const size = () => {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const cols = [[143, 220, 255], [122, 168, 255], [157, 107, 255], [109, 60, 240]];
    const mkPuff = (initial) => ({
      x: rnd(-0.1, 1.1) * W, y: initial ? rnd(0.2, 1.1) * H : H + rnd(40, 200),
      r: rnd(90, 260) * (W < 700 ? 0.6 : 1), vy: rnd(0.15, 0.55), vx: rnd(-0.18, 0.18),
      c: cols[Math.floor(Math.random() * cols.length)], a: rnd(0.035, 0.09), t: rnd(0, 6.28)
    });
    const mkSpark = () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(0.6, 1.9), vy: rnd(0.2, 0.7), a: rnd(0.2, 0.9), t: rnd(0, 6.28) });
    const init = () => {
      size();
      const n = W < 700 ? 16 : 30;
      puffs = Array.from({ length: n }, () => mkPuff(true));
      sparks = Array.from({ length: W < 700 ? 40 : 90 }, mkSpark);
    };
    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of puffs) {
        p.t += 0.006; p.y -= p.vy; p.x += p.vx + Math.sin(p.t) * 0.25;
        const life = Math.min(1, Math.max(0, p.y / H));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        const al = p.a * (0.35 + life);
        g.addColorStop(0, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${al})`);
        g.addColorStop(1, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        if (p.y < -p.r) Object.assign(p, mkPuff(false));
      }
      for (const s of sparks) {
        s.t += 0.03; s.y -= s.vy;
        if (s.y < -5) { s.y = H + 5; s.x = rnd(0, W); }
        ctx.fillStyle = `rgba(200,235,255,${s.a * (0.5 + 0.5 * Math.sin(s.t))})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(draw);
    };
    init();
    const ro = new ResizeObserver(() => { const w = cv.clientWidth; if (Math.abs(w - W) > 40) init(); else size(); });
    ro.observe(cv);
    const vis = new IntersectionObserver(es => { running = es[0].isIntersecting && !reduce; if (running) draw(); });
    vis.observe(cv);
    if (reduce) { running = true; draw(); running = false; }
  });

  // parallax on hero logo
  const lg = document.querySelector('.hero-logo');
  if (lg && !reduce && window.matchMedia('(pointer:fine)').matches) {
    window.addEventListener('mousemove', e => {
      const x = (e.clientX / innerWidth - 0.5) * 14, y = (e.clientY / innerHeight - 0.5) * 14;
      lg.style.setProperty('--px', x + 'px'); lg.style.setProperty('--py', y + 'px');
    });
  }

  // toast helper
  const toast = (msg) => {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('show'), 2600);
  };

  // forms: validate, then hand off to text message (no backend yet)
  const PHONE = '+13469068204';
  document.querySelectorAll('form[data-kind]').forEach(f => {
    const done = document.getElementById(f.dataset.done);
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      f.querySelectorAll('[required]').forEach(inp => {
        const bad = inp.type === 'checkbox' ? !inp.checked : !inp.value.trim() ||
          (inp.type === 'email' && !/^\S+@\S+\.\S+$/.test(inp.value)) ||
          (inp.type === 'url' && !/^https?:\/\/\S+\.\S+/.test(inp.value));
        inp.classList.toggle('bad', bad);
        if (bad) ok = false;
      });
      const err = f.querySelector('.err');
      if (!ok) { err.textContent = 'Please fill in the highlighted fields.'; f.querySelector('.bad').focus(); return; }
      err.textContent = '';
      const lines = [f.dataset.kind === 'demo' ? 'DRY ICE RECORDS: DEMO SUBMISSION' : 'DRY ICE RECORDS: INQUIRY'];
      new FormData(f).forEach((v, k) => { if (v && k !== 'agree') lines.push(`${k}: ${v}`); });
      const msg = lines.join('\n');
      const sms = done.querySelector('.sms');
      const ua = navigator.userAgent;
      const sep = /iPhone|iPad|Mac/.test(ua) ? '&' : '?';
      sms.href = `sms:${PHONE}${sep}body=${encodeURIComponent(msg)}`;
      done.querySelector('.copy').onclick = async () => {
        try { await navigator.clipboard.writeText(msg); toast('Copied. Paste it in a text to (346) 906-8204'); }
        catch { toast('Copy blocked. Text us at (346) 906-8204'); }
      };
      f.style.display = 'none'; done.classList.add('show');
      done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
    f.querySelectorAll('input,select,textarea').forEach(i => i.addEventListener('input', () => i.classList.remove('bad')));
  });

  const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
}
