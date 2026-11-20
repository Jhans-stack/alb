// Brasas y cenizas rojas flotando (canvas, sin dependencias)
window.Embers = (function () {
  const cv = document.getElementById("fx"), ctx = cv.getContext("2d");
  let W, H, DPR, parts = [], intensity = 0.35, target = 0.35, mouse = { x: -999, y: -999 };

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
  }
  function make(fromBottom) {
    const size = (Math.random() * 2.6 + 0.6) * DPR;
    return {
      x: Math.random() * W, y: fromBottom ? H + 20 : Math.random() * H,
      r: size, vy: -(Math.random() * 0.7 + 0.25) * DPR, sway: Math.random() * Math.PI * 2,
      sv: Math.random() * 0.02 + 0.005, life: Math.random() * 0.6 + 0.4,
      hue: Math.random() < 0.7 ? 350 + Math.random() * 10 : 12 + Math.random() * 14, ash: Math.random() < 0.25
    };
  }
  function init() { parts = Array.from({ length: 140 }, () => make(false)); }

  let last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min((t - last) / 16.7 || 1, 3); last = t;
    intensity += (target - intensity) * 0.02;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const n = Math.floor(parts.length * Math.min(intensity, 1));
    for (let i = 0; i < n; i++) {
      const p = parts[i];
      p.sway += p.sv * dt;
      p.x += Math.sin(p.sway) * 0.6 * DPR * dt + intensity * 0.25 * DPR * dt;
      p.y += p.vy * dt * (0.6 + intensity);
      // repulsion del mouse
      const dx = p.x - mouse.x * DPR, dy = p.y - mouse.y * DPR, d2 = dx * dx + dy * dy, R = 140 * DPR;
      if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 3 * DPR; p.x += dx / d * f * dt; p.y += dy / d * f * dt; }
      if (p.y < -20 || p.x > W + 20) { parts[i] = make(true); continue; }
      const a = p.life * (p.ash ? 0.35 : 0.9) * (0.5 + 0.5 * Math.sin(p.sway * 2));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      const col = p.ash ? "160,160,170" : null;
      if (col) { g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); }
      else { g.addColorStop(0, `hsla(${p.hue},100%,62%,${a})`); g.addColorStop(0.35, `hsla(${p.hue},100%,45%,${a * 0.5})`); g.addColorStop(1, `hsla(${p.hue},100%,40%,0)`); }
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.283); ctx.fill();
    }
  }
  addEventListener("resize", () => { resize(); });
  addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  resize(); init(); requestAnimationFrame(frame);
  return { setIntensity: v => { target = v; }, burst: () => { intensity = 1.6; } };
})();
