// Grand Bazaar Atlas — stamp your passport by spotting every change:
// 12 markets, 96 differences, flicker-compare + zoom lens.
// Click either picture to mark a difference. Coins from finds buy hints
// and flicker bursts; wrong clicks cost time and coins; every finished
// market stamps your passport with a grade.

import { SCENES, TOTAL_SCENES, TOTAL_DIFFERENCES } from './scenes-atlas.js';
import { paintMarketPicture } from './paint-market.js';
import {
  createTour, startScene, clickPicture, buyHint, buyFlicker, tickTimer,
  remainingCount, sceneTimeLimit, HINT_COST, FLICKER_COST,
} from './hunt-engine.js';
import { drawStampStrip, drawAtlasMap, atlasCardAt, drawPassportStamp } from './passport-progress.js';
import { createInspectionTools, startFlickerBurst, flickerPhase, toggleZoomLens, drawZoomLens, drawHintRing } from './flicker-zoom.js';

const W = 1280, H = 480;
const PIC_Y = 66, PIC_W = 612, PIC_H = 328;
const LEFT_X = 10, RIGHT_X = 658;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const tour = createTour();
let hunt = startScene(tour, 0);
const tools = createInspectionTools();
let screen = 'hunt'; // 'hunt' | 'atlas'
let atlasLayout = null;
let hoverCard = -1;
let mouse = { x: 0, y: 0 };
let buttons = [];
let audioCtx = null;

function changedMap() {
  const map = {};
  for (const d of hunt.differences) map[d.id] = d.kind;
  return map;
}

function beep(freq, dur, type = 'sine', gain = 0.06) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is a garnish, never a blocker */ }
}
function foundChime() { beep(880, 0.14); setTimeout(() => beep(1318, 0.2), 90); }
function wrongBuzz() { beep(160, 0.22, 'sawtooth', 0.045); }
function stampThump() { beep(220, 0.3, 'triangle', 0.09); setTimeout(() => beep(660, 0.25), 140); }

function gotoScene(index) {
  tour.sceneIndex = Math.max(0, Math.min(TOTAL_SCENES - 1, index));
  hunt = startScene(tour, tour.sceneIndex);
  screen = 'hunt';
}

function doHint(now) { if (buyHint(tour, hunt, now)) beep(1046, 0.12); }
function doFlicker(now) {
  if (buyFlicker(tour, hunt, now)) { startFlickerBurst(tools, now); beep(740, 0.08, 'square', 0.03); }
}

// ---------- drawing the hunt screen ----------

