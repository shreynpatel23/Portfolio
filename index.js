/* Combined prototype. No libraries. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = document.documentElement.classList.contains("rm");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Hero dot field: lights up and parts around the pointer ---------- */
  (function dotField() {
    const hero = $(".hero");
    const cv = $(".hero__field");
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext("2d");
    const GAP = 28;
    const REACH = 200;
    let w = 0, h = 0, raf = 0, onScreen = true;
    let px = 0, py = 0, tx = 0, ty = 0, power = 0, tPower = 0;
    let ring = -1, ringX = 0, ringY = 0, ringMax = 0;
    let zones = [];
    const inText = (x, y) => zones.some((z) => x > z[0] && x < z[2] && y > z[1] && y < z[3]);

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const ox = (w % GAP) / 2, oy = (h % GAP) / 2;
      for (let y = oy; y < h; y += GAP) {
        for (let x = ox; x < w; x += GAP) {
          let k = 0, dx = x - px, dy = y - py, d = 1;
          if (power > 0.01) {
            d = Math.hypot(dx, dy) || 1;
            k = Math.max(0, 1 - d / REACH);
            k = k * k * power;
          }
          if (ring >= 0) {
            const rd = Math.abs(Math.hypot(x - ringX, y - ringY) - ring);
            const rk = Math.max(0, 1 - rd / 70) * (1 - ring / ringMax) * 0.7;
            if (rk > k) { k = rk; dx = 0; dy = 0; }
          }
          /* Dots behind the copy stay dim, so the light flows around the text. */
          if (k >= 0.02 && inText(x, y)) k = 0;
          if (k < 0.02) {
            ctx.fillStyle = "rgba(255,255,255,0.1)";
            ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
          } else {
            const push = k * 9;
            ctx.fillStyle = "rgba(212,255,63," + (0.12 + k * 0.85).toFixed(3) + ")";
            ctx.beginPath();
            ctx.arc(x + (dx / d) * push, y + (dy / d) * push, 0.9 + k * 1.9, 0, 6.2832);
            ctx.fill();
          }
        }
      }
    }
    function tick() {
      raf = 0;
      px += (tx - px) * 0.16;
      py += (ty - py) * 0.16;
      power += (tPower - power) * 0.09;
      if (ring >= 0) { ring += 14; if (ring > ringMax) ring = -1; }
      draw();
      const moving = Math.abs(tx - px) > 0.4 || Math.abs(ty - py) > 0.4 || Math.abs(tPower - power) > 0.01 || ring >= 0;
      if (moving) kick();
    }
    function kick() {
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth;
      h = hero.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const hr = hero.getBoundingClientRect();
      zones = $$(".hero__title, .hero__lede, .hero__sub, .hero__cta, .eyebrow", hero).map((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const r = range.getBoundingClientRect();
        return [r.left - hr.left - 12, r.top - hr.top - 8, r.right - hr.left + 12, r.bottom - hr.top + 8];
      });
      draw();
    }
    function aim(x, y) {
      const r = hero.getBoundingClientRect();
      tx = x - r.left;
      ty = y - r.top;
      if (power < 0.05) { px = tx; py = ty; }
      tPower = 1;
      kick();
    }
    size();
    new ResizeObserver(size).observe(hero);
    setTimeout(size, 1800);
    if (RM) return;

    hero.addEventListener("pointermove", (e) => aim(e.clientX, e.clientY));
    hero.addEventListener("pointerdown", (e) => aim(e.clientX, e.clientY));
    hero.addEventListener("pointerleave", () => { tPower = 0; kick(); });
    hero.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") { tPower = 0; kick(); } });
    /* Keyboard: the lit area follows focus. */
    hero.addEventListener("focusin", (e) => {
      const r = e.target.getBoundingClientRect();
      aim(r.left + r.width / 2, r.top + r.height / 2);
    });
    hero.addEventListener("focusout", () => { tPower = 0; kick(); });
    new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; kick(); }).observe(hero);
    document.addEventListener("visibilitychange", kick);

    /* One ripple from the name on load. */
    setTimeout(() => {
      const t = $(".hero__title").getBoundingClientRect();
      const r = hero.getBoundingClientRect();
      ringX = t.left - r.left + Math.min(t.width, w) * 0.3;
      ringY = t.top - r.top + t.height / 2;
      ringMax = Math.hypot(w, h);
      ring = 0;
      kick();
    }, 500);
  })();

  /* ---------- Rotating word ---------- */
  (function rotator() {
    const word = $(".rotator__word");
    if (!word || RM) return;
    const words = ["ship them.", "scale them.", "trust them."];
    let i = 0;
    setInterval(() => {
      if (document.hidden || scrollY > innerHeight) return;
      i = (i + 1) % words.length;
      word.classList.add("is-out");
      setTimeout(() => {
        word.textContent = words[i];
        word.classList.remove("is-out");
        word.classList.add("is-in");
        void word.offsetWidth;
        word.classList.remove("is-in");
      }, 320);
    }, 2800);
  })();

  /* ---------- Nav: mark the section in view ---------- */
  (function nav() {
    const links = $$(".nav__links a");
    const map = new Map(links.map((a) => [$(a.getAttribute("href")), a]));
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-here", a === map.get(en.target)));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((a, sec) => sec && io.observe(sec));
  })();

  /* ---------- Demos play their entrance once, when seen ---------- */
  const seen = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      seen.unobserve(en.target);
    });
  }, { threshold: 0.3 });
  $$(".demo").forEach((d) => seen.observe(d));

  /* ---------- Surfacemap heatmap ---------- */
  (function heat() {
    const root = $(".heat");
    if (!root) return;
    const cells = $$("button", root);
    const rows = $$("b[data-r]", root), cols = $$("b[data-c]", root);
    const models = ["GPT", "Claude", "Gemini", "Perplexity"];
    const stages = ["Aware", "Consider", "Decide", "Value"];
    const label = $(".read__label"), num = $(".read__num b"), bar = $(".read__bar i");
    let current = -1;

    cells.forEach((c, i) => {
      c.style.setProperty("--d", ((i >> 2) + (i % 4)) * 45 + "ms");
      c.tabIndex = i ? -1 : 0;
      c.addEventListener("focus", () => show(i));
      c.addEventListener("click", () => show(i));
      if (finePointer) c.addEventListener("pointerenter", () => show(i));
      c.addEventListener("keydown", (e) => {
        const r = i >> 2, col = i % 4;
        const to = { ArrowRight: r * 4 + Math.min(3, col + 1), ArrowLeft: r * 4 + Math.max(0, col - 1), ArrowDown: Math.min(3, r + 1) * 4 + col, ArrowUp: Math.max(0, r - 1) * 4 + col, Home: r * 4, End: r * 4 + 3 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        cells[to].focus();
      });
    });

    function show(i) {
      if (i === current) return;
      current = i;
      const r = i >> 2, c = i % 4;
      const v = Math.round(parseFloat(cells[i].style.getPropertyValue("--v")) * 100);
      root.classList.add("is-reading");
      cells.forEach((cell, j) => {
        cell.classList.toggle("is-on", j === i);
        cell.classList.toggle("is-near", j !== i && (j >> 2 === r || j % 4 === c));
        cell.tabIndex = j === i ? 0 : -1;
      });
      rows.forEach((b, j) => b.classList.toggle("is-on", j === r));
      cols.forEach((b, j) => b.classList.toggle("is-on", j === c));
      label.textContent = models[r] + " · " + stages[c];
      num.textContent = String(v).padStart(2, "0");
      bar.style.transform = "scaleX(" + v / 100 + ")";
    }
  })();

  /* ---------- Rategate review flow ---------- */
  (function rate() {
    const root = $(".rate");
    if (!root) return;
    const stars = $$(".stars button", root);
    const steps = $$(".steps i", root);
    const hint = $(".phone__hint", root);
    const lanes = { low: $('[data-lane="low"]', root), high: $('[data-lane="high"]', root) };
    const ratingNode = $('[data-node="rating"]', root);
    let picked = 0, timer = 0;

    const light = (n) => stars.forEach((s, i) => s.classList.toggle("is-lit", i < n));
    stars.forEach((s, i) => {
      if (finePointer) s.addEventListener("pointerenter", () => light(i + 1));
      s.addEventListener("focus", () => light(Math.max(picked, i + 1)));
      s.addEventListener("blur", () => light(picked));
      s.addEventListener("click", () => pick(i + 1));
    });
    $(".stars", root).addEventListener("pointerleave", () => light(picked));

    function pick(n) {
      picked = n;
      light(n);
      stars.forEach((s, i) => {
        s.setAttribute("aria-pressed", String(i === n - 1));
        s.classList.remove("is-pop");
        if (i < n) { void s.offsetWidth; s.style.animationDelay = i * 40 + "ms"; s.classList.add("is-pop"); }
      });
      const out = n <= 3 ? "low" : "high";
      root.dataset.out = out;
      ratingNode.classList.add("is-on");
      lanes.low.classList.toggle("is-on", out === "low");
      lanes.high.classList.toggle("is-on", out === "high");
      hint.textContent = out === "low" ? "Private feedback" : "Google · Facebook";
      steps.forEach((s, i) => s.classList.toggle("on", i < 3));
      clearTimeout(timer);
      timer = setTimeout(() => steps.forEach((s, i) => s.classList.toggle("on", i < 4)), 500);
    }
  })();

  /* ---------- Awayme calendar density ---------- */
  (function cal() {
    const root = $(".demo--cal");
    if (!root) return;
    const cells = $$(".cal i", root);
    const input = $("input", root), out = $("output", root);
    const spread = (list) => list.map((_, k) => list[(k * 7) % list.length]);
    const order = [...spread(cells.filter((c) => c.classList.contains("e"))), ...spread(cells.filter((c) => !c.classList.contains("e")))];
    let shown = order.filter((c) => c.classList.contains("e")).length;

    function set() {
      const v = +input.value;
      const n = Math.round((v / 100) * cells.length);
      order.forEach((c, rank) => {
        c.style.setProperty("--d", Math.abs(rank - shown) * 16 + "ms");
        c.classList.toggle("e", rank < n);
      });
      shown = n;
      out.textContent = v + "%";
      input.style.setProperty("--p", v + "%");
      input.setAttribute("aria-valuetext", v + " percent density");
    }
    input.addEventListener("input", set);
    set();
  })();

  /* ---------- PromptSight agent flow ---------- */
  (function flow() {
    const stages = $$(".flow__stage");
    const btn = $(".run__btn"), lbl = $(".run__lbl"), status = $(".run__status"), ret = $(".flow__return");
    if (!btn) return;
    const frames = [
      { s: 0, t: "01 spec", d: 900 },
      { s: 1, t: "02 tests first", d: 900 },
      { s: 2, t: "03 build", d: 1200 },
      { s: 3, t: "04 review ×3", d: 1100 },
      { s: 3, t: "04 review · 1 finding", d: 900, mark: "is-fail" },
      { s: 2, t: "03 build · fix round 1", d: 1100, back: true },
      { s: 3, t: "04 review ×3", d: 1000 },
      { s: 3, t: "04 review · all pass", d: 800, mark: "is-pass" },
      { s: 4, t: "05 merge", d: 900 },
    ];
    let timer = 0, running = false;

    function reset() {
      clearTimeout(timer);
      stages.forEach((s) => s.classList.remove("is-active", "is-done", "is-fail", "is-pass"));
      ret.classList.remove("is-on");
      status.className = "run__status mono";
    }
    function play(i) {
      const f = frames[i];
      if (!f) {
        stages.forEach((s) => { s.classList.remove("is-active"); s.classList.add("is-done"); });
        status.textContent = "merged";
        status.className = "run__status mono is-pass";
        lbl.textContent = "Run again";
        running = false;
        return;
      }
      stages.forEach((s, j) => {
        s.classList.remove("is-active");
        if (j < f.s) s.classList.add("is-done");
      });
      const el = stages[f.s];
      el.classList.remove("is-fail", "is-pass");
      ret.classList.toggle("is-on", !!f.back);
      status.textContent = f.t;
      status.className = "run__status mono" + (f.mark ? " " + f.mark : "");
      if (f.mark) el.classList.add(f.mark);
      else {
        el.style.setProperty("--dur", f.d + "ms");
        void el.offsetWidth;
        el.classList.add("is-active");
      }
      timer = setTimeout(() => play(i + 1), f.d);
    }
    function run() {
      reset();
      running = true;
      lbl.textContent = "Running";
      play(0);
    }
    btn.addEventListener("click", run);
    if (!RM) {
      const io = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        if (!running) run();
      }, { threshold: 0.6 });
      io.observe($(".flow"));
    }
  })();

  /* ---------- Footer year and IST clock ---------- */
  (function clock() {
    const year = $("#year"), clock = $("#clock");
    if (year) year.textContent = new Date().getFullYear();
    if (!clock) return;
    const tick = () => {
      clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date()) + " IST";
    };
    tick();
    setInterval(tick, 30000);
  })();

  /* ---------- Marquee runs only while on screen ---------- */
  (function marquee() {
    const m = $(".marquee");
    if (!m) return;
    new IntersectionObserver(([en]) => m.classList.toggle("is-paused", !en.isIntersecting)).observe(m);
  })();

  /* ---------- Scroll-driven pinning ----------
     A tall track holds a sticky pin. Scroll position inside the track is the single source
     of truth: it maps to a position (item index, with a settled zone around each item and a
     transition between neighbours) and, for an item taller than the pin, to how far its own
     content has been scrolled. Nothing here prevents or alters native scrolling. */
  const PIN = document.documentElement.classList.contains("pinned");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const unease = (y) => { let a = 0, b = 1; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
  const navHeight = () => $(".nav").offsetHeight;

  function pinScroll(o) {
    const n = o.n;
    const starts = [], dwell = [], extra = [];
    let step = 0, trans = 0, total = 0, navH = 64, dragOff = 0, dragging = false, raf = 0, lastT = 0;
    let x = 0, v = 0, target = 0, snap = true;
    const SPEED = 10;
    const api = { base: 0, index: 0 };

    const scrolled = () => clamp(navH - o.track.getBoundingClientRect().top, 0, total);
    function map(s) {
      const inner = new Array(n).fill(0);
      let pos = n - 1;
      for (let i = 0; i < n; i++) {
        const a = starts[i], b = a + dwell[i];
        if (s <= b || i === n - 1) { pos = i; inner[i] = clamp(s - a - step * 0.15, 0, extra[i]); break; }
        inner[i] = extra[i];
        if (s < starts[i + 1]) { pos = i + ease((s - b) / trans); break; }
      }
      return { pos, inner };
    }
    /* Scroll offset at which a position is shown. Whole numbers land inside the settled zone. */
    function offsetOf(pos) {
      pos = clamp(pos, 0, n - 1);
      const i = Math.floor(pos), f = pos - i;
      if (f < 0.0005) return starts[i] + Math.min(step * 0.1, dwell[i] * 0.2);
      return starts[i] + dwell[i] + unease(f) * trans;
    }
    /* Scroll only decides which item is current. The change itself always plays to the end, on a
       spring that settles without overshoot and can be redirected at any moment, so stopping
       the scroll never leaves two items half swapped. */
    function frame(now) {
      raf = 0;
      const dt = clamp((now - lastT) / 1000, 0.001, 0.064);
      lastT = now;
      const m = map(scrolled());
      api.base = m.pos;
      if (dragging) { x = target + dragOff; v = 0; }
      else {
        if (Math.abs(m.pos - target) > 0.55) target = clamp(Math.round(m.pos), 0, n - 1);
        const r = o.pin.getBoundingClientRect();
        if (snap || r.bottom < 0 || r.top > innerHeight) { x = target; v = 0; snap = false; }
        else {
          const d = x - target, b = v + SPEED * d, e = Math.exp(-SPEED * dt);
          x = target + (d + b * dt) * e;
          v = (b - SPEED * (d + b * dt)) * e;
          if (Math.abs(x - target) < 0.0006 && Math.abs(v) < 0.02) { x = target; v = 0; }
        }
      }
      api.index = target;
      o.render(x, m.inner, target);
      if (x !== target || v) kick();
    }
    function kick() {
      if (raf) return;
      const t = performance.now();
      if (t - lastT > 100) lastT = t; /* waking from rest: start gently, not with a jump */
      raf = requestAnimationFrame(frame);
    }
    const stuck = () => {
      const r = o.track.getBoundingClientRect();
      return r.top <= navH + 1 && r.bottom >= navH + o.pin.clientHeight - 1;
    };
    function scrollToOffset(s, smooth) {
      window.scrollTo({ top: o.track.getBoundingClientRect().top + window.scrollY - navH + s, behavior: smooth ? "smooth" : "instant" });
    }
    /* While pinned, move the page to the item at once and let the change play. Otherwise scroll there. */
    api.goTo = (i, instant) => {
      i = clamp(i, 0, n - 1);
      if (!stuck() && !instant) return scrollToOffset(offsetOf(i), true);
      if (!stuck()) snap = true;
      target = i;
      scrollToOffset(offsetOf(i), false);
      kick();
    };
    api.seek = (pos) => { scrollToOffset(offsetOf(pos), false); kick(); };
    api.drag = (d) => { dragging = true; dragOff = d; kick(); };
    api.release = (i, speed) => {
      dragging = false;
      x = target + dragOff;
      v = speed || 0;
      dragOff = 0;
      if (stuck()) api.goTo(i);
      else if (i !== target) scrollToOffset(offsetOf(i), true);
      kick();
    };
    api.measure = (keep) => {
      const hold = keep && stuck() ? api.base : null;
      navH = navHeight();
      o.layout();
      const pinH = o.pin.clientHeight;
      step = Math.round(pinH * o.ratio);
      trans = step * 0.5;
      let s = 0;
      for (let i = 0; i < n; i++) {
        extra[i] = Math.max(0, Math.round(o.extra(i)));
        dwell[i] = step * 0.5 + extra[i];
        starts[i] = s;
        s += dwell[i] + trans;
      }
      total = s - trans;
      o.track.style.height = pinH + total + "px";
      api.length = total;
      if (hold !== null) scrollToOffset(offsetOf(hold), false);
      target = clamp(Math.round(map(scrolled()).pos), 0, n - 1);
      snap = true;
      frame(performance.now());
    };
    api.kick = kick;
    addEventListener("scroll", kick, { passive: true });
    return api;
  }
  const pins = [];
  /* Phones resize the viewport as the address bar slides: only a width change re-measures there. */
  if (PIN) {
    let lastW = innerWidth;
    const coarse = matchMedia("(pointer: coarse)").matches;
    addEventListener("resize", () => {
      if (coarse && innerWidth === lastW) return;
      lastW = innerWidth;
      pins.forEach((p) => p.measure(true));
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => pins.forEach((p) => p.measure(true)));
    window.__pinReady = true;
  }

  /* ---------- Projects: scroll through, swipe, arrow keys, buttons or jump by name ---------- */
  (function deck() {
    const deck = $(".deck");
    if (!deck || !PIN) return;
    const track = deck.closest(".track"), pin = deck.closest(".pin");
    const cards = $$(".card", deck), inners = cards.map((c) => $(".card__in", c));
    const n = cards.length;
    const tabs = $$(".pick__tab"), strip = $(".pick__tabs"), bar = $(".pick"), count = $(".pick__count b");
    const steps = $$(".round", bar), hint = $(".pick__hint", pin);
    let W = 0, D = 0, cardH = 0, heights = [], active = -1, settled = -1;
    const seen = new Set();
    cards.forEach((c, i) => (c.style.zIndex = n - i));
    const shades = cards.map((c) => {
      const el = document.createElement("span");
      el.className = "card__shade";
      c.append(el);
      return el;
    });
    const drawn = new Array(n).fill(0);

    const sc = pinScroll({
      n, track, pin, ratio: 0.75,
      layout() {
        deck.style.setProperty("--card-h", "auto");
        pin.style.paddingTop = "";
        cards.forEach((c) => c.classList.remove("is-tall"));
        heights = inners.map((el) => el.offsetHeight);
        const cs = getComputedStyle(hint);
        const room = pin.clientHeight - deck.offsetTop - parseFloat(getComputedStyle(deck).paddingTop) - hint.offsetHeight - parseFloat(cs.marginTop) - parseFloat(cs.marginBottom);
        cardH = Math.min(room, Math.max.apply(null, heights) + 2);
        /* Tall windows: share the spare height between the card and the space above it. */
        const spare = room - cardH;
        if (spare > 0) {
          cardH += Math.round(spare * 0.4);
          pin.style.paddingTop = Math.round(spare * 0.3) + "px";
        }
        deck.style.setProperty("--card-h", cardH + "px");
        cards.forEach((c, i) => c.classList.toggle("is-tall", heights[i] > cardH + 1));
        W = cards[0].offsetWidth;
        /* Far enough that a card is fully off the screen, however wide the margins are. */
        D = deck.getBoundingClientRect().left + W + 60;
      },
      extra: (i) => heights[i] - cardH,
      render(disp, inner, act) {
        let edge = 0;
        if (disp < 0) { edge = -disp; disp = 0; }
        else if (disp > n - 1) { edge = n - 1 - disp; disp = n - 1; }
        for (let i = 0; i < n; i++) {
          const c = cards[i], d = i - disp;
          if (d <= -1 || d >= 3) { c.style.visibility = "hidden"; continue; }
          let x = 0, y = 0, s = 1, r = 0, dim = 0, op = 1;
          if (d < 0) { x = d * D; r = d * 2; }
          else {
            const k = Math.min(d, 2);
            y = -12 * k;
            s = 1 - 0.034 * k;
            dim = Math.min(d, 1) * 0.6;
            if (d > 2) op = 3 - d;
          }
          if (i === act) x += edge * W * 0.2;
          c.style.visibility = "visible";
          c.style.opacity = op;
          shades[i].style.opacity = dim.toFixed(3);
          c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + r.toFixed(3) + "deg) scale(" + s.toFixed(4) + ")";
          /* Only the current card follows the scroll inside it; one on its way out holds still. */
          if (i === act || d >= 1) drawn[i] = inner[i];
          inners[i].style.transform = drawn[i] ? "translate3d(0," + -drawn[i] + "px,0)" : "";
          c.classList.toggle("has-more", i === act && inner[i] < heights[i] - cardH - 2);
        }
        if (act !== active) {
          const a = document.activeElement;
          if (a && a !== deck && deck.contains(a)) deck.focus({ preventScroll: true });
          active = act;
          cards.forEach((c, i) => { c.classList.toggle("is-active", i === act); c.inert = i !== act; });
          tabs.forEach((t, i) => {
            t.classList.toggle("is-on", i === act);
            if (i === act) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
          });
          count.textContent = cards[act].dataset.n;
          steps[0].disabled = act === 0;
          steps[1].disabled = act === n - 1;
          if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: tabs[act].offsetLeft - strip.offsetLeft - 24, behavior: "smooth" });
        }
        /* First time a card is settled on screen. */
        if (Math.abs(disp - act) < 0.02 && settled !== act) {
          settled = act;
          const r = pin.getBoundingClientRect();
          if (!seen.has(act) && r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) {
            seen.add(act);
            cards[act].dispatchEvent(new CustomEvent("firsttop"));
          }
        } else if (Math.abs(disp - act) >= 0.02) settled = -1;
      },
    });
    pins.push(sc);
    sc.measure();

    steps.forEach((b) => b.addEventListener("click", () => sc.goTo(sc.index + +b.dataset.step)));
    tabs.forEach((t, i) => t.addEventListener("click", (e) => { e.preventDefault(); sc.goTo(i); }));
    deck.addEventListener("keydown", (e) => {
      if (e.target.closest("input, [data-nodrag]")) return;
      const to = { ArrowRight: sc.index + 1, ArrowLeft: sc.index - 1, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      sc.goTo(to);
    });
    /* A link to a project by name lands on that project. */
    const fromHash = (instant) => {
      const i = cards.findIndex((c) => "#" + c.id === location.hash);
      if (i >= 0) sc.goTo(i, instant);
    };
    addEventListener("hashchange", () => fromHash(false));
    if (location.hash) requestAnimationFrame(() => fromHash(true));

    /* Swipe or drag anywhere on the card: left for the next project, right for the previous
       one. Controls never start a drag. Vertical movement is left to the page. */
    const CONTROLS = "a, button, input, label, select, textarea, [data-nodrag]";
    let pid = null, card = null, sx = 0, sy = 0, dx = 0, lastX = 0, lastT = 0, vel = 0, dragging = false;
    deck.addEventListener("pointerdown", (e) => {
      if (pid !== null || (e.pointerType === "mouse" && e.button !== 0)) return;
      const c = e.target.closest(".card");
      if (!c || !c.classList.contains("is-active") || e.target.closest(CONTROLS)) return;
      pid = e.pointerId; card = c; sx = e.clientX; sy = e.clientY; dx = 0; dragging = false; vel = 0;
      lastX = e.clientX; lastT = e.timeStamp;
    });
    deck.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pid) return;
      dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (!dragging) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        dragging = true;
        card.classList.add("is-drag");
        document.documentElement.classList.add("is-dragging");
        try { card.setPointerCapture(pid); } catch (err) {}
      }
      const dtm = e.timeStamp - lastT;
      if (dtm > 0) vel = vel * 0.4 + ((e.clientX - lastX) / dtm) * 0.6;
      lastX = e.clientX; lastT = e.timeStamp;
      sc.drag(-dx / D);
    });
    function drop(e) {
      if (e.pointerId !== pid) return;
      pid = null;
      if (!dragging) return;
      dragging = false;
      card.classList.remove("is-drag");
      document.documentElement.classList.remove("is-dragging");
      const from = cards.indexOf(card);
      const thrown = e.type === "pointerup" && (Math.abs(dx) > Math.min(W * 0.2, 160) || Math.abs(vel) > 0.5);
      const dir = Math.abs(vel) > 0.5 ? -Math.sign(vel) : -Math.sign(dx);
      const to = from + dir;
      sc.release(thrown && to >= 0 && to < n ? to : from, clamp((-vel * 1000) / D, -6, 6));
      /* A drag is not a click on whatever was under it. */
      const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
      addEventListener("click", eat, { capture: true, once: true });
      setTimeout(() => removeEventListener("click", eat, { capture: true }), 60);
    }
    deck.addEventListener("pointerup", drop);
    deck.addEventListener("pointercancel", drop);
    deck.addEventListener("lostpointercapture", (e) => { if (dragging) drop(e); });
    deck.addEventListener("dragstart", (e) => e.preventDefault());

    /* Two-finger sideways swipe on a trackpad: one project per gesture. Vertical wheel input is
       never touched, and at either end the gesture is left to the browser. */
    let sum = 0, spent = false, quiet = 0;
    deck.addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.target.closest("input") || Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.3) return;
      const to = sc.index + Math.sign(e.deltaX);
      if (!spent && (to < 0 || to >= n)) return;
      e.preventDefault();
      clearTimeout(quiet);
      quiet = setTimeout(() => { sum = 0; spent = false; }, 160);
      if (spent) return;
      sum += e.deltaX;
      if (Math.abs(sum) > 50) { spent = true; sc.goTo(to); }
    }, { passive: false });
  })();

  /* ---------- Oro AI mock interview ---------- */
  (function chat() {
    const viz = $(".demo--chat");
    if (!viz) return;
    const btn = $(".chat__play", viz), lbl = $(".chat__lbl", viz), out = $(".copilot__text", viz);
    const full = out.dataset.text;
    let t1 = 0, t2 = 0;
    function done() {
      out.textContent = full;
      viz.classList.remove("is-playing", "is-typing", "is-reset");
      lbl.textContent = "Play again";
    }
    function play() {
      clearTimeout(t1);
      clearInterval(t2);
      viz.classList.add("is-reset", "is-playing", "is-typing");
      out.textContent = "";
      lbl.textContent = "Playing";
      t1 = setTimeout(() => {
        if (RM) return done();
        let k = 0;
        t2 = setInterval(() => {
          out.textContent = full.slice(0, ++k);
          if (k >= full.length) { clearInterval(t2); t1 = setTimeout(done, 350); }
        }, 32);
      }, RM ? 250 : 1100);
    }
    btn.addEventListener("click", play);
    if (!RM) viz.closest(".card").addEventListener("firsttop", () => setTimeout(play, 500));
  })();

  /* ---------- PharmaTrack inventory ---------- */
  $$(".stock__row").forEach((row) => {
    const [minus, plus] = $$("button", row);
    const num = $("b", row), fill = $("u", row);
    let qty = +row.dataset.qty;
    function set(v) {
      qty = Math.max(0, Math.min(200, v));
      num.textContent = qty;
      fill.style.setProperty("--w", qty / 200);
      row.classList.toggle("is-low", qty < 30);
      minus.disabled = qty === 0;
      plus.disabled = qty === 200;
    }
    minus.addEventListener("click", () => set(qty - 10));
    plus.addEventListener("click", () => set(qty + 10));
    set(qty);
  });

  /* ---------- Experience: scroll through the roles from the first to the latest ----------
     Roles stay newest first in the markup; position 0 is the earliest. */
  (function scrub() {
    const root = $(".scrub");
    if (!root || !PIN) return;
    const track = root.closest(".track"), pin = root.closest(".pin");
    const input = $("input", root), stage = $(".scrub__stage", root), list = $(".scrub__ticks", root);
    const dom = $$(".role", root), steps = $$(".round", root);
    const roles = dom.slice().reverse();
    const n = roles.length, last = n - 1;
    const text = (el) => el.textContent.replace(/\s+/g, " ").trim();
    let heights = [], stageH = 0, active = -1, scrubbing = false;

    const sc = pinScroll({
      n, track, pin, ratio: 0.6,
      layout() {
        pin.style.paddingTop = "";
        heights = roles.map((r) => r.offsetHeight);
        const spare = stage.clientHeight - Math.max.apply(null, heights);
        if (spare > 0) pin.style.paddingTop = Math.round(spare * 0.5) + "px";
        stageH = stage.clientHeight;
      },
      extra: (v) => heights[v] - stageH,
      render(disp, inner, act) {
        disp = clamp(disp, 0, last);
        roles.forEach((r, v) => {
          const d = v - disp, a = Math.abs(d);
          if (a >= 1) { r.style.visibility = "hidden"; return; }
          r.style.visibility = "visible";
          r.style.opacity = clamp(1 - a * 1.9, 0, 1).toFixed(3);
          r.style.transform = "translate3d(" + (d * 72).toFixed(1) + "px," + -inner[v] + "px,0)";
        });
        if (!scrubbing) input.value = disp;
        input.style.setProperty("--p", ((scrubbing ? +input.value : disp) / last) * 100 + "%");
        if (act !== active) {
          active = act;
          roles.forEach((r, v) => (r.inert = v !== act));
          ticks.forEach((t, v) => t.classList.toggle("is-on", v === act));
          input.setAttribute("aria-valuetext", text($(".role__when", roles[act])) + ", " + text($(".role__title", roles[act])));
          steps[0].disabled = act === 0;
          steps[1].disabled = act === last;
        }
      },
    });
    /* Stops are built from each role's own date and employer text. */
    const ticks = roles.map((r, v) => {
      const li = document.createElement("li"), b = document.createElement("button");
      const when = document.createElement("span"), co = document.createElement("span");
      b.type = "button";
      b.tabIndex = -1;
      when.className = "mono";
      when.textContent = text($(".role__when", r));
      co.textContent = $$(".role__title span", r).map((s) => text(s).replace(/^at /, "")).join(" · ");
      b.append(when, co);
      li.append(b);
      list.append(li);
      b.addEventListener("click", () => sc.goTo(v));
      return b;
    });
    pins.push(sc);
    sc.measure();

    /* Dragging the thumb moves the page with it; letting go settles on the nearest role. */
    input.addEventListener("pointerdown", () => (scrubbing = true));
    input.addEventListener("input", () => { scrubbing = true; sc.seek(+input.value); });
    const settle = () => { if (!scrubbing) return; scrubbing = false; sc.goTo(Math.round(+input.value)); };
    input.addEventListener("change", settle);
    input.addEventListener("pointerup", settle);
    input.addEventListener("keydown", (e) => {
      const to = { ArrowRight: sc.index + 1, ArrowUp: sc.index + 1, ArrowLeft: sc.index - 1, ArrowDown: sc.index - 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      sc.goTo(to);
    });
    steps.forEach((s) => s.addEventListener("click", () => sc.goTo(sc.index + +s.dataset.step)));
  })();
})();
