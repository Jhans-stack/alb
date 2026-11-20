const $ = id => document.getElementById(id);
const bg = $("bg"), man = $("man"), woman = $("woman"), flash = $("flash"), music = $("music");
const stage = $("stage"), world = $("world"), cursor = $("cursor");
const vig = document.querySelector(".vignette");
const l1 = $("l1"), l2 = $("l2"), startBtn = $("start"), replayBtn = $("replay");
const soundBtn = $("sound"), note = $("note");
const lyBox = $("lyrics"), lyPrev = $("lyPrev"), lyCur = $("lyCur"), lyNext = $("lyNext");

const TEXT1 = "Remember,";
const TEXT2 = "you are my speshall";
const FALLBACK_DURATION = 60;   // si no hay audio, la animacion dura esto (seg)
const FINAL_LEAD = 6;           // el mensaje final aparece X seg antes de terminar la cancion

/* ---------- utilidades ---------- */
function split(el, text) {
  // letra por letra, pero agrupadas por palabra para que nunca se corte a mitad de palabra
  el.textContent = "";
  const letters = [];
  text.split(" ").forEach((word, wi, arr) => {
    const w = document.createElement("span");
    w.className = "word";
    [...word].forEach(ch => { const s = document.createElement("span"); s.textContent = ch; w.appendChild(s); letters.push(s); });
    el.appendChild(w);
    if (wi < arr.length - 1) el.appendChild(document.createTextNode(" "));
  });
  return letters;
}
function tryPlay() {
  const p = bg.play();
  if (p && p.catch) p.catch(() => {
    const retry = () => bg.play().catch(() => {});
    ["click", "touchstart", "keydown"].forEach(ev => document.addEventListener(ev, retry, { once: true }));
  });
}
bg.addEventListener("pause", () => { if (tl && !finished) tryPlay(); });

/* ---------- audio ---------- */
function say(msg) { note.textContent = msg; note.classList.remove("hidden"); console.warn("[audio]", msg); }

// Devuelve una promesa: true si el audio suena, false si no se pudo
function startMusic() {
  soundBtn.classList.remove("hidden");
  note.classList.add("hidden");
  if (music.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
    say("No se encontró el audio en assets/audio/ (musica.mp3 o musica.wav). Abre la página con Live Server o doble clic.");
    return Promise.resolve(false);
  }
  music.muted = false; music.currentTime = 0; music.volume = 0;
  return music.play().then(() => {
    gsap.to(music, { volume: .85, duration: 3 });
    soundBtn.textContent = "🔊";
    return true;
  }).catch(err => {
    say(err.name === "NotAllowedError" ? "El navegador bloqueó el audio. Toca el botón 🔊." : "No se pudo reproducir el audio.");
    return false;
  });
}
// el boton 🔊 silencia/activa sin detener la animacion
soundBtn.addEventListener("click", () => {
  if (music.paused && !finished) { music.play().catch(() => {}); music.muted = false; soundBtn.textContent = "🔊"; return; }
  music.muted = !music.muted;
  soundBtn.textContent = music.muted ? "🔇" : "🔊";
});

// duracion de la cancion (espera a los metadatos)
function songDuration() {
  return new Promise(res => {
    const ok = () => Number.isFinite(music.duration) && music.duration > 1;
    if (ok()) return res(music.duration);
    const done = () => res(ok() ? music.duration : null);
    music.addEventListener("loadedmetadata", done, { once: true });
    setTimeout(done, 2500);
  });
}

/* ---------- letra / subtitulos ---------- */
function parseLRC(src) {
  const out = [];
  (src || "").split(/\r?\n/).forEach(line => {
    const stamps = [...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    const text = line.replace(/\[[^\]]*\]/g, "").trim();
    if (!stamps.length || !text) return;
    stamps.forEach(m => out.push({ t: +m[1] * 60 + parseFloat(m[2]) + (window.LYRICS_OFFSET || 0), text }));
  });
  return out.sort((a, b) => a.t - b.t);
}
const LYRICS = parseLRC(window.LYRICS_LRC);
let lyIndex = -2, lyHidden = false;