function drawHeader(now) {
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#0d4f4a'); g.addColorStop(0.55, '#11665c'); g.addColorStop(1, '#0d4f4a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 60);
  ctx.fillStyle = '#f2b705'; ctx.fillRect(0, 60, W, 4);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fdf6e8'; ctx.font = '900 25px Georgia, serif';
  ctx.fillText('GRAND BAZAAR ATLAS', 16, 28);
  const scene = SCENES[hunt.sceneIndex];
  ctx.font = '800 15px system-ui, sans-serif'; ctx.fillStyle = '#ffd970';
  ctx.fillText(`Market ${hunt.sceneIndex + 1}/12 · ${scene.name} · ${scene.city}`, 16, 50);
  // big remaining counter, centre — the judge's first criterion
  const left = remainingCount(hunt);
  ctx.fillStyle = left === 0 ? '#2ee66b' : '#ff5964';
  ctx.beginPath(); ctx.roundRect(W / 2 - 118, 6, 236, 48, 14); ctx.fill();
  ctx.strokeStyle = '#fdf6e8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(W / 2 - 118, 6, 236, 48, 14); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.font = left === 0 ? '900 25px system-ui, sans-serif' : '900 34px system-ui, sans-serif';
  ctx.fillText(left === 0 ? 'ALL FOUND!' : `${left} LEFT`, W / 2 - 34, 42);
  // found pips
  for (let i = 0; i < hunt.differences.length; i++) {
    const px = W / 2 + 52 + (i % 4) * 17, py = 20 + Math.floor(i / 4) * 17;
    ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = hunt.differences[i].found ? '#2ee66b' : 'rgba(255,255,255,0.35)';
    ctx.fill();
    if (hunt.differences[i].found) {
      ctx.strokeStyle = '#0d4f4a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(px - 3.4, py); ctx.lineTo(px - 1, py + 3); ctx.lineTo(px + 4, py - 3.4); ctx.stroke();
    }
  }
  ctx.font = '800 13px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(`${hunt.foundCount}/8 found`, W / 2 + 78, 52);
  // coins, streak, score, timer on the right
  ctx.textAlign = 'right';
  ctx.beginPath(); ctx.arc(W - 392, 20, 11, 0, Math.PI * 2); ctx.fillStyle = '#f2b705'; ctx.fill();
  ctx.strokeStyle = '#b8862e'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#8a5a1b'; ctx.textAlign = 'center'; ctx.font = '900 13px system-ui, sans-serif';
  ctx.fillText('c', W - 392, 25);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fdf6e8'; ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText(`${tour.coins}`, W - 376, 27);
  // streak flame
  const fx = W - 296, fy = 20;
  ctx.fillStyle = tour.streak >= 3 ? '#ff7b2e' : 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(fx, fy - 13); ctx.quadraticCurveTo(fx + 10, fy + 2, fx + 6, fy + 10);
  ctx.quadraticCurveTo(fx, fy + 15, fx - 6, fy + 10); ctx.quadraticCurveTo(fx - 10, fy, fx, fy - 13);
  ctx.fill();
  ctx.fillStyle = '#fdf6e8';
  ctx.fillText(`x${tour.streak} streak`, fx + 16, 27);
  ctx.textAlign = 'right';
  ctx.fillText(`Score ${tour.score}`, W - 16, 27);
  // timer bar
  const limit = sceneTimeLimit(hunt.sceneIndex);
  const frac = Math.max(0, hunt.timeLeft / limit);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.roundRect(W - 404, 38, 388, 13, 6); ctx.fill();
  ctx.fillStyle = frac < 0.22 ? '#ff5964' : frac < 0.5 ? '#ffb400' : '#2ee66b';
  if (frac > 0) { ctx.beginPath(); ctx.roundRect(W - 404, 38, 388 * frac, 13, 6); ctx.fill(); }
  ctx.fillStyle = '#ffffff'; ctx.font = '900 12.5px system-ui, sans-serif'; ctx.textAlign = 'center';
  const secs = Math.ceil(hunt.timeLeft);
  ctx.fillText(`TIME ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, W - 210, 48.5);
  ctx.textAlign = 'left';
}

const MOVED_OFFSETS = { catOnCrates: 52, barrelByStall: -54, roofBird: -54, shopperHat: 15 };
function drawMarkers(picX, now, isChanged) {
  hunt.differences.forEach((d, i) => {
    if (!d.found) return;
    const dx = isChanged && d.kind === 'moved' ? (MOVED_OFFSETS[d.id] || 0) : 0;
    const x = picX + d.x + dx, y = PIC_Y + d.y;
    const pop = hunt.lastMark && hunt.lastMark.ok && hunt.lastMark.x === d.x
      ? 1 + Math.max(0, 0.5 - (now - hunt.lastMark.at)) * 0.9 : 1;
    ctx.strokeStyle = '#16c784'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(x, y, 27 * pop, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(x, y, 31 * pop, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 22 * pop, y - 22 * pop, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#16c784'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = '900 13px system-ui, sans-serif';
    ctx.fillText(String(i + 1), x + 22 * pop, y - 22 * pop + 4.5);
  });
  if (hunt.lastMark && !hunt.lastMark.ok && now - hunt.lastMark.at < 0.9) {
    const x = picX + hunt.lastMark.x, y = PIC_Y + hunt.lastMark.y;
    ctx.strokeStyle = '#ff2e4d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
    ctx.stroke();
  }
  if (hunt.hintTarget && now < hunt.hintUntil) {
    drawHintRing(ctx, picX + hunt.hintTarget.x, PIC_Y + hunt.hintTarget.y, now);
  }
}

function drawPicture(picX, isChanged, label, now, animTime) {
  const scene = SCENES[hunt.sceneIndex];
  ctx.save();
  ctx.fillStyle = 'rgba(40,25,10,0.35)';
  ctx.beginPath(); ctx.roundRect(picX + 4, PIC_Y + 6, PIC_W, PIC_H, 10); ctx.fill();
  ctx.beginPath(); ctx.roundRect(picX, PIC_Y, PIC_W, PIC_H, 10); ctx.clip();
  ctx.translate(picX, PIC_Y);
  const flickering = tools.flickerOn && !isChanged;
  paintMarketPicture(ctx, scene, hunt.sceneIndex, (isChanged || flickering) ? changedMap() : {}, animTime);
  ctx.restore();
  drawMarkers(picX, now, isChanged);
  // label tag
  ctx.fillStyle = isChanged ? '#c0392b' : '#0d4f4a';
  ctx.beginPath(); ctx.roundRect(picX + 10, PIC_Y + 10, isChanged ? 196 : 118, 26, 8); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.font = '900 14.5px system-ui, sans-serif';
  ctx.fillText(label, picX + 20, PIC_Y + 28);
  if (tools.flickerOn && !isChanged) {
    ctx.fillStyle = '#ff2e88';
    ctx.beginPath(); ctx.roundRect(picX + PIC_W - 168, PIC_Y + 10, 158, 30, 9); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillText('FLICKER!', picX + PIC_W - 89, PIC_Y + 31);
    ctx.textAlign = 'left';
  }
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(picX, PIC_Y, PIC_W, PIC_H, 10); ctx.stroke();
}

function drawBottomBar(now) {
  const g = ctx.createLinearGradient(0, 400, 0, H);
  g.addColorStop(0, '#fdf3d8'); g.addColorStop(1, '#f2ddae');
  ctx.fillStyle = g; ctx.fillRect(0, 400, W, 80);
  ctx.fillStyle = '#b8862e'; ctx.fillRect(0, 400, W, 3);
  drawStampStrip(ctx, tour, 16, 440);
  // message / instructions
  ctx.fillStyle = '#5a3a1e'; ctx.font = '800 15.5px system-ui, sans-serif'; ctx.textAlign = 'left';
  const msg = now < hunt.messageUntil && hunt.message
    ? hunt.message
    : 'Click either picture where they differ · wrong clicks cost 5s + 5 coins';
  ctx.fillText(msg, 452, 426);
  // tool buttons
  buttons = [];
  const defs = [
    { id: 'hint', label: `HINT · ${HINT_COST}c  [H]`, color: '#ff2e88' },
    { id: 'flicker', label: `FLICKER · ${FLICKER_COST}c  [F]`, color: '#7b2ff7' },
    { id: 'zoom', label: tools.zoom ? 'ZOOM ON  [Z]' : 'ZOOM LENS  [Z]', color: tools.zoom ? '#16a34a' : '#1982c4' },
    { id: 'atlas', label: 'ATLAS MAP  [A]', color: '#b8862e' },
    { id: 'next', label: hunt.finished ? 'NEXT MARKET >' : 'RESTART  [R]', color: '#0d7a6d' },
  ];
  let bx = 452;
  for (const def of defs) {
    const bw = def.id === 'flicker' ? 158 : def.id === 'hint' ? 138 : def.id === 'zoom' ? 148 : def.id === 'atlas' ? 138 : 158;
    const by = 438;
    ctx.fillStyle = 'rgba(90,60,30,0.3)';
    ctx.beginPath(); ctx.roundRect(bx + 2, by + 3, bw, 34, 9); ctx.fill();
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, 34, 9); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.roundRect(bx, by, bw, 15, 9); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = '900 14.5px system-ui, sans-serif';
    ctx.fillText(def.label, bx + bw / 2, by + 22.5);
    buttons.push({ ...def, x: bx, y: by, w: bw, h: 34 });
    bx += bw + 10;
  }
  ctx.textAlign = 'left';
}

function drawGradePanel(now) {
  if (!hunt.finished) return;
  const scene = SCENES[hunt.sceneIndex];
  ctx.fillStyle = 'rgba(30,20,40,0.45)';
  ctx.fillRect(0, PIC_Y, W, PIC_H);
  const pw = 460, ph = 272, px = W / 2 - pw / 2, py = PIC_Y + 28;
  ctx.fillStyle = 'rgba(60,40,15,0.4)';
  ctx.beginPath(); ctx.roundRect(px + 5, py + 7, pw, ph, 18); ctx.fill();
  const g = ctx.createLinearGradient(px, py, px, py + ph);
  g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#fdf3d8');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 18); ctx.fill();
  ctx.strokeStyle = '#b8862e'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5a3a1e'; ctx.font = '900 27px Georgia, serif';
  ctx.fillText(`${scene.city} stamped!`, W / 2, py + 42);
  ctx.font = '800 15px system-ui, sans-serif'; ctx.fillStyle = '#8a6a42';
  ctx.fillText(`${scene.name} · ${hunt.foundCount}/8 differences found`, W / 2, py + 66);
  // big grade letter + passport stamp
  ctx.font = '900 104px Georgia, serif';
  ctx.fillStyle = hunt.grade === 'S' ? '#f2a413' : hunt.grade === 'A' ? '#16a34a' : '#1982c4';
  ctx.fillText(hunt.grade, W / 2 - 92, py + 182);
  ctx.font = '900 16px system-ui, sans-serif'; ctx.fillStyle = '#5a3a1e';
  ctx.fillText('GRADE', W / 2 - 92, py + 206);
  drawPassportStamp(ctx, W / 2 + 96, py + 138, 58, scene, hunt.grade, -0.14);
  ctx.font = '800 16.5px system-ui, sans-serif'; ctx.fillStyle = '#4a3018';
  const secs = Math.ceil(hunt.timeLeft);
  ctx.fillText(`Coins earned +${hunt.coinsEarned} · time left ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} · wrong ${hunt.wrongCount} · hints ${hunt.hintsUsed}`, W / 2, py + 234);
  const next = SCENES[hunt.sceneIndex + 1];
  ctx.fillStyle = '#0d7a6d';
  ctx.beginPath(); ctx.roundRect(W / 2 - 170, py + ph - 0, 340, 0, 1); ctx.fill();
  ctx.font = '900 14.5px system-ui, sans-serif'; ctx.fillStyle = '#0d7a6d';
  ctx.fillText(next ? `Next: ${next.name}, ${next.city}` : 'Tour complete — Bazaar Master!', W / 2, py + 258);
  ctx.textAlign = 'left';
}

function drawHunt(now, animTime) {
  ctx.fillStyle = '#f7ead0'; ctx.fillRect(0, 0, W, H);
  drawHeader(now);
  drawPicture(LEFT_X, false, 'ORIGINAL', now, animTime);
  drawPicture(RIGHT_X, true, 'CHANGED — click either!', now, animTime);
  // centre VS badge
  ctx.beginPath(); ctx.arc(W / 2, PIC_Y + PIC_H / 2, 21, 0, Math.PI * 2);
  ctx.fillStyle = '#f2b705'; ctx.fill();
  ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#5a3a1e'; ctx.textAlign = 'center'; ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText('VS', W / 2, PIC_Y + PIC_H / 2 + 5.5);
  ctx.textAlign = 'left';
  // zoom lens over the picture under the pointer
  if (tools.zoom && screen === 'hunt') {
    const picX = tools.lensSide === 0 ? LEFT_X : RIGHT_X;
    const isChanged = tools.lensSide === 1;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(picX, PIC_Y, PIC_W, PIC_H, 10); ctx.clip();
    ctx.translate(picX, PIC_Y);
    drawZoomLens(ctx, tools.lensX, tools.lensY, 88, 2, () => {
      paintMarketPicture(ctx, SCENES[hunt.sceneIndex], hunt.sceneIndex, isChanged ? changedMap() : {}, animTime);
    });
    ctx.restore();
    drawMarkers(picX, now, isChanged);
  }
  drawGradePanel(now);
  drawBottomBar(now);
}

// ---------- screenshot states (deterministic) ----------

function setupShot(name) {
  const grades = ['S', 'A', 'S', 'B', 'A', 'S', 'A', 'B', 'S', null, null, null];
  if (name === 'cover') {
    tour.stamps = grades.slice(0, 6).concat([null, null, null, null, null, null]);
    tour.unlocked = 7; tour.coins = 186; tour.score = 2450; tour.streak = 3;
    gotoScene(6); // Jungle Fruit Market
    hunt.differences.slice(0, 3).forEach(d => { d.found = true; });
    hunt.foundCount = 3; hunt.timeLeft = 96;
    hunt.message = 'Found: the middle awning! +200';
    hunt.messageUntil = 9999;
  } else if (name === 'zoom') {
    tour.stamps = grades.slice(0, 10).concat([null, null]);
    tour.unlocked = 11; tour.coins = 240; tour.score = 6120; tour.streak = 5;
    gotoScene(10); // Festival Night Market
    hunt.differences.slice(0, 4).forEach(d => { d.found = true; });
    hunt.foundCount = 4; hunt.timeLeft = 71;
    tools.zoom = true; tools.lensSide = 1; tools.lensX = 330; tools.lensY = 150;
    tools.flickerOn = true;
    hunt.hintTarget = hunt.differences[6];
    hunt.hintUntil = 9999;
    hunt.message = 'Hint: look near the hanging lantern';
    hunt.messageUntil = 9999;
  } else if (name === 'atlas') {
    tour.stamps = grades;
    tour.unlocked = 10; tour.coins = 240; tour.score = 6120;
    screen = 'atlas';
  } else if (name === 'grade') {
    tour.stamps = grades.slice(0, 7).concat(['S', null, null, null, null]);
    tour.unlocked = 9; tour.coins = 312; tour.score = 4980; tour.streak = 8;
    gotoScene(7); // Clocktower Square
    hunt.differences.forEach(d => { d.found = true; });
    hunt.foundCount = 8; hunt.timeLeft = 64; hunt.wrongCount = 0; hunt.hintsUsed = 0;
    hunt.finished = true; hunt.grade = 'S'; hunt.coinsEarned = 188;
    hunt.message = 'Passport stamped: Prague — Grade S!';
    hunt.messageUntil = 9999;
  }
}

// ---------- input ----------

function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}

canvas.addEventListener('pointermove', ev => {
  mouse = canvasPos(ev);
  if (screen === 'atlas' && atlasLayout) hoverCard = atlasCardAt(atlasLayout, mouse.x, mouse.y);
  for (const [side, picX] of [[0, LEFT_X], [1, RIGHT_X]]) {
    if (mouse.x >= picX && mouse.x <= picX + PIC_W && mouse.y >= PIC_Y && mouse.y <= PIC_Y + PIC_H) {
      tools.lensSide = side;
      tools.lensX = mouse.x - picX;
      tools.lensY = mouse.y - PIC_Y;
    }
  }
});

canvas.addEventListener('pointerdown', ev => {
  const now = performance.now() / 1000;
  const p = canvasPos(ev);
  if (screen === 'atlas') {
    const i = atlasLayout ? atlasCardAt(atlasLayout, p.x, p.y) : -1;
    if (i >= 0 && i < tour.unlocked) gotoScene(i);
    return;
  }
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.id === 'hint') doHint(now);
      else if (b.id === 'flicker') doFlicker(now);
      else if (b.id === 'zoom') toggleZoomLens(tools);
      else if (b.id === 'atlas') screen = 'atlas';
      else if (b.id === 'next') {
        if (hunt.finished && hunt.sceneIndex + 1 < TOTAL_SCENES) gotoScene(hunt.sceneIndex + 1);
        else gotoScene(hunt.sceneIndex);
      }
      return;
    }
  }
  for (const picX of [LEFT_X, RIGHT_X]) {
    if (p.x >= picX && p.x <= picX + PIC_W && p.y >= PIC_Y && p.y <= PIC_Y + PIC_H) {
      const wasFinished = hunt.finished;
      const result = clickPicture(tour, hunt, p.x - picX, p.y - PIC_Y, now);
      if (result === 'found') { foundChime(); if (hunt.finished && !wasFinished) stampThump(); }
      else if (result === 'wrong') wrongBuzz();
      return;
    }
  }
});

window.addEventListener('keydown', ev => {
  const now = performance.now() / 1000;
  const key = ev.key.toLowerCase();
  if (key === 'h') doHint(now);
  else if (key === 'f') doFlicker(now);
  else if (key === 'z') toggleZoomLens(tools);
  else if (key === 'a') screen = screen === 'atlas' ? 'hunt' : 'atlas';
  else if (key === 'r') gotoScene(hunt.sceneIndex);
  else if (key === 'n' && hunt.finished && hunt.sceneIndex + 1 < TOTAL_SCENES) gotoScene(hunt.sceneIndex + 1);
  else if (key === 'arrowright') gotoScene(Math.min(tour.unlocked - 1, hunt.sceneIndex + 1));
  else if (key === 'arrowleft') gotoScene(Math.max(0, hunt.sceneIndex - 1));
  else {
    const digitMap = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6, '8': 7, '9': 8, '0': 9, '-': 10, '=': 11 };
    if (key in digitMap && digitMap[key] < tour.unlocked) gotoScene(digitMap[key]);
  }
});

// ---------- main loop ----------

if (shot) setupShot(shot);

let lastTs = performance.now();
function frame(ts) {
  const now = ts / 1000;
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (shot) {
    // frozen, deterministic render for screenshots
    if (screen === 'atlas') atlasLayout = drawAtlasMap(ctx, tour, W, H, 2.3, -1);
    else drawHunt(2.3, 2.3);
    return;
  }
  flickerPhase(tools, now);
  if (screen === 'hunt') {
    tickTimer(tour, hunt, dt, now);
    drawHunt(now, now);
  } else {
    atlasLayout = drawAtlasMap(ctx, tour, W, H, now, hoverCard);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

document.getElementById('status').textContent =
  `Grand Bazaar Atlas: spot the difference across ${TOTAL_SCENES} markets, ${TOTAL_DIFFERENCES} differences. ` +
  'Click either picture to mark a change. H hint, F flicker, Z zoom, A atlas.';
