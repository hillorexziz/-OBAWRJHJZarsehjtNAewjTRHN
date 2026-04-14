"use strict";

const ui = {
  eyebrow: "Official Landing",
  title: "ANOMALY SOFT",
  download: "Скачать",
  releaseText: "Модификация еще не выпущена, мы сообщим когда она будет доступна",
  mark: "ANOMALY • 2026",
};

const titleEl = document.getElementById("title");
const eyebrowEl = document.getElementById("eyebrow");
const downloadBtn = document.getElementById("downloadBtn");
const releaseTextEl = document.getElementById("releaseText");
const scrollMark = document.getElementById("scrollMark");
const releaseSection = document.getElementById("release");

if (titleEl) titleEl.textContent = ui.title;
if (eyebrowEl) eyebrowEl.textContent = ui.eyebrow;
if (downloadBtn) downloadBtn.textContent = ui.download;
if (releaseTextEl) releaseTextEl.textContent = ui.releaseText;
if (scrollMark) scrollMark.textContent = ui.mark;

if (scrollMark && releaseSection) {
  scrollMark.addEventListener("click", () => {
    releaseSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

const blockedEvents = ["copy", "cut", "selectstart", "dragstart", "contextmenu"];
for (const eventName of blockedEvents) {
  document.addEventListener(eventName, (event) => event.preventDefault());
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    }
  },
  { threshold: 0.24 }
);
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const canvas = document.getElementById("liquidCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;
if (!canvas || !ctx) {
  document.body.classList.add("no-webgl");
} else {
  const stars = [];
  let dpr = 1;
  let width = 0;
  let height = 0;
  let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const rand = (min, max) => Math.random() * (max - min) + min;

  const resetStar = (star, fromBottom = false) => {
    star.x = rand(0, width);
    star.y = fromBottom ? rand(height + 2, height + 30) : rand(0, height);
    star.r = rand(0.7, 1.8);
    star.a = rand(0.24, 0.88);
    star.speed = rand(0.9, 2.05);
    star.twinkle = rand(0.012, 0.03);
    star.phase = rand(0, Math.PI * 2);
    star.glow = Math.random() > 0.65;
  };

  const setupCanvas = () => {
    width = Math.max(320, window.innerWidth);
    height = Math.max(420, window.innerHeight);
    const isMobile = width < 768;
    dpr = Math.min(isMobile ? 1.35 : 1.9, Math.max(1, window.devicePixelRatio || 1));

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars.length = 0;
    let count = Math.floor((width * height) / (isMobile ? 36000 : 28000));
    if (reduceMotion) count = Math.floor(count * 0.55);
    count = Math.max(26, Math.min(95, count));
    for (let i = 0; i < count; i += 1) {
      const star = {};
      resetStar(star);
      stars.push(star);
    }
  };

  const drawBackground = () => {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#05010f");
    grad.addColorStop(0.5, "#0c031d");
    grad.addColorStop(1, "#02050c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const glow1 = ctx.createRadialGradient(width * 0.22, height * 0.12, 0, width * 0.22, height * 0.12, width * 0.52);
    glow1.addColorStop(0, "rgba(145,65,255,0.32)");
    glow1.addColorStop(1, "rgba(145,65,255,0)");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, width, height);

    const glow2 = ctx.createRadialGradient(width * 0.78, height * 0.3, 0, width * 0.78, height * 0.3, width * 0.44);
    glow2.addColorStop(0, "rgba(38,240,210,0.2)");
    glow2.addColorStop(1, "rgba(38,240,210,0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, width, height);
  };

  const render = () => {
    drawBackground();
    const turbo = width < 768 ? 0.95 : 1.15;
    const speedFactor = reduceMotion ? 0.45 : 1;

    for (const star of stars) {
      star.phase += star.twinkle;
      const shift = star.speed * turbo * speedFactor;
      const prevY = star.y;
      star.y -= shift; // строго вверх

      if (star.y < -6) {
        resetStar(star, true);
      }

      const pulse = 0.55 + 0.45 * Math.sin(star.phase);
      const alpha = star.a * (0.38 + pulse * 0.62);
      const glow = star.glow ? star.r * 7.5 : star.r * 3.5;

      ctx.beginPath();
      ctx.strokeStyle = `rgba(140,120,255,${alpha * 0.18})`;
      ctx.lineWidth = Math.max(0.65, star.r * 0.8);
      ctx.shadowBlur = 0;
      ctx.moveTo(star.x, prevY + 3);
      ctx.lineTo(star.x, prevY + 3 + shift * 4.8);
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = `rgba(178,142,255,${alpha * 0.75})`;
      ctx.shadowColor = star.glow ? "rgba(38,240,210,0.85)" : "rgba(155,51,255,0.65)";
      ctx.shadowBlur = glow;
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(render);
  };

  let resizeRaf = 0;
  window.addEventListener("resize", () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      setupCanvas();
    });
  });

  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", (event) => {
    reduceMotion = event.matches;
    setupCanvas();
  });

  setupCanvas();
  render();
}
