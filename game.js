"use strict";
/* ============================================================
   SUPERCAR SHOWDOWN — game balap interaktif buat TikTok LIVE
   Penonton boost mobil favoritnya (tombol / tombol keyboard 1-0,
   atau sambungkan TikFinity -> kirim keystroke).
   Balapan jalan otomatis nonstop: finish -> podium -> balapan lagi.
   ============================================================ */

const W = 1080, H = 1920;
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const CARS = [
  { name: "FERRARI",      short: "FER", color: "#e10600", accent: "#ffd200", key: "1", img: "assets/ferrari.png",    gift: "assets/gifts/rose.png",      giftName: "Mawar" },
  { name: "McLAREN",      short: "MCL", color: "#ff8000", accent: "#47c7fc", key: "2", img: "assets/mclaren.png",    gift: "assets/gifts/tiktok.png",    giftName: "TikTok" },
  { name: "LAMBORGHINI",  short: "LAM", color: "#f5c518", accent: "#111111", key: "3", img: "assets/lambo.png",      gift: "assets/gifts/sportscar.png", giftName: "Mobil Sport" },
  { name: "PORSCHE",      short: "POR", color: "#c8ccd2", accent: "#d5001c", key: "4", img: "assets/porsche.png",    gift: "assets/gifts/heart.png",     giftName: "Hati" },
  { name: "MERCEDES-AMG", short: "AMG", color: "#00a19c", accent: "#e8e8e8", key: "5", img: "assets/mercedes.png",   gift: "assets/gifts/moneygun.png",  giftName: "Money Gun" },
  { name: "RED BULL",     short: "RBR", color: "#1e2a56", accent: "#ffc906", key: "6", img: "assets/redbull.png",    gift: "assets/gifts/rocket.png",    giftName: "Roket" },
  { name: "ASTON MARTIN", short: "AST", color: "#005f4f", accent: "#cedc00", key: "7", img: "assets/aston.png",      gift: "assets/gifts/swan.png",      giftName: "Angsa" },
  { name: "BUGATTI",      short: "BUG", color: "#2a52e0", accent: "#e4002b", key: "8", img: "assets/bugatti.png",    gift: "assets/gifts/galaxy.png",    giftName: "Galaksi" },
  { name: "BMW M",        short: "BMW", color: "#e8e8e8", accent: "#0066b1", key: "9", img: "assets/bmw.png",        gift: "assets/gifts/motorcycle.png", giftName: "Motor" },
  { name: "KOENIGSEGG",   short: "KOE", color: "#5a5f6a", accent: "#ff6a00", key: "0", img: "assets/koenigsegg.png", gift: "assets/gifts/lion.png",      giftName: "Singa" },
];

// preload gambar mobil + ikon gift TikTok (PNG transparan)
for (const c of CARS) {
  const im = new Image();
  im.src = c.img;
  c.image = im;
  const gi = new Image();
  gi.src = c.gift;
  c.giftImage = gi;
}

// label jalur: ikon gift + nama mobil + nama gift (dipakai sprite & fallback)
function drawLaneLabel(car, cy) {
  const topY = cy - TRACK.laneH / 2;
  const gi = car.giftImage;
  if (gi && gi.complete && gi.naturalWidth > 0) {
    const gs = 36, gr = gi.naturalHeight / gi.naturalWidth;
    ctx.drawImage(gi, TRACK.x + 2, topY + 2, gs, gs * gr);
  }
  ctx.fillStyle = "#fff"; ctx.font = "bold 20px Archivo"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(car.name, TRACK.x + 44, topY + 17);
  const nw = ctx.measureText(car.name).width;
  ctx.fillStyle = "#ffb3c8"; ctx.font = "600 16px Archivo";
  ctx.fillText("• kirim " + car.giftName, TRACK.x + 50 + nw, topY + 17);
  ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = "bold 16px Archivo"; ctx.textAlign = "right";
  ctx.fillText("[" + car.key + "]", FINISH_X + 62, cy);
  ctx.textAlign = "left";
}

