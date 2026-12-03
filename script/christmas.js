// pixel snow + toggle, wrapped in an IIFE so it never clashes with script.js / script-pages.js globals
(() => {
  "use strict";

  const KEY = "dc-xmas-snow";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const store = {
    get() {
      try {
        return localStorage.getItem(KEY);
      } catch (e) {
        return null;
      }
    },
    set(v) {
      try {
        localStorage.setItem(KEY, v);
      } catch (e) {
        // storage blocked: the toggle still works for this visit
      }
    },
  };

  // snow is on by default; people with "reduce motion" get it off unless they turn it on
  const saved = store.get();
  let enabled = saved ? saved === "on" : !reduceMotion;

  const canvas = document.createElement("canvas");
  canvas.className = "xm-snow";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  const SIZES = [2, 2, 3, 4];
  let w = 0;
  let h = 0;
  let flakes = [];
  let raf = 0;
  let last = 0;

  function makeFlake(randomY) {
    const s = SIZES[Math.floor(Math.random() * SIZES.length)];
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -6,
      s: s,
      v: 16 + s * 9 + Math.random() * 14, // px per second, bigger = closer = faster
      p: Math.random() * Math.PI * 2,
      a: 0.55 + Math.random() * 0.45,
    };
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    const target = Math.min(110, Math.round((w * h) / 14000));
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
  }

  function frame(t) {
    const dt = Math.max(0, Math.min((t - last) / 1000, 0.05));
    last = t;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    for (const f of flakes) {
      f.y += f.v * dt;
      f.p += dt;
      f.x += Math.sin(f.p) * 12 * dt;
      if (f.y > h + 6) {
        f.y = -6;
        f.x = Math.random() * w;
      }
      if (f.x < -6) f.x = w + 6;
      else if (f.x > w + 6) f.x = -6;
      ctx.globalAlpha = f.a;
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }

  function start() {
    canvas.style.display = "";
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    ctx.clearRect(0, 0, w, h);
    canvas.style.display = "none";
  }

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "xm-toggle";
  btn.setAttribute("aria-label", "Toggle falling snow");

  function syncLabel() {
    btn.textContent = "Snow: " + (enabled ? "ON" : "OFF");
  }

  btn.addEventListener("click", () => {
    enabled = !enabled;
    store.set(enabled ? "on" : "off");
    if (enabled) start();
    else stop();
    syncLabel();
  });

  resize();
  window.addEventListener("resize", resize);
  if (enabled) start();
  else canvas.style.display = "none";
  syncLabel();
  document.body.appendChild(btn);

  // news links (index.html -> misc/news.html#news-YYYYMMDD): pictures above the target
  // finish loading after the browser first load, so re-align once the page has fully loaded
  if (location.hash.length > 1) {
    let target = null;
    try {
      target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    } catch (e) {
      target = null;
    }
    if (target) {
      window.addEventListener("load", () => target.scrollIntoView());
    }
  }
})();
