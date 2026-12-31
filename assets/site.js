// The notebook. It loads closed; the first scroll, or a click on it, opens it. Scrolling away from a spread closes the book; past halfway it reopens at the next one.
// Scrolling back does the same in reverse. The scroll itself is never taken over.
// Clicking a topic keeps the book open and turns a page straight to it.
(() => {
  const root = document.documentElement;
  const binder = document.querySelector('.binder');
  const pin = binder.querySelector('.pin');
  const book = binder.querySelector('.book');
  const spreads = [...book.querySelectorAll('.spread')];
  const last = spreads.length - 1;
  const LEAD = 0.4;     // screens of scroll before the first spread, where the book is still closed (see .binder height)
  const canMove = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 520px)');
  const wide = matchMedia('(min-width: 860px)');

  const tabs = document.createElement('nav');
  tabs.className = 'tabs';
  tabs.setAttribute('aria-label', 'Notebook pages');
  for (const s of spreads) {
    const a = document.createElement('a');
    a.href = '#' + s.id;
    a.textContent = s.dataset.name;
    tabs.append(a);
  }
  book.append(tabs);
  book.insertAdjacentHTML('beforeend', '<i class="ribbon" aria-hidden="true"></i>');

  // Every spread carries the same cover, so spreads can be swapped unseen while the book is closed
  const stitches = '<rect/><rect class="in"/>';
  for (const s of spreads) {
    s.querySelector('.leaf').insertAdjacentHTML('beforeend', '<div class="sheet" aria-hidden="true"></div>');
    s.insertAdjacentHTML('beforeend', `<div class="board" aria-hidden="true"><div class="lining"></div><div class="front">
      <svg class="thread"><g class="hole">${stitches}</g><g class="yarn">${stitches}</g></svg><div class="lash"></div>
      <div class="label"><b lang="bn">মালামালের খাতা</b><span>Advanced Inventory BD</span></div><p class="hint">Scroll or tap to open</p></div></div>`);
  }

  // The message form lives at its own address. While working on this computer, use its local server.
  const form = book.querySelector('.form');
  const FORM_HOST = location.hostname === 'localhost' ? 'http://localhost:8787' : 'https://contact.advancedinventorybd.com';
  const loadForm = () => { if (!form.src) form.src = FORM_HOST + form.dataset.src; };

  let shown = -1;       // spread the book is at
  let open = 0;         // 0 closed, 1 open
  let speed = 0;
  let resting = true;   // no scrolling right now
  let intro = true;
  let focusOnOpen = false;
  let raf = 0, before = 0, restTimer = 0;

  const isLive = () => root.classList.contains('live');

  // Which spread the scroll position asks for, and how far open it should be
  function wanted() {
    const y = Math.max(0, scrollY / pin.offsetHeight);
    const p = y - LEAD;
    if (p < 0) return { i: 0, open: resting ? (y > 0.04 ? 1 : 0) : Math.min(1, y / 0.3) };
    const i = Math.min(last, Math.round(p));
    const off = Math.abs(p - i);
    return { i, open: resting ? 1 : 1 - Math.min(1, Math.max(0, (off - 0.08) / 0.36)) };
  }

  function mark(i) {
    shown = i;
    if (i >= last - 1) loadForm();
    [...tabs.children].forEach((a, n) => n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    binder.dataset.at = spreads[i].id;
  }
  function turnTo(i) {
    spreads.forEach((s, n) => { s.classList.toggle('on', n === i); s.classList.remove('settled'); });
    mark(i);
  }

  function pose() {
    // the cover leads and the page follows it
    const part = (from, to) => Math.min(1, Math.max(0, (open - from) / (to - from))).toFixed(4);
    book.style.setProperty('--c', part(0, 0.86));
    book.style.setProperty('--o', part(0.14, 1));
  }

  // Turn one page from the open spread to spread i, without closing the book.
  // Wide: the old page lifts to upright, then the new one comes down on the other side.
  // Narrow: there is one page, so it swings away (or back in) on its left edge.
  let endFlip = null;
  function flipTo(i) {
    const old = spreads[shown], next = spreads[i], forward = i > shown;
    const running = [];
    let over = false;
    cancelAnimationFrame(raf); raf = 0;
    open = 1; speed = 0; intro = false;
    pose();
    mark(i);
    next.classList.add('on');

    const onTop = (a, b) => { a.style.zIndex = 2; b.style.zIndex = 1; };
    const swing = (el, from, to, ms, easing) => {
      const a = el.animate(
        [from, to].map((deg) => ({ transform: `rotateY(${deg}deg)`, transformOrigin: el.matches('.leaf') ? '100% 50%' : '0 50%' })),
        { duration: ms, easing, fill: 'both' });
      running.push(a);
      return a;
    };
    const lift = 'cubic-bezier(.5,0,.9,.6)', land = 'cubic-bezier(.1,.45,.3,1)';
    const part = (s, name) => s.querySelector(name);

    endFlip = () => {
      if (over) return;
      over = true;
      endFlip = null;
      old.classList.remove('on', 'settled');
      next.classList.add('settled');
      running.forEach((a) => a.cancel());
      for (const s of [old, next]) { s.style.zIndex = ''; part(s, '.board').style.visibility = ''; }
      wake();
    };

    if (!wide.matches) {
      onTop(forward ? old : next, forward ? next : old);
      next.classList.add('settled');
      const a = forward ? swing(old, 0, -91, 520, 'cubic-bezier(.45,0,.7,.7)') : swing(next, -91, 0, 560, land);
      a.onfinish = () => endFlip?.();
      return;
    }
    // A cover lining would hide the other spread's left page, so the upper spread goes without
    onTop(old, next);
    if (!forward) part(old, '.board').style.visibility = 'hidden';
    const up = forward ? swing(part(old, '.right'), 0, -90, 300, lift) : swing(part(old, '.leaf'), 0, 90, 300, lift);
    up.onfinish = () => {
      if (over) return;
      onTop(next, old);
      if (forward) part(next, '.board').style.visibility = 'hidden';
      next.classList.add('settled');
      const down = forward ? swing(part(next, '.leaf'), 90, 0, 420, land) : swing(part(next, '.right'), -90, 0, 420, land);
      down.onfinish = () => { if (!over) endFlip(); };
    };
  }

  function frame(now) {
    const dt = Math.min(0.032, (now - before) / 1000 || 0.016);
    before = now;
    const want = wanted();
    if (shown < 0) turnTo(want.i);
    const goal = want.i === shown ? want.open : 0;
    // a critically damped spring: gentle on arrival, brisk when passing to another spread
    const k = intro ? 4.2 : want.i === shown ? 8 : 13;
    speed += (k * k * (goal - open) - 2 * k * speed) * dt;
    open += speed * dt;
    if (open <= 0 || open >= 1) { open = Math.min(1, Math.max(0, open)); speed = 0; }
    let swapped = false;
    if (want.i !== shown && open < 0.012) { open = 0; speed = 0; turnTo(want.i); swapped = true; }

    const here = spreads[shown];
    if (open > 0.7) here.classList.add('settled');
    else if (open < 0.35) here.classList.remove('settled');
    if (open > 0.9) {
      intro = false;
      if (focusOnOpen && want.i === shown) {
        focusOnOpen = false;
        here.querySelector('h1, h2').focus({ preventScroll: true });
      }
    }
    // never stop on the frame that swapped spreads: the book is closed and still has to open
    const done = !swapped && want.i === shown && Math.abs(goal - open) < 0.0008 && Math.abs(speed) < 0.004;
    if (done) open = goal;
    pose();
    book.classList.toggle('shut', open < 0.05 && scrollY < pin.offsetHeight * 0.04);
    raf = done ? 0 : requestAnimationFrame(frame);
  }
  function wake() {
    if (raf || endFlip || !isLive()) return;
    before = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // If any page's words do not fit (small window, large text), lay all the pages out instead
  function fits() {
    root.classList.add('measure');
    const over = (el) => el.scrollHeight > el.clientHeight + 1;
    const ok = spreads.every((s) => wide.matches
      ? !over(s.querySelector('.inside')) && (s.querySelector('.plate') || !over(s.querySelector('.right')))
      : !over(s) && (s.querySelector('.plate') ? s.querySelector('.plate').clientHeight > 100 : !over(s.querySelector('.right'))));
    root.classList.remove('measure');
    return ok;
  }
  function arrange() {
    endFlip?.();
    root.classList.toggle('live', canMove.matches);
    if (canMove.matches && !fits()) root.classList.remove('live');
    if (!isLive()) { cancelAnimationFrame(raf); raf = 0; book.classList.remove('shut'); loadForm(); }
    wake();
  }

  function goTo(hash, focus) {
    const i = spreads.findIndex((s) => '#' + s.id === hash);
    if (i < 0) return false;
    if (isLive()) {
      endFlip?.();
      const flip = i !== shown && shown >= 0 && open > 0.5;
      focusOnOpen = focus;
      scrollTo({ top: (i + LEAD) * pin.offsetHeight, behavior: 'instant' });
      resting = true;
      if (flip) flipTo(i); else wake();
    } else spreads[i].scrollIntoView();
    return true;
  }

  addEventListener('scroll', () => {
    resting = false;
    clearTimeout(restTimer);
    restTimer = setTimeout(() => { resting = true; wake(); }, 170);
    wake();
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !isLive() || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const hash = a.getAttribute('href');
    if (goTo(hash, !tabs.contains(a))) {
      e.preventDefault();
      history.pushState(null, '', hash);
    }
  });
  // The closed book opens when clicked, or when the keyboard moves to something inside it
  book.addEventListener('click', (e) => {
    if (book.classList.contains('shut') && !tabs.contains(e.target)) { e.preventDefault(); e.stopPropagation(); goTo('#register', false); }
  }, true);
  book.addEventListener('focusin', (e) => {
    if (book.classList.contains('shut') && e.target.matches(':focus-visible') && !tabs.contains(e.target)) goTo('#register', false);
  });
  addEventListener('popstate', () => goTo(location.hash || '#register', false));

  let size = '';
  addEventListener('resize', () => {
    // phones fire this when the address bar hides: only a real change of size counts
    const next = innerWidth + 'x' + pin.offsetHeight;
    if (next !== size) { size = next; arrange(); }
  });
  canMove.addEventListener('change', arrange);

  history.scrollRestoration = 'manual';   // a reload starts from the closed book again
  arrange();
  document.fonts?.ready.then(arrange);
  addEventListener('load', () => { if (location.hash) goTo(location.hash, false); });
})();
