/* =========================================================
   OPM — interações gerais do site
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Logo em todos os lugares ---------- */
  const tpl = $('#logo-mark');
  $$('[data-logo]').forEach(el => el.appendChild(tpl.content.cloneNode(true)));
  // ids únicos de gradiente por instância (evita conflito de <defs>)
  $$('.logo-mark').forEach((svg, i) => {
    svg.querySelectorAll('linearGradient').forEach(g => {
      const old = g.id, nu = old + '-' + i;
      g.id = nu;
      svg.querySelectorAll('[stroke="url(#' + old + ')"]').forEach(p => p.setAttribute('stroke', 'url(#' + nu + ')'));
    });
  });

  /* ---------- Preloader ---------- */
  document.body.classList.add('loading');
  const finishLoad = () => {
    const pl = $('#preloader');
    pl.classList.add('done');
    document.body.classList.remove('loading');
    setTimeout(() => pl.remove(), 1300);
    startReveals();
  };
  window.addEventListener('load', () => setTimeout(finishLoad, reduce ? 0 : 1500));
  // garantia caso o load demore (fontes/imagens)
  setTimeout(() => { if ($('#preloader') && !$('#preloader').classList.contains('done')) finishLoad(); }, 4500);

  /* ---------- Split text ---------- */
  $$('[data-split]').forEach(el => {
    let i = 0;
    const wrapWords = (text, grad) => {
      const frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span'); w.className = 'w';
        const inner = document.createElement('span');
        inner.textContent = tok; inner.style.setProperty('--i', i++);
        if (grad) inner.className = 'grad';
        w.appendChild(inner); frag.appendChild(w);
      });
      return frag;
    };
    [...el.childNodes].forEach(n => {
      if (n.nodeType === 3) el.replaceChild(wrapWords(n.textContent, false), n);
      else if (n.nodeType === 1) { const t = n.textContent; n.textContent = ''; n.appendChild(wrapWords(t, true)); }
    });
  });

  /* ---------- Reveal on scroll ---------- */
  let revealStarted = false;
  function startReveals() {
    if (revealStarted) return; revealStarted = true;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    $$('[data-reveal],[data-split],.plan').forEach(el => io.observe(el));
  }

  /* ---------- Cursor ---------- */
  if (finePointer && !reduce) {
    document.body.classList.add('has-cursor');
    const cur = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring'), lbl = ring.querySelector('span');
    let mx = -100, my = -100, rx = -100, ry = -100;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate3d(${mx}px,${my}px,0)`; }, { passive: true });
    (function loop() {
      rx += (mx - rx) * .18; ry += (my - ry) * .18;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', e => {
      const lab = e.target.closest('[data-cursor]');
      const hov = e.target.closest('a,button,[data-tilt],input,textarea,.ol');
      cur.classList.toggle('label', !!lab);
      lbl.textContent = lab ? lab.dataset.cursor : '';
      cur.classList.toggle('hover', !lab && !!hov);
    });
    document.addEventListener('mouseleave', () => { mx = my = -100; });
  }

  /* ---------- Scroll: progresso, header, nav ativa ---------- */
  const prog = $('.scroll-progress'), header = $('#header');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    header.classList.toggle('scrolled', y > 40);
    header.classList.toggle('hide', y > 700 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
    updateSteps();
  };
  addEventListener('scroll', onScroll, { passive: true });

  const navLinks = $$('.nav a');
  const secIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => secIO.observe(s));

  // menu mobile
  $('#burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  navLinks.forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  /* ---------- Magnetic ---------- */
  if (finePointer && !reduce) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('mousemove', e => {
        if (el.hasAttribute('data-reveal') && !el.classList.contains('in')) return;
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transition = 'transform .15s ease-out';
        el.style.transform = `translate(${x * .28}px,${y * .38}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; });
    });

    /* ---------- Tilt 3D ---------- */
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('mousemove', e => {
        if (el.hasAttribute('data-reveal') && !el.classList.contains('in')) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        el.style.transition = 'transform .12s ease-out, border-color .4s, box-shadow .4s';
        el.style.transform = `perspective(1000px) rotateX(${-py * 7}deg) rotateY(${px * 9}deg) translateZ(0)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1), border-color .4s, box-shadow .4s';
        el.style.transform = '';
      });
    });
  }

  /* ---------- Spotlight ---------- */
  $$('.spot,.spot-light').forEach(el => el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------- Contadores ---------- */
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1600;
      const step = t => {
        const p = clamp((t - t0) / dur, 0, 1), k = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * k);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countIO.unobserve(el);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- HERO: canvas de fluxo operacional ---------- */
  const cv = $('#heroCanvas'), ctx = cv.getContext('2d');
  let W, H, DPR, dots = [], packets = [], mouse = { x: -999, y: -999 }, heroVisible = true;
  const GAP = 38;
  function sizeCanvas() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    dots = [];
    for (let y = GAP / 2; y < H; y += GAP) for (let x = GAP / 2; x < W; x += GAP) dots.push({ x, y });
  }
  function spawnPacket() {
    const horiz = Math.random() < .6;
    const lane = horiz ? Math.floor(Math.random() * (H / GAP)) * GAP + GAP / 2 : Math.floor(Math.random() * (W / GAP)) * GAP + GAP / 2;
    const dir = Math.random() < .5 ? 1 : -1;
    packets.push({ horiz, lane, pos: dir > 0 ? -40 : (horiz ? W : H) + 40, dir, sp: 1.2 + Math.random() * 2.2, c: Math.random() < .75 ? '242,107,29' : '91,147,230' });
  }
  function drawHero() {
    if (heroVisible) {
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.sqrt(dx * dx + dy * dy);
        const k = dist < 170 ? 1 - dist / 170 : 0;
        const ox = k ? -dx / dist * k * 8 : 0, oy = k ? -dy / dist * k * 8 : 0;
        ctx.fillStyle = k ? `rgba(242,107,29,${.15 + k * .75})` : 'rgba(255,255,255,.07)';
        ctx.beginPath(); ctx.arc(d.x + ox, d.y + oy, 1.1 + k * 1.8, 0, 6.283); ctx.fill();
      }
      if (packets.length < 14 && Math.random() < .06) spawnPacket();
      packets = packets.filter(p => {
        p.pos += p.sp * p.dir;
        const x = p.horiz ? p.pos : p.lane, y = p.horiz ? p.lane : p.pos;
        const tx = p.horiz ? x - 60 * p.dir : x, ty = p.horiz ? y : y - 60 * p.dir;
        const g = ctx.createLinearGradient(tx, ty, x, y);
        g.addColorStop(0, `rgba(${p.c},0)`); g.addColorStop(1, `rgba(${p.c},.75)`);
        ctx.strokeStyle = g; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = `rgba(${p.c},1)`; ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.283); ctx.fill();
        const lim = p.horiz ? W : H;
        return p.pos > -80 && p.pos < lim + 80;
      });
    }
    requestAnimationFrame(drawHero);
  }
  sizeCanvas(); addEventListener('resize', sizeCanvas);
  if (!reduce) drawHero();
  const hero = $('#hero');
  hero.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(([e]) => heroVisible = e.isIntersecting).observe(hero);

  // parallax dos chips do hero
  if (finePointer && !reduce) {
    const layers = $$('#heroVisual [data-depth]');
    let tx = 0, ty = 0, cx = 0, cy = 0;
    hero.addEventListener('mousemove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
    (function par() {
      cx += (tx - cx) * .07; cy += (ty - cy) * .07;
      layers.forEach(l => {
        const d = +l.dataset.depth;
        if (l.classList.contains('hv-frame')) l.style.transform = `rotateY(${cx * 8}deg) rotateX(${-cy * 6}deg)`;
        else l.style.transform = `translate3d(${cx * d * -40}px,${cy * d * -40}px,0)`;
      });
      requestAnimationFrame(par);
    })();
  }
  // número vivo no chip de produtividade
  const liveNum = $('[data-live-num]');
  setInterval(() => { const v = 102 + Math.round(Math.random() * 4); liveNum.textContent = v + '%'; }, 2600);

  /* ---------- Quem somos: letras O-P-M ---------- */
  const ols = $$('[data-ol]');
  let olTimer, olIdx = 0, olUser = false;
  const setOl = i => { olIdx = i; ols.forEach((o, k) => o.classList.toggle('active', k === i)); };
  let olHover;
  ols.forEach((o, i) => {
    // pequena espera para não trocar quando o mouse só passa por cima
    o.addEventListener('mouseenter', () => { clearTimeout(olHover); olHover = setTimeout(() => { olUser = true; setOl(i); }, 220); });
    o.addEventListener('mouseleave', () => clearTimeout(olHover));
    o.addEventListener('click', () => { olUser = true; setOl(i); });
  });
  olTimer = setInterval(() => { if (!olUser) setOl((olIdx + 1) % 3); }, 8000);

  /* ---------- Mão de obra ---------- */
  const tabs = $$('.mo-tab'), panels = $$('.mo-panel');
  let moIdx = 0, moUser = false, moVisible = false, moTimer;
  function setMo(i) {
    moIdx = i;
    tabs.forEach((t, k) => { t.classList.toggle('active', k === i); t.classList.toggle('paused', moUser && k === i); });
    panels.forEach((p, k) => p.classList.toggle('active', k === i));
    // reinicia animação da barra
    tabs[i].style.animation = 'none'; void tabs[i].offsetWidth; tabs[i].style.animation = '';
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => { moUser = true; setMo(i); }));
  const moSection = $('#mao-de-obra');
  new IntersectionObserver(([e]) => { moVisible = e.isIntersecting; }, { threshold: .25 }).observe(moSection);
  moTimer = setInterval(() => { if (!moUser && moVisible) setMo((moIdx + 1) % 3); }, 9000);

  // 01 — equipe
  const crew = $('#crew'), range = $('#crewRange'), crewOut = $('#crewOut');
  const personSVG = '<svg viewBox="0 0 24 32"><circle cx="12" cy="7" r="5.5"/><path d="M2 31v-8a8 8 0 0 1 8-8h4a8 8 0 0 1 8 8v8z"/></svg>';
  for (let i = 0; i < 60; i++) { const p = document.createElement('div'); p.className = 'person'; p.innerHTML = personSVG; p.style.transitionDelay = (i % 15) * 12 + 'ms'; crew.appendChild(p); }
  const persons = $$('.person', crew);
  const setCrew = () => {
    const v = +range.value;
    crewOut.textContent = v;
    range.style.setProperty('--p', ((v - 1) / 59 * 100) + '%');
    const leaders = Math.max(1, Math.round(v / 12));
    persons.forEach((p, i) => { p.classList.toggle('on', i < v); p.classList.toggle('lead-p', i < leaders); });
  };
  range.addEventListener('input', () => { moUser = true; tabs[0].classList.add('paused'); setCrew(); });
  setCrew();
  $$('[data-shift]').forEach(b => b.addEventListener('click', () => {
    moUser = true;
    $$('[data-shift]').forEach(x => x.classList.toggle('active', x === b));
    $('#shiftOut').textContent = b.dataset.shift;
    // equipe "se reorganiza"
    persons.forEach(p => p.classList.remove('on'));
    setTimeout(setCrew, 260);
  }));

  // 02 — esteira de produção
  const conv = $('#conveyor'), boxes = $('#boxes');
  let prod = 0, rateHist = [];
  const prodCount = $('#prodCount'), prodRate = $('#prodRate'), prodPay = $('#prodPay');
  setInterval(() => {
    if (!moVisible || moIdx !== 1 || document.hidden) return;
    const Wc = conv.clientWidth;
    const b = document.createElement('div'); b.className = 'cbox';
    b.style.setProperty('--W', Wc + 'px');
    boxes.appendChild(b);
    const tHit = (0.58 * Wc + 70) / (Wc + 140) * 4500;
    setTimeout(() => {
      b.classList.add('ok'); prod++;
      rateHist.push(Date.now()); rateHist = rateHist.filter(t => Date.now() - t < 10000);
      prodCount.textContent = prod.toLocaleString('pt-BR');
      prodPay.textContent = prod.toLocaleString('pt-BR');
      prodRate.textContent = Math.round(rateHist.length * 360).toLocaleString('pt-BR');
    }, tHit);
    setTimeout(() => b.remove(), 4600);
  }, 950);

  // 03 — fluxo gestão completa
  const fnodes = $$('.fnode'), flines = $$('.fline');
  let fStep = 0;
  setInterval(() => {
    if (moIdx !== 2) return;
    fStep = (fStep + 1) % 9;
    fnodes.forEach((n, i) => n.classList.toggle('on', i * 2 <= fStep));
    flines.forEach((l, i) => l.classList.toggle('on', i * 2 + 1 <= fStep));
  }, 450);

  /* ---------- Consultoria: ciclo ---------- */
  const CYC = [
    { k: 'Medir', t: 'Medição de processos', d: 'Mapeamento e medição para conhecer o potencial real da operação: tempos, gargalos e capacidade.' },
    { k: 'Desenhar', t: 'Desenho e implantação', d: 'Desenhamos o processo ideal e implantamos junto com a sua equipe, com padrão e treinamento.' },
    { k: 'Engajar', t: 'Campanhas de produtividade', d: 'Criamos e implantamos campanhas que engajam a equipe e transformam meta em resultado.' },
    { k: 'Melhorar', t: 'Projetos e Kaizen', d: 'Planejamento, execução, controle e melhoria contínua. O ganho vira rotina e não se perde.' },
  ];
  const cycle = $('#cycle'), cc = $('#cycleCenter'), cnodes = $$('.cnode');
  let cIdx = 0, cUser = false;
  const setCycle = i => {
    cIdx = i;
    cnodes.forEach((n, k) => n.classList.toggle('active', k === i));
    cycle.querySelector('.cycle-prog').style.setProperty('--p', (i + 1) / 4);
    const c = CYC[i];
    cc.innerHTML = `<div class="cc"><small>${String(i + 1).padStart(2, '0')} · ${c.k}</small><h3>${c.t}</h3><p>${c.d}</p></div>`;
  };
  cnodes.forEach((n, i) => { n.addEventListener('mouseenter', () => { cUser = true; setCycle(i); }); n.addEventListener('click', () => { cUser = true; setCycle(i); }); });
  cycle.addEventListener('mouseleave', () => { cUser = false; });
  setCycle(0);
  setInterval(() => { if (!cUser) setCycle((cIdx + 1) % 4); }, 4500);
  const sizeCycle = () => cycle.style.setProperty('--r', (cycle.clientWidth * .4) + 'px');
  sizeCycle(); addEventListener('resize', sizeCycle);

  /* ---------- Antes x Depois ---------- */
  const before = [74, 81, 69, 86, 78, 72, 90, 84, 76, 70, 82, 79];
  const after = [101, 106, 99, 112, 108, 104, 115, 109, 103, 107, 111, 106];
  const chart = (vals, colorA, colorB, id) => {
    const n = vals.length, bw = 100 / n;
    const bars = vals.map((v, i) => `<rect x="${i * bw + bw * .18}" y="${100 - v / 125 * 100}" width="${bw * .64}" height="${v / 125 * 100}" rx="1" fill="url(#${id})"/>`).join('');
    const metaY = 100 - 100 / 125 * 100;
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${colorA}"/><stop offset="1" stop-color="${colorB}"/></linearGradient></defs>${bars}<line x1="0" x2="100" y1="${metaY}" y2="${metaY}" stroke="#fff" stroke-opacity=".6" stroke-dasharray="2 2" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`;
  };
  $('#baBefore').innerHTML = chart(before, '#8E99B2', '#4A556E', 'gb');
  $('#baAfter').innerHTML = chart(after, '#FF9A4A', '#E4521B', 'ga');
  const ba = $('#baStage');
  let dragging = false;
  const setBA = x => { const r = ba.getBoundingClientRect(); ba.style.setProperty('--x', clamp((x - r.left) / r.width * 100, 0, 100) + '%'); };
  ba.addEventListener('pointerdown', e => { dragging = true; ba.setPointerCapture(e.pointerId); setBA(e.clientX); });
  ba.addEventListener('pointermove', e => { if (dragging || finePointer) setBA(e.clientX); });
  ba.addEventListener('pointerup', () => dragging = false);
  // pequena "dica" animada ao aparecer
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    let t0 = performance.now();
    const hint = t => { const p = (t - t0) / 1800; if (p > 1) { ba.style.setProperty('--x', '50%'); return; } ba.style.setProperty('--x', (50 + Math.sin(p * Math.PI * 2) * 25) + '%'); requestAnimationFrame(hint); };
    requestAnimationFrame(hint);
  }, { threshold: .6 }).observe(ba);

  /* ---------- Etapas (linha por scroll) ---------- */
  const steps = $('#steps'), stepEls = $$('[data-step]'), stepsFill = $('#stepsFill');
  function updateSteps() {
    const r = steps.getBoundingClientRect();
    const p = clamp((innerHeight * .85 - r.top) / (innerHeight * .55), 0, 1);
    stepsFill.parentElement.style.setProperty('--s', p);
    stepsFill.style.transform = `scaleX(${p})`;
    stepEls.forEach((s, i) => s.classList.toggle('on', p >= i / 3.2 + .02 || (i === 0 && p > 0)));
  }

  /* ---------- Formulário → WhatsApp ---------- */
  $$('#pick .chip-btn').forEach(b => b.addEventListener('click', () => b.classList.toggle('active')));
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const ints = $$('#pick .chip-btn.active').map(b => b.textContent).join(', ');
    const txt = `Olá, OPM! Sou ${f.nome.value}${f.empresa.value ? ' da ' + f.empresa.value : ''}.` +
      (ints ? `\nTenho interesse em: ${ints}.` : '') + (f.msg.value ? `\n${f.msg.value}` : '');
    const url = 'https://wa.me/5511957030196?text=' + encodeURIComponent(txt);
    let link = $('#waLink');
    if (!link) {
      link = document.createElement('a');
      link.id = 'waLink'; link.className = 'btn btn-whats full'; link.target = '_blank'; link.rel = 'noopener';
      link.innerHTML = '<svg class="ic"><use href="#i-whats"/></svg> Mensagem pronta · abrir no WhatsApp';
      f.appendChild(link);
    }
    link.href = url;
    try { window.open(url, '_blank', 'noopener'); } catch (err) { /* o link abaixo do botão resolve */ }
  });

  onScroll();
})();