// ---- layout lintasan ----
const TRACK = { x: 40, y: 300, w: 1000, laneH: 108, gap: 8 };
const START_X = TRACK.x + 70;          // garis start (px)
const FINISH_X = TRACK.x + TRACK.w - 90; // garis finish (px)
const RACE_LEN = FINISH_X - START_X;

// ---- sound effect (WebAudio, tanpa file) ----
let audioCtx = null, lastBoostSfx = 0;
function ensureAudio() {
  if (!audioCtx) { try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* abaikan */ } }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
}
function tone(freqA, freqB, dur, type, vol, delay) {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime + (delay || 0);
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type || "square";
  o.frequency.setValueAtTime(freqA, t0);
  if (freqB) o.frequency.exponentialRampToValueAtTime(freqB, t0 + dur);
  g.gain.setValueAtTime(vol || 0.05, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(audioCtx.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
function sfxBoost() {
  const now = performance.now();
  if (now - lastBoostSfx < 90) return; // jangan spam bunyi
  lastBoostSfx = now;
  tone(280, 950, 0.18, "sawtooth", 0.06); // whoosh nitro
}
function sfxBeep(final) { tone(final ? 990 : 620, null, final ? 0.28 : 0.12, "square", 0.05); }
function sfxWin() { [523, 659, 784, 1047].forEach((f, i) => tone(f, null, 0.22, "triangle", 0.07, i * 0.11)); }
window.addEventListener("pointerdown", ensureAudio);
window.addEventListener("keydown", ensureAudio);

// ---- state ----
let wins = JSON.parse(localStorage.getItem("supercar-wins") || "{}");
let raceNo = parseInt(localStorage.getItem("supercar-race") || "1", 10);
let state = "countdown"; // countdown | racing | finished
let stateT = 0;          // detik di state saat ini
let cars = [];
let particles = [];
let chatFeed = [];
let chatTimer = 0;
let winner = null;

const CHEERS = [
  "AYO FERRARI!!", "McLaren kenceng banget", "LAMBO GASSS", "Porsche nyalip woy",
  "AMG jangan kasih kendor", "Red Bull mode barbar", "Aston elegan tapi galak",
  "BUGATTI TURBO!!", "BMW M underrated sih", "Koenigsegg dark horse",
  "gift buat nomor 1!", "spam boost spam boost", "tipis banget itu finish-nya",
  "GG yang menang", "rematch dong", "indonesia mana suaranya", "boost boost boost",
];
const NAMES = ["dimas", "sari", "budi", "rina", "agus", "dewi", "joko", "putri", "andi", "mega", "rizky", "tania"];

function resetRace() {
  finishCount = 0;
  cars = CARS.map((c, i) => ({
    ...c,
    lane: i,
    pos: 0,                                  // 0..1 progres
    base: 0.0035 + Math.random() * 0.0013,   // kecepatan dasar -> balapan 3-4 menit (simulasi median ±3:29), biar gift sempat masuk banyak
    surgeT: 1 + Math.random() * 3,           // timer ganti mode surge
    surge: 1,
    boostT: 0,
    finished: false,
    finishRank: 0,
    wobble: Math.random() * Math.PI * 2,
  }));
  winner = null;
  state = "countdown";
  stateT = 0;
}

function saveWins() {
  localStorage.setItem("supercar-wins", JSON.stringify(wins));
  localStorage.setItem("supercar-race", String(raceNo));
}

function boost(car, source) {
  if (state !== "racing" || car.finished) return;
  sfxBoost();
  car.boostT = Math.min(6, car.boostT + 3.0); // gift bertumpuk = nitro lebih lama
  for (let i = 0; i < 14; i++) {
    particles.push({
      x: carX(car) - 60, y: laneY(car.lane) + TRACK.laneH / 2 + (Math.random() - 0.5) * 30,
      vx: -260 - Math.random() * 160, vy: (Math.random() - 0.5) * 60,
      life: 0.35 + Math.random() * 0.2, t: 0, color: "#ffb300", size: 6 + Math.random() * 8, kind: "flame",
    });
  }
  if (source) pushChat(source, "BOOST " + car.name + "!!");
}

function pushChat(user, text) {
  chatFeed.push({ user, text, t: 0 });
  if (chatFeed.length > 7) chatFeed.shift();
}

function carX(car) { return START_X + car.pos * RACE_LEN; }
function laneY(lane) { return TRACK.y + lane * (TRACK.laneH + TRACK.gap); }

// ---- update ----
let finishCount = 0;
let lastCount = 3;
function update(dt) {
  stateT += dt;

  if (state === "countdown") {
    const c = Math.max(1, Math.ceil(3 - stateT));
    if (c !== lastCount) { lastCount = c; sfxBeep(false); }
    if (stateT > 3) { state = "racing"; stateT = 0; lastCount = 3; sfxBeep(true); }
  }
  if (state === "finished" && stateT > 6) { raceNo++; saveWins(); resetRace(); }

  if (state === "racing") {
    const avg = cars.reduce((s, c) => s + c.pos, 0) / cars.length;
    for (const car of cars) {
      if (car.finished) continue;
      car.surgeT -= dt;
      if (car.surgeT <= 0) {
        car.surgeT = 0.8 + Math.random() * 2.4;
        car.surge = 0.72 + Math.random() * 0.65; // kadang ngacir, kadang kendor
      }
      // rubber-band: yang ketinggalan dibantu dikit, yang depan ditekan dikit -> finish rapat
      const rubber = 1 + (avg - car.pos) * 0.55;
      let speed = car.base * car.surge * rubber;
      if (car.boostT > 0) { car.boostT -= dt; speed *= 2.3; }
      car.pos += speed * dt;
      car.wobble += dt * 10;
      if (car.pos >= 1) {
        car.pos = 1; car.finished = true; finishCount++;
        car.finishRank = finishCount;
        if (!winner) {
          winner = car;
          wins[car.name] = (wins[car.name] || 0) + 1;
          saveWins();
          confetti(car);
          sfxWin();
          state = "finished"; stateT = 0;
        }
      }
    }
  }

  // partikel
  particles = particles.filter(p => (p.t += dt) < p.life);
  // chat simulasi biar layar hidup
  chatTimer -= dt;
  if (chatTimer <= 0) {
    chatTimer = 1.6 + Math.random() * 2.2;
    pushChat(NAMES[Math.floor(Math.random() * NAMES.length)], CHEERS[Math.floor(Math.random() * CHEERS.length)]);
  }
  for (const m of chatFeed) m.t += dt;
}

function confetti(car) {
  const cols = [car.color, car.accent, "#ffffff", "#ffd700", "#00e5ff"];
  for (let i = 0; i < 160; i++) {
    particles.push({
      x: FINISH_X, y: laneY(car.lane) + TRACK.laneH / 2,
      vx: (Math.random() - 0.5) * 900, vy: -Math.random() * 700 - 100,
      life: 1.4 + Math.random(), t: 0, color: cols[i % cols.length],
      size: 6 + Math.random() * 8, kind: "confetti", rot: Math.random() * 6.28,
    });
  }
}

// ---- gambar mobil (sprite PNG dari Google, fallback vektor) ----
function drawCar(car) {
  const cx = carX(car);
  const cy = laneY(car.lane) + TRACK.laneH / 2; // tetap di jalur — tidak melayang/goyang
  const L = 118, Wd = 52; // panjang & lebar mobil (fallback vektor)
  const img = car.image;
  if (img && img.complete && img.naturalWidth > 0) {
    const iw = 208, ih = iw * img.naturalHeight / img.naturalWidth;
    // bayangan
    ctx.fillStyle = "rgba(0,0,0,.4)";
    ctx.beginPath(); ctx.ellipse(cx, cy + ih / 2 - 4, iw / 2 - 8, 9, 0, 0, 6.29); ctx.fill();
    // api nitro di belakang mobil (sisi kiri)
    if (car.boostT > 0) {
      ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = "#ff9800";
      ctx.beginPath();
      ctx.moveTo(cx - iw / 2 + 8, cy - 9); ctx.lineTo(cx - iw / 2 - 30 - Math.random() * 20, cy + 2); ctx.lineTo(cx - iw / 2 + 8, cy + 13);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe082";
      ctx.beginPath();
      ctx.moveTo(cx - iw / 2 + 8, cy - 4); ctx.lineTo(cx - iw / 2 - 18 - Math.random() * 10, cy + 2); ctx.lineTo(cx - iw / 2 + 8, cy + 8);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.drawImage(img, cx - iw / 2, cy - ih / 2, iw, ih);
    drawLaneLabel(car, cy);
    return;
  }
  ctx.save();
  ctx.translate(cx, cy);
  // bayangan
  ctx.fillStyle = "rgba(0,0,0,.45)";
  roundRect(-L / 2 + 4, -Wd / 2 + 6, L, Wd, 16); ctx.fill();
  // roda
  ctx.fillStyle = "#0a0a0a";
  for (const [wx, wy] of [[-L / 2 + 16, -Wd / 2 - 4], [L / 2 - 28, -Wd / 2 - 4], [-L / 2 + 16, Wd / 2 - 4], [L / 2 - 28, Wd / 2 - 4]]) {
    roundRect(wx, wy, 20, 9, 3); ctx.fill();
  }
  // bodi
  ctx.fillStyle = car.color;
  roundRect(-L / 2, -Wd / 2, L, Wd, 18); ctx.fill();
  // hidung (depan = kanan)
  ctx.beginPath();
  ctx.moveTo(L / 2 - 26, -Wd / 2 + 4); ctx.lineTo(L / 2 + 4, 0); ctx.lineTo(L / 2 - 26, Wd / 2 - 4); ctx.closePath();
  ctx.fill();
  // kabin / kaca
  ctx.fillStyle = "rgba(10,16,28,.9)";
  roundRect(-6, -Wd / 2 + 9, 42, Wd - 18, 10); ctx.fill();
  // stripe aksen
  ctx.fillStyle = car.accent;
  ctx.fillRect(-L / 2 + 6, -4, L - 40, 8);
  // spoiler
  ctx.fillRect(-L / 2 - 2, -Wd / 2 + 2, 8, Wd - 4);
  // label singkatan
  ctx.fillStyle = "rgba(0,0,0,.55)";
  ctx.font = "bold 17px Archivo"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(car.short, -L / 2 + 26, 1);
  ctx.restore();

  // api nitro
  if (car.boostT > 0) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "#ff9800";
    ctx.beginPath();
    ctx.moveTo(cx - L / 2 - 6, cy - 10); ctx.lineTo(cx - L / 2 - 34 - Math.random() * 18, cy); ctx.lineTo(cx - L / 2 - 6, cy + 10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe082";
    ctx.beginPath();
    ctx.moveTo(cx - L / 2 - 6, cy - 5); ctx.lineTo(cx - L / 2 - 20 - Math.random() * 10, cy); ctx.lineTo(cx - L / 2 - 6, cy + 5);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  drawLaneLabel(car, cy);
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---- render ----
function draw() {
  // latar
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#141826"); g.addColorStop(1, "#0a0c14");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // header
  ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.font = "900 54px Orbitron, Archivo";
  ctx.fillText("SUPERCAR SHOWDOWN", 40, 84);
  ctx.font = "700 25px Orbitron, Archivo"; ctx.fillStyle = "#ffb300";
  ctx.fillText("BALAPAN #" + raceNo + "  •  SIAPA JUARA KALI INI?", 40, 128);
  // badge LIVE
  ctx.fillStyle = "#e10600"; roundRect(W - 190, 44, 150, 52, 26); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 28px Archivo"; ctx.textAlign = "center";
  ctx.fillText("● LIVE", W - 115, 80);
  ctx.textAlign = "left";

  // papan juara (top-3 kemenangan)
  const sorted = [...CARS].sort((a, b) => (wins[b.name] || 0) - (wins[a.name] || 0));
  ctx.font = "bold 24px Archivo"; ctx.fillStyle = "#9aa3b2";
  ctx.fillText("🏆 KLASEMEN MENANG", 40, 178);
  sorted.slice(0, 3).forEach((c, i) => {
    const x = 40 + i * 345;
    ctx.fillStyle = "rgba(255,255,255,.06)"; roundRect(x, 192, 325, 62, 12); ctx.fill();
    ctx.fillStyle = c.color; roundRect(x + 10, 206, 34, 34, 8); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 24px Archivo";
    ctx.fillText((i + 1) + ". " + c.name, x + 56, 232);
    ctx.textAlign = "right"; ctx.fillText((wins[c.name] || 0) + "x", x + 312, 232); ctx.textAlign = "left";
  });

  // aspal
  ctx.fillStyle = "#232733"; roundRect(TRACK.x, TRACK.y - 14, TRACK.w, CARS.length * (TRACK.laneH + TRACK.gap) + 20, 14); ctx.fill();
  CARS.forEach((c, i) => {
    const y = laneY(i);
    if (i % 2 === 0) { ctx.fillStyle = "rgba(255,255,255,.035)"; ctx.fillRect(TRACK.x, y - 4, TRACK.w, TRACK.laneH + 4); }
    ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.setLineDash([16, 14]); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(TRACK.x + 8, y + TRACK.laneH + 2); ctx.lineTo(TRACK.x + TRACK.w - 8, y + TRACK.laneH + 2); ctx.stroke();
    ctx.setLineDash([]);
  });
  // garis start & finish
  ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(START_X - 3, TRACK.y - 8, 6, CARS.length * (TRACK.laneH + TRACK.gap) + 8);
  for (let r = 0; r < 44; r++) for (let c2 = 0; c2 < 2; c2++) {
    ctx.fillStyle = (r + c2) % 2 ? "#111" : "#fff";
    ctx.fillRect(FINISH_X + c2 * 14, TRACK.y - 8 + r * 27, 14, 27);
  }
  ctx.fillStyle = "#ffd700"; ctx.font = "bold 22px Archivo"; ctx.textAlign = "center";
  ctx.fillText("FINISH", FINISH_X + 14, TRACK.y - 20); ctx.textAlign = "left";

  // mobil (urut gambar: yang belakang dulu)
  [...cars].sort((a, b) => a.pos - b.pos).forEach(drawCar);

  // partikel
  for (const p of particles) {
    const a = 1 - p.t / p.life;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = p.color;
    if (p.kind === "confetti") {
      p.x += p.vx * 0.016; p.y += p.vy * 0.016; p.vy += 900 * 0.016; p.rot += 0.2;
      ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    } else {
      p.x += p.vx * 0.016; p.y += p.vy * 0.016;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  }

  // panel bawah: posisi live + chat
  const panelY = 1560;
  ctx.fillStyle = "rgba(255,255,255,.05)"; roundRect(40, panelY, 620, 320, 14); ctx.fill();
  ctx.fillStyle = "#9aa3b2"; ctx.font = "bold 22px Archivo"; ctx.textAlign = "left";
  ctx.fillText("POSISI LIVE", 64, panelY + 36);
  const order = [...cars].sort((a, b) => b.pos - a.pos);
  order.slice(0, 5).forEach((c, i) => {
    const y = panelY + 78 + i * 46;
    ctx.fillStyle = c.color; roundRect(64, y - 18, 26, 26, 6); ctx.fill();
    const gi = c.giftImage;
    if (gi && gi.complete && gi.naturalWidth > 0) ctx.drawImage(gi, 98, y - 15, 28, 28 * gi.naturalHeight / gi.naturalWidth);
    ctx.fillStyle = "#fff"; ctx.font = "bold 24px Archivo";
    ctx.fillText((i + 1) + ". " + c.name, 134, y + 4);
    ctx.textAlign = "right"; ctx.fillStyle = "#9aa3b2";
    ctx.fillText(Math.floor(c.pos * 100) + "%", 636, y + 4); ctx.textAlign = "left";
  });

  ctx.fillStyle = "rgba(255,255,255,.05)"; roundRect(684, panelY, 356, 320, 14); ctx.fill();
  ctx.fillStyle = "#9aa3b2"; ctx.font = "bold 22px Archivo"; ctx.textAlign = "left";
  ctx.fillText("CHAT", 708, panelY + 36);
  chatFeed.slice(-6).forEach((m, i) => {
    const y = panelY + 78 + i * 42;
    ctx.fillStyle = "#ffb300"; ctx.font = "bold 20px Archivo";
    ctx.fillText(m.user + ":", 708, y);
    ctx.fillStyle = "#e8eaf0"; ctx.font = "20px Archivo";
    const label = m.user + ": ";
    ctx.fillText(m.text.slice(0, 24), 708 + ctx.measureText(label).width + 2, y);
  });

  // overlay state
  if (state === "countdown") {
    ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; ctx.textAlign = "center";
    ctx.font = "900 120px Orbitron, Archivo";
    ctx.fillText(String(Math.max(1, Math.ceil(3 - stateT))), W / 2, H / 2 - 60);
    ctx.font = "bold 40px Archivo";
    ctx.fillText("BALAPAN #" + raceNo + " DIMULAI...", W / 2, H / 2 + 30);
    ctx.font = "28px Archivo"; ctx.fillStyle = "#ffb300";
    ctx.fillText("Pilih jagoanmu & kirim BOOST!", W / 2, H / 2 + 84);
    ctx.textAlign = "left";
  }
  if (state === "finished" && winner) {
    ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.font = "900 64px Orbitron, Archivo"; ctx.fillStyle = winner.color;
    ctx.fillText("🏆 " + winner.name, W / 2, H / 2 - 90);
    ctx.fillStyle = "#fff"; ctx.font = "900 92px Orbitron, Archivo";
    ctx.fillText("MENANG!", W / 2, H / 2 + 10);
    ctx.font = "bold 34px Archivo"; ctx.fillStyle = "#ffd700";
    ctx.fillText("Total kemenangan: " + (wins[winner.name] || 0) + "x", W / 2, H / 2 + 72);
    ctx.font = "28px Archivo"; ctx.fillStyle = "#e8eaf0";
    ctx.fillText("Balapan berikutnya " + Math.max(1, Math.ceil(6 - stateT)) + " detik lagi...", W / 2, H / 2 + 128);
    ctx.textAlign = "left";
  }
  if (state === "racing") {
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "bold 24px Archivo"; ctx.textAlign = "center";
    ctx.fillText("🔥 KIRIM GIFT BUAT BOOST JAGOANMU! 🔥", W / 2, 1528);
    ctx.textAlign = "left";
  }
}

// ---- input ----
const boostbar = document.getElementById("boostbar");
CARS.forEach(c => {
  const b = document.createElement("button");
  b.innerHTML = '<img src="' + c.gift + '" alt="">' + c.key + " " + c.short;
  b.style.background = c.color;
  b.onclick = () => { const car = cars.find(x => x.name === c.name); if (car) boost(car, "kamu"); };
  boostbar.appendChild(b);
});

window.addEventListener("keydown", e => {
  if (e.key === " ") { e.preventDefault(); if (state === "countdown") stateT = 3; return; }
  if (e.key === "r" || e.key === "R") { finishCount = 0; resetRace(); return; }
  if (e.key === "g" || e.key === "G") {
    const alive = cars.filter(c => !c.finished);
    if (alive.length) boost(alive[Math.floor(Math.random() * alive.length)], "gift");
    return;
  }
  const car = cars.find(c => c.key === e.key);
  if (car) boost(car, "penonton");
});

// ---- loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
resetRace();
requestAnimationFrame(frame);
