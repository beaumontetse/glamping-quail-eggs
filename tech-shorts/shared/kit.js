/* Cloud Bites — shared kit used by every episode.
   Everything is driven by one paused GSAP timeline so any moment of the
   video can be drawn exactly (window.__seek(t)) and rendered frame by frame. */
const Kit = (() => {
  const SERIES = 'CLOUD BITES';
  const C = {
    ink: '#F5F7FF', dim: '#9AA3C7', faint: '#5B6590', bg: '#070B18',
    card: '#141C3B', card2: '#1D2754',
    violet: '#9B8CFF', teal: '#34E0C2', amber: '#FFC14D', coral: '#FF7A90',
    green: '#5BE49B', aws: '#FF9D2E',
  };

  const stage = document.getElementById('stage');
  const ui = document.getElementById('ui');
  const bg = document.getElementById('bg');
  bg.innerHTML = '<div class="wash"></div><div class="grid"></div><div class="vignette"></div>';
  const wash = bg.querySelector('.wash');

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  const hooks = [];

  /* ── tiny DOM helpers ── */
  function html(markup, parent = ui) {
    const t = document.createElement('template');
    t.innerHTML = markup.trim();
    const node = t.content.firstElementChild;
    parent.appendChild(node);
    return node;
  }
  function svg(markup, parent = stage) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = markup;
    parent.appendChild(g);
    return g;
  }
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ── header + stepper ── */
  function header({ episode, level, stepColors = [] }) {
    html(`<div class="hdr">
      <div class="brand">
        <svg class="mark" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="${C.amber}"/>
          <circle cx="33" cy="8" r="9" fill="${C.bg}"/><circle cx="14" cy="25" r="3.4" fill="${C.bg}"/><circle cx="25" cy="27" r="3.4" fill="${C.bg}"/></svg>
        <span>${SERIES}</span>
      </div>
      <div class="meta"><span class="ep">#${String(episode).padStart(2, '0')}</span><span class="lvl">LEVEL ${level}</span></div>
    </div>`);
    const steps = html(`<div class="steps">${stepColors.map(c => `<div class="bar"><i style="background:${c}"></i></div>`).join('')}</div>`);
    const bars = $$('.bar', steps);
    gsap.set(bars, { opacity: 0, scaleX: 0.3, transformOrigin: '0 50%' });
    return {
      showSteps(t) { tl.to(bars, { opacity: 1, scaleX: 1, duration: 0.45, stagger: 0.11, ease: 'back.out(2)' }, t); },
      fill(i, t0, t1) { tl.to($('i', bars[i]), { scaleX: 1, duration: t1 - t0, ease: 'none' }, t0); },
    };
  }

  /* ── captions: "plain words and **highlighted words**" ── */
  function caption(text, t0, t1, color = C.amber) {
    const el = html(`<div class="cap" style="--hl:${color}"><div></div></div>`);
    const inner = el.firstElementChild;
    let hl = false;
    text.split(/(\*\*)/).forEach(part => {
      if (part === '**') { hl = !hl; return; }
      part.split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { inner.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span');
        s.className = 'w' + (hl ? ' hl' : '');
        s.textContent = tok;
        inner.appendChild(s);
      });
    });
    const words = $$('.w', el);
    gsap.set(words, { y: 26 });
    tl.to(words, { opacity: 1, y: 0, duration: 0.38, stagger: 0.045 }, t0);
    tl.to(el, { opacity: 0, y: -18, duration: 0.28, ease: 'power2.in' }, t1 - 0.28);
    return el;
  }

  /* ── stop label: [STOP 1] The phonebook ── */
  function stopLabel(n, name, color, t0, t1) {
    const el = html(`<div class="stop"><span class="num" style="background:${color}">STOP ${n}</span><span class="name">${name}</span></div>`);
    gsap.set(el, { opacity: 0, y: 24 });
    tl.to(el, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.6)' }, t0);
    tl.to(el, { opacity: 0, y: -24, duration: 0.3, ease: 'power2.in' }, t1 - 0.3);
    return el;
  }

  /* ── "ON AWS | Service" chip ── */
  function awsChip(service, t0, t1, top) {
    const el = html(`<div class="aws"><span class="on">ON AWS</span><span class="sep"></span><span class="svc">${service}</span></div>`);
    if (top) el.style.top = top + 'px';
    gsap.set(el, { xPercent: -50, opacity: 0, scale: 0.6, y: 30 });
    tl.to(el, { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'back.out(2.2)' }, t0);
    tl.to(el, { scale: 1.06, duration: 0.16, yoyo: true, repeat: 1, ease: 'power1.inOut' }, t0 + 0.6);
    tl.to(el, { opacity: 0, y: -24, duration: 0.3, ease: 'power2.in' }, t1 - 0.3);
    return el;
  }

  /* ── scene helpers: fade/slide whole groups in and out ── */
  function sceneIn(el, t, opts = {}) {
    gsap.set(el, { opacity: 0, y: opts.from ?? 120 });
    tl.to(el, { opacity: 1, y: 0, duration: opts.d ?? 0.6, ease: 'power3.out' }, t);
  }
  function sceneOut(el, t, opts = {}) {
    tl.to(el, { opacity: 0, y: opts.to ?? -120, duration: opts.d ?? 0.4, ease: 'power2.in' }, t);
  }
  function pop(el, t, opts = {}) {
    gsap.set(el, { opacity: 0, scale: opts.from ?? 0.4, transformOrigin: opts.origin ?? '50% 50%' });
    tl.to(el, { opacity: 1, scale: 1, duration: opts.d ?? 0.5, ease: opts.ease ?? 'back.out(2)' }, t);
  }

  /* background wash colours follow the current idea */
  function mood(colorA, colorB, t) {
    tl.to(wash, { '--washA': colorA, '--washB': colorB, duration: 1.0, ease: 'power1.inOut' }, t);
  }

  /* ── seeking ── */
  function onSeek(fn) { hooks.push(fn); }
  function seek(t) {
    tl.time(t, false);
    // slow drift so the picture never feels frozen
    wash.style.setProperty('--ax', 20 + 9 * Math.sin(t * 0.35) + '%');
    wash.style.setProperty('--ay', 22 + 5 * Math.cos(t * 0.28) + '%');
    wash.style.setProperty('--bx', 84 + 8 * Math.cos(t * 0.31) + '%');
    wash.style.setProperty('--by', 70 + 6 * Math.sin(t * 0.26) + '%');
    hooks.forEach(fn => fn(t));
  }

  async function ready(duration) {
    await Promise.all([
      document.fonts.load('800 60px Jakarta'), document.fonts.load('700 60px Jakarta'),
      document.fonts.load('500 60px Jakarta'), document.fonts.load('700 40px JBMono'),
      document.fonts.load('500 40px JBMono'),
    ]);
    await document.fonts.ready;
    window.__duration = duration;
    window.__seek = seek;
    const q = new URLSearchParams(location.search);
    if (q.has('play')) {            // live preview in a browser: ?play or ?play=12 (start time)
      const start = parseFloat(q.get('play')) || 0, t0 = performance.now();
      const loop = () => { const t = start + (performance.now() - t0) / 1000; seek(Math.min(t, duration)); if (t < duration) requestAnimationFrame(loop); };
      loop();
    } else {
      seek(parseFloat(q.get('t')) || 0);
    }
    window.__ready = true;
  }

  return { C, tl, html, svg, $, $$, header, caption, stopLabel, awsChip, sceneIn, sceneOut, pop, mood, onSeek, seek, ready };
})();