function renderLyrics(time) {
  if (!LYRICS.length || lyHidden) return;
  let i = -1;
  for (let k = 0; k < LYRICS.length && LYRICS[k].t <= time; k++) i = k;
  if (i === lyIndex) return;
  lyIndex = i;
  lyBox.classList.toggle("on", i >= 0);
  if (i < 0) return;
  lyPrev.textContent = i > 0 ? LYRICS[i - 1].text : "";
  lyNext.textContent = LYRICS[i + 1] ? LYRICS[i + 1].text : "";
  lyCur.textContent = LYRICS[i].text;
  gsap.fromTo(lyCur, { opacity: 0, y: 14, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: .55, ease: "power2.out", overwrite: true });
  gsap.fromTo([lyPrev, lyNext], { opacity: 0 }, { opacity: .45, duration: .8, overwrite: true });
}
function hideLyrics() { lyHidden = true; lyBox.classList.remove("on"); }

/* ---------- efectos de ambiente ---------- */
const qx = gsap.quickTo(stage, "x", { duration: 1.2, ease: "power3.out" });
const qy = gsap.quickTo(stage, "y", { duration: 1.2, ease: "power3.out" });
const cx = gsap.quickTo(cursor, "x", { duration: .35, ease: "power3.out" });
const cy = gsap.quickTo(cursor, "y", { duration: .35, ease: "power3.out" });
addEventListener("pointermove", e => {
  if (e.pointerType === "touch") return;
  qx((e.clientX / innerWidth - .5) * -30);
  qy((e.clientY / innerHeight - .5) * -18);
  cx(e.clientX); cy(e.clientY);
  gsap.to(cursor, { opacity: 1, duration: .6, overwrite: "auto" });
});

function heartbeat() {
  gsap.timeline({ repeat: -1, repeatDelay: .9 })
    .to(vig, { opacity: 1, scale: 1.04, duration: .12 })
    .to(vig, { opacity: .8, scale: 1, duration: .15 })
    .to(vig, { opacity: 1, scale: 1.05, duration: .12 })
    .to(vig, { opacity: .8, scale: 1, duration: .5, ease: "power2.out" });
}
gsap.set(vig, { opacity: .85 });
heartbeat();

function lightning(t = 0) {
  return gsap.timeline()
    .to(flash, { opacity: .55, duration: .04 }, t)
    .to(flash, { opacity: .08, duration: .06 }, t + .06)
    .to(flash, { opacity: .7, duration: .04 }, t + .14)
    .to(flash, { opacity: 0, duration: .6, ease: "power2.out" }, t + .2);
}
function shake(amount = 14, dur = .5) {
  return gsap.fromTo(world, { x: 0, y: 0 }, {
    keyframes: Array.from({ length: 10 }, (_, i) => ({
      x: (Math.random() - .5) * amount * (1 - i / 10), y: (Math.random() - .5) * amount * (1 - i / 10), duration: dur / 10 })).concat([{ x: 0, y: 0, duration: .05 }])
  });
}
let glitchTimer, flickerTimer;
function startGlitch() {
  clearTimeout(glitchTimer);
  const loop = () => {
    l2.classList.remove("glitch"); void l2.offsetWidth; l2.classList.add("glitch");
    glitchTimer = setTimeout(loop, 1800 + Math.random() * 3200);
  };
  glitchTimer = setTimeout(loop, 600);
}
function ambientFlicker() {
  clearTimeout(flickerTimer);
  const loop = () => { if (Math.random() < .5) lightning(0).timeScale(1.4); flickerTimer = setTimeout(loop, 4000 + Math.random() * 6000); };
  flickerTimer = setTimeout(loop, 5000);
}

/* ---------- linea de tiempo (dura lo que dura la cancion) ---------- */
const IN = { opacity: 1, filter: "blur(0px) drop-shadow(0 0 6px #ff1744) drop-shadow(0 0 30px #ff174488)" };
const OUT = { opacity: 0, filter: "blur(30px) drop-shadow(0 0 6px #ff1744)" };
const fx = { immediateRender: false };

function build(D) {
  const c1 = split(l1, TEXT1), c2 = split(l2, TEXT2);
  l2.classList.remove("breathe", "glitch");
  gsap.set([man, woman], { opacity: 0, filter: OUT.filter, x: 0 });
  gsap.set(flash, { opacity: 0 });

  const lead = Math.min(FINAL_LEAD, D * .3);
  const finalStart = D - lead;              // aparece el mensaje
  const tStart = 1.4;                       // primer actor
  const tConv = finalStart - 4;             // limite para el encuentro
  const avail = tConv - tStart;
  const n = Math.max(0, Math.floor(avail / 8.6));
  const cyc = n ? avail / n : 0;
  const half = cyc / 2;

  const tl = gsap.timeline({ paused: true });
  tl.to(bg, { opacity: 1, duration: 2.5, ease: "power2.out" }, 0)
    .call(() => Embers.setIntensity(.5), null, 0.5);

  // ciclos: hombre -> mujer, alternando el orden
  for (let k = 0; k < n; k++) {
    const t0 = tStart + k * cyc;
    const order = k % 2 === 0 ? [[man, -12, -6], [woman, 12, 6]] : [[woman, 12, 6], [man, -12, -6]];
    order.forEach(([el, from, to], j) => {
      const s = t0 + j * half, hold = half - 2.2 - 1.6 - .2;
      tl.fromTo(el, { ...OUT, x: from + "vw" }, { ...IN, x: "0vw", duration: 2.2, ease: "power2.out", ...fx }, s)
        .add(lightning(), s)
        .to(el, { ...OUT, x: to + "vw", duration: 1.6, ease: "power2.in", ...fx }, s + 2.2 + hold);
    });
    tl.call(() => Embers.setIntensity(.45 + .5 * Math.random()), null, t0);
  }

  // estribillos (definidos en lyrics.js): mas brasas y relampago al empezar
  (window.CHORUSES || []).forEach(([a, b]) => {
    if (b > finalStart) return;
    tl.add(lightning(), a).call(() => Embers.setIntensity(1), null, a + .3)
      .call(() => Embers.setIntensity(.5), null, b);
  });

  // encuentro: las dos sombras se acercan y se quedan juntas
  const tMeet = tStart + n * cyc;
  tl.call(() => Embers.setIntensity(1), null, tMeet)
    .fromTo(man, { ...OUT, x: "-10vw" }, { ...IN, opacity: .95, x: "22vw", duration: 2.8, ease: "power3.inOut", ...fx }, tMeet)
    .fromTo(woman, { ...OUT, x: "10vw" }, { ...IN, opacity: .95, x: "-22vw", duration: 2.8, ease: "power3.inOut", ...fx }, tMeet)
    // climax y mensaje final
    .to(flash, { opacity: .9, duration: .45, ease: "power2.in", ...fx }, finalStart - .8)
    .call(() => { Embers.burst(); shake(22, .7); hideLyrics(); }, null, finalStart - .35)
    .to([man, woman], { ...OUT, duration: 1.4, ...fx }, finalStart - .7)
    .to(flash, { opacity: 0, duration: 2, ease: "power2.out", ...fx }, finalStart - .3)
    .to(bg, { filter: "saturate(1.4) contrast(1.2) brightness(.5) hue-rotate(-6deg)", duration: 2, ...fx }, finalStart - .3)
    .to(c1, { opacity: 1, filter: "blur(0px)", duration: .9, stagger: .09, ease: "power2.out" }, finalStart + .6)
    .to(c2, { opacity: 1, filter: "blur(0px)", duration: 1, stagger: .08, ease: "power2.out" }, finalStart + 2)
    .call(() => { l2.classList.add("breathe"); startGlitch(); Embers.setIntensity(.8); }, null, finalStart + 4)
    .to({}, { duration: .01 }, D);   // fija la duracion total = cancion
  return tl;
}

/* ---------- control ---------- */
let tl, useAudio = false, finished = false;

function showReplay() { finished = true; replayBtn.classList.remove("hidden"); }

gsap.ticker.add(() => {
  if (!tl || finished) return;
  const t = useAudio ? music.currentTime : tl.time();
  if (useAudio && !music.paused) tl.time(Math.min(t, tl.duration()), false);
  renderLyrics(t);
});
music.addEventListener("ended", () => { if (useAudio) { tl.progress(1); setTimeout(showReplay, 4000); } });

async function play() {
  if (tl) tl.kill();
  clearTimeout(glitchTimer);
  finished = false; lyIndex = -2; lyHidden = false;
  lyBox.classList.remove("on");
  gsap.set(bg, { opacity: 0, filter: "saturate(1.25) contrast(1.2) brightness(.78) hue-rotate(-6deg)" });
  replayBtn.classList.add("hidden");
  bg.currentTime = 0; tryPlay();
  gsap.killTweensOf(bg, "scale");

  const pPlay = startMusic();            // dentro del clic, para que no lo bloquee el navegador
  const dur = await songDuration();
  const playing = await pPlay;
  useAudio = !!(playing && dur);
  const D = useAudio ? dur : FALLBACK_DURATION;

  gsap.fromTo(bg, { scale: 1 }, { scale: 1.18, duration: D, ease: "none" });
  ambientFlicker();
  tl = build(D);
  if (!useAudio) { tl.eventCallback("onComplete", showReplay); tl.play(0); }
}

startBtn.addEventListener("click", () => { startBtn.classList.add("hidden"); play(); });
replayBtn.addEventListener("click", play);
