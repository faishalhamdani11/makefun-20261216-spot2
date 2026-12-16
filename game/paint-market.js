// Painting one market picture: layered sky, landmark, rooftops, three
// stalls heaped with goods, hanging lanterns, cobbled ground and weather.
// The same painter draws both pictures; `changed` names the hunt targets
// that differ on the right-hand picture, and only those elements change.

import { paintShopper, paintKeeper, paintCat, paintBird, paintDog, shade } from './paint-people.js';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function rrect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

const SKINS = ['#f2c9a0', '#c68642', '#8d5524', '#ffdbac', '#a0663a'];
const HAIRS = ['#2b211c', '#5a3a22', '#14100e', '#8a5a2b', '#3a3a44'];
const TOPS = ['#e63946', '#2a9d8f', '#f4a261', '#4361ee', '#e75480', '#f2b705', '#6a4c93', '#1982c4'];
const BOTTOMS = ['#3a4a6a', '#6a3a4a', '#2d6a4f', '#7f4f24', '#4a4e69', '#9b2226'];

function paintSkyAndLandmark(ctx, scene, idx, rand) {
  const g = ctx.createLinearGradient(0, 0, 0, 210);
  g.addColorStop(0, scene.sky[0]); g.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 612, 328);
  // sun / moon with halo
  const night = scene.weather === 'fireworks' || scene.landmark === 'tower';
  const halo = ctx.createRadialGradient(528, 46, 4, 528, 46, 74);
  halo.addColorStop(0, night ? 'rgba(240,235,255,0.85)' : 'rgba(255,244,190,0.95)');
  halo.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = halo; ctx.fillRect(440, 0, 172, 140);
  circle(ctx, 528, 46, night ? 17 : 23, scene.sun);
  if (night) { circle(ctx, 520, 40, 4, 'rgba(180,175,210,0.7)'); circle(ctx, 536, 54, 3, 'rgba(180,175,210,0.7)'); }
  // clouds
  ctx.fillStyle = night ? 'rgba(90,85,140,0.75)' : 'rgba(255,255,255,0.88)';
  for (let i = 0; i < 5; i++) {
    const cx = 50 + rand() * 500, cy = 18 + rand() * 52, s = 0.7 + rand() * 0.9;
    ellipse(ctx, cx, cy, 34 * s, 11 * s, ctx.fillStyle);
    ellipse(ctx, cx - 20 * s, cy + 4 * s, 22 * s, 8 * s, ctx.fillStyle);
    ellipse(ctx, cx + 22 * s, cy + 4 * s, 24 * s, 9 * s, ctx.fillStyle);
  }
  // distant landmark silhouette, one per market
  const sil = shade(scene.roofs, -6);
  ctx.fillStyle = sil;
  const L = scene.landmark;
  if (L === 'minaret' || L === 'spire') {
    ctx.fillRect(44, 44, 17, 118);
    ctx.beginPath(); ctx.moveTo(38, 46); ctx.lineTo(52, 12); ctx.lineTo(67, 46); ctx.fill();
    ctx.fillRect(36, 78, 33, 7); circle(ctx, 52, 10, 4, '#f2b705');
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(49, 56, 7, 13); ctx.fillRect(49, 96, 7, 13);
  } else if (L === 'lighthouse') {
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f4f1e8' : '#d64550'; ctx.fillRect(40, 34 + i * 26, 30, 26); }
    ctx.fillStyle = '#2b3350'; ctx.fillRect(36, 20, 38, 15);
    circle(ctx, 55, 27, 6, '#ffe9a8');
    ctx.beginPath(); ctx.moveTo(34, 20); ctx.lineTo(55, 6); ctx.lineTo(76, 20); ctx.fill();
    ctx.fillStyle = 'rgba(255,233,168,0.35)';
    ctx.beginPath(); ctx.moveTo(61, 27); ctx.lineTo(190, 4); ctx.lineTo(190, 52); ctx.fill();
  } else if (L === 'peaks') {
    ctx.fillStyle = '#7a9a8c';
    ctx.beginPath(); ctx.moveTo(-10, 160); ctx.lineTo(90, 34); ctx.lineTo(190, 160); ctx.fill();
    ctx.beginPath(); ctx.moveTo(120, 160); ctx.lineTo(250, 18); ctx.lineTo(380, 160); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(66, 66); ctx.lineTo(90, 34); ctx.lineTo(114, 66); ctx.lineTo(98, 58); ctx.lineTo(90, 70); ctx.lineTo(80, 58); ctx.fill();
    ctx.beginPath(); ctx.moveTo(218, 56); ctx.lineTo(250, 18); ctx.lineTo(282, 56); ctx.lineTo(262, 47); ctx.lineTo(250, 61); ctx.lineTo(238, 47); ctx.fill();
  } else if (L === 'dunes') {
    ctx.fillStyle = '#e8b878';
    ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(150, 74, 330, 138); ctx.quadraticCurveTo(470, 96, 612, 142); ctx.lineTo(612, 170); ctx.lineTo(0, 170); ctx.fill();
    ctx.strokeStyle = '#c98d4e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(20, 140); ctx.quadraticCurveTo(170, 86, 320, 132); ctx.stroke();
    // palms
    for (const px of [66, 556]) {
      ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px, 158); ctx.quadraticCurveTo(px + 8, 112, px + 16, 88); ctx.stroke();
      ctx.strokeStyle = '#2d8a4f'; ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const a = -0.3 - i * 0.5;
        ctx.beginPath(); ctx.moveTo(px + 16, 88);
        ctx.quadraticCurveTo(px + 16 + Math.cos(a) * 30, 88 + Math.sin(a) * 22 - 8, px + 16 + Math.cos(a) * 46, 88 + Math.sin(a) * 30 + 12);
        ctx.stroke();
      }
    }
  } else if (L === 'tower') {
    ctx.fillStyle = '#39406a'; ctx.fillRect(38, 8, 44, 154);
    ctx.fillStyle = '#ff2e88'; ctx.fillRect(44, 22, 32, 9);
    ctx.fillStyle = '#00e5ff'; ctx.fillRect(44, 44, 32, 7);
    ctx.fillStyle = '#ffe9a8';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if (rand() > 0.35) ctx.fillRect(46 + c * 12, 64 + r * 16, 7, 9);
  } else if (L === 'canopy') {
    for (let i = 0; i < 9; i++) {
      const tx = 20 + i * 72 + rand() * 24, ty = 66 + rand() * 40;
      circle(ctx, tx, ty, 34 + rand() * 16, i % 2 ? '#2d7a3f' : '#3f9a4f');
      circle(ctx, tx - 18, ty + 14, 22, '#35914a');
    }
    ctx.fillStyle = '#5a4632';
    for (const tx of [70, 300, 530]) ctx.fillRect(tx, 96, 10, 70);
  } else if (L === 'clocktower') {
    ctx.fillStyle = '#c9a878'; ctx.fillRect(40, 40, 40, 124);
    ctx.fillStyle = scene.roofs;
    ctx.beginPath(); ctx.moveTo(34, 42); ctx.lineTo(60, 8); ctx.lineTo(86, 42); ctx.fill();
    circle(ctx, 60, 66, 15, '#fdf6e0');
    ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(60, 66, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, 66); ctx.lineTo(60, 55); ctx.moveTo(60, 66); ctx.lineTo(68, 70); ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(54, 98, 12, 20);
  } else if (L === 'canal') {
    ctx.fillStyle = '#7ec8e8'; ctx.fillRect(0, 146, 612, 26);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) { const wx = rand() * 590; ctx.beginPath(); ctx.moveTo(wx, 152 + rand() * 14); ctx.lineTo(wx + 22, 152 + rand() * 14); ctx.stroke(); }
    // little boat
    ctx.fillStyle = '#8c3b2e';
    ctx.beginPath(); ctx.moveTo(452, 158); ctx.lineTo(522, 158); ctx.lineTo(508, 170); ctx.lineTo(466, 170); ctx.fill();
    ctx.fillRect(482, 140, 4, 18);
    ctx.fillStyle = '#fdf6e0';
    ctx.beginPath(); ctx.moveTo(486, 140); ctx.lineTo(486, 156); ctx.lineTo(504, 156); ctx.fill();
  } else if (L === 'pagoda') {
    ctx.fillStyle = '#3a2a5e';
    for (let i = 0; i < 4; i++) {
      const w = 76 - i * 15, y = 138 - i * 30;
      ctx.fillRect(60 - w / 2 + 8, y - 18, w - 16, 20);
      ctx.beginPath(); ctx.moveTo(60 - w / 2 - 6, y - 16); ctx.quadraticCurveTo(60, y - 34, 60 + w / 2 + 6, y - 16);
      ctx.quadraticCurveTo(60, y - 24, 60 - w / 2 - 6, y - 16); ctx.fill();
    }
    ctx.fillStyle = '#ffb400'; ctx.fillRect(58, 2, 4, 18); circle(ctx, 60, 2, 4, '#ffb400');
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 4; i++) ctx.fillRect(54, 128 - i * 30, 12, 12);
  } else if (L === 'domes') {
    ctx.fillStyle = '#d9c2a0'; ctx.fillRect(14, 104, 110, 60);
    ctx.fillStyle = '#6a8a9c';
    ctx.beginPath(); ctx.arc(69, 104, 40, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(30, 116, 20, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(108, 116, 20, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f2b705'; ctx.fillRect(67, 52, 4, 14); circle(ctx, 69, 50, 4, '#f2b705');
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 4; i++) ctx.fillRect(28 + i * 24, 126, 11, 18);
  }
}

function paintBuildings(ctx, scene, idx, rand) {
  let x = -6;
  let bi = 0;
  while (x < 612) {
    const w = 74 + rand() * 46;
    const top = 84 + rand() * 34;
    const wall = scene.walls[(idx + bi) % scene.walls.length];
    ctx.fillStyle = wall; ctx.fillRect(x, top, w, 196 - top);
    ctx.fillStyle = shade(wall, -26); ctx.fillRect(x + w - 7, top, 7, 196 - top);
    // roof with tiles / snow
    ctx.fillStyle = scene.roofs;
    ctx.beginPath(); ctx.moveTo(x - 5, top + 2); ctx.lineTo(x + w / 2, top - 22); ctx.lineTo(x + w + 5, top + 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(scene.roofs, -30); ctx.lineWidth = 1.6;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x - 5 + (w / 2 + 5) * i / 4, top + 2 - 22 * i / 4);
      ctx.lineTo(x + w + 5 - (w / 2 + 5) * i / 4, top + 2 - 22 * i / 4); ctx.stroke();
    }
    if (scene.weather === 'snow') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(x - 5, top + 2); ctx.lineTo(x + w / 2, top - 22); ctx.lineTo(x + w + 5, top + 2);
      ctx.lineTo(x + w - 8, top + 2); ctx.lineTo(x + w / 2, top - 15); ctx.lineTo(x + 8, top + 2); ctx.fill();
    }
    // chimney with smoke curl
    if (rand() > 0.45) {
      ctx.fillStyle = shade(scene.roofs, -18); ctx.fillRect(x + w - 20, top - 26, 10, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      circle(ctx, x + w - 13, top - 34, 5, 'rgba(255,255,255,0.65)');
      circle(ctx, x + w - 8, top - 43, 7, 'rgba(255,255,255,0.5)');
    }
    // windows: frames, warm glass, shutters, flower boxes
    const cols = Math.max(2, Math.floor(w / 30));
    for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++) {
      const wx = x + 10 + c * ((w - 18) / cols), wy = top + 14 + r * 36;
      if (wy > 168) continue;
      ctx.fillStyle = '#fdfaf2'; ctx.fillRect(wx - 2, wy - 2, 17, 23);
      ctx.fillStyle = rand() > 0.4 ? '#ffe9a8' : '#9fc6d8';
      ctx.fillRect(wx, wy, 13, 19);
      ctx.strokeStyle = 'rgba(90,70,50,0.7)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(wx + 6.5, wy); ctx.lineTo(wx + 6.5, wy + 19);
      ctx.moveTo(wx, wy + 9.5); ctx.lineTo(wx + 13, wy + 9.5); ctx.stroke();
      ctx.fillStyle = scene.awnings[(bi + c) % 3];
      ctx.fillRect(wx - 6, wy, 4, 19); ctx.fillRect(wx + 15, wy, 4, 19);
      if (rand() > 0.55) {
        ctx.fillStyle = '#7a4a2b'; ctx.fillRect(wx - 2, wy + 21, 17, 5);
        for (let f = 0; f < 4; f++) circle(ctx, wx + 1 + f * 4.4, wy + 20, 2.6, ['#e75480', '#f2b705', '#e63946'][f % 3]);
      }
    }
    x += w + 3; bi++;
  }
}

function paintGoods(ctx, kind, cx, counterY, rand, accent) {
  // three heaps / rows of goods on a stall counter
  for (let heap = -1; heap <= 1; heap++) {
    const hx = cx + heap * 46;
    if (kind === 'spices') {
      const cols = ['#d64524', '#f2a413', '#7a9a2e'];
      ellipse(ctx, hx, counterY, 22, 6, '#8a5a34');
      ctx.fillStyle = cols[heap + 1];
      ctx.beginPath(); ctx.moveTo(hx - 18, counterY - 1); ctx.lineTo(hx, counterY - 26); ctx.lineTo(hx + 18, counterY - 1); ctx.fill();
      ctx.fillStyle = shade(cols[heap + 1], 34);
      ctx.beginPath(); ctx.moveTo(hx - 7, counterY - 11); ctx.lineTo(hx, counterY - 26); ctx.lineTo(hx + 4, counterY - 11); ctx.fill();
    } else if (kind === 'fruit' || kind === 'toys' || kind === 'wool') {
      const cols = kind === 'fruit' ? ['#e63946', '#f4a261', '#ffd60a']
        : kind === 'toys' ? ['#4361ee', '#e75480', '#2a9d8f'] : ['#e75480', '#7fb069', '#f2b705'];
      ctx.fillStyle = '#9a6a3a'; ctx.fillRect(hx - 21, counterY - 12, 42, 13);
      ctx.fillStyle = shade('#9a6a3a', -30);
      for (let i = 0; i < 4; i++) ctx.fillRect(hx - 21 + i * 11, counterY - 12, 2, 13);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++)
        circle(ctx, hx - 13 + i * 9 + r * 4.5, counterY - 15 - r * 7.5, 5.4, cols[(i + r + heap + 3) % 3]);
    } else if (kind === 'fish') {
      ctx.fillStyle = '#cfe8f2'; ctx.fillRect(hx - 22, counterY - 9, 44, 10);
      for (let i = 0; i < 3; i++) {
        const fx = hx - 12 + i * 12, fy = counterY - 13 - (i % 2) * 4;
        ellipse(ctx, fx, fy, 11, 4.4, i % 2 ? '#8fb8c9' : '#b8d4e2');
        ctx.fillStyle = '#6a96a8';
        ctx.beginPath(); ctx.moveTo(fx - 10, fy); ctx.lineTo(fx - 17, fy - 5); ctx.lineTo(fx - 17, fy + 5); ctx.fill();
        circle(ctx, fx + 6, fy - 1, 1.5, '#20303a');
      }
    } else if (kind === 'bread') {
      for (let i = 0; i < 3; i++) {
        const bx = hx - 14 + i * 14, by = counterY - 8 - (i === 1 ? 7 : 0);
        ellipse(ctx, bx, by, 11, 6.5, '#d99a4e');
        ellipse(ctx, bx - 2, by - 2, 7, 3.6, '#f0bd76');
        ctx.strokeStyle = '#a86a2b'; ctx.lineWidth = 1.6;
        for (let s = -1; s <= 1; s++) { ctx.beginPath(); ctx.moveTo(bx + s * 5 - 2, by - 4); ctx.lineTo(bx + s * 5 + 2, by - 1); ctx.stroke(); }
      }
    } else if (kind === 'flowers') {
      ctx.fillStyle = '#5a7a8c';
      ctx.beginPath(); ctx.moveTo(hx - 13, counterY); ctx.lineTo(hx - 9, counterY - 22); ctx.lineTo(hx + 9, counterY - 22); ctx.lineTo(hx + 13, counterY); ctx.fill();
      const cols = ['#e75480', '#ffd60a', '#e63946', '#b388eb', '#ff9e5e'];
      for (let i = 0; i < 7; i++) {
        const fx = hx - 11 + (i % 4) * 7.5, fy = counterY - 28 - Math.floor(i / 4) * 9;
        ctx.strokeStyle = '#2d7a3f'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(hx, counterY - 20); ctx.lineTo(fx, fy + 4); ctx.stroke();
        for (let p = 0; p < 5; p++) {
          const a = p / 5 * Math.PI * 2;
          circle(ctx, fx + Math.cos(a) * 3.6, fy + Math.sin(a) * 3.6, 3.2, cols[(i + heap + 3) % 5]);
        }
        circle(ctx, fx, fy, 2.4, '#fff3b0');
      }
    } else if (kind === 'cloth') {
      const cols = ['#9b2226', '#005f73', '#ee9b00', '#6a4c93'];
      for (let i = 0; i < 3; i++) {
        const rx = hx - 16 + i * 15;
        rrect(ctx, rx, counterY - 34, 12, 34, 5, cols[(i + heap + 3) % 4]);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillRect(rx + 2, counterY - 34, 3, 34);
        ellipse(ctx, rx + 6, counterY - 34, 6, 3, shade(cols[(i + heap + 3) % 4], 40));
      }
    } else if (kind === 'tea') {
      const cols = ['#2d6a4f', '#b5651d', '#8c3b2e'];
      for (let i = 0; i < 3; i++) {
        const tx = hx - 17 + i * 15;
        rrect(ctx, tx, counterY - 26 - (i === 1 ? 6 : 0), 13, 26 + (i === 1 ? 6 : 0), 2, cols[(i + heap + 3) % 3]);
        ctx.fillStyle = '#f2b705'; ctx.fillRect(tx, counterY - 26 - (i === 1 ? 6 : 0), 13, 4);
        circle(ctx, tx + 6.5, counterY - 13, 3.6, '#fdf6e0');
      }
    } else { // lanterns
      const cols = ['#ff5964', '#ffb400', '#00c2a8'];
      for (let i = 0; i < 3; i++) {
        const lx = hx - 15 + i * 15, ly = counterY - 16;
        ellipse(ctx, lx, ly, 8.5, 11, cols[(i + heap + 3) % 3]);
        ctx.strokeStyle = shade(cols[(i + heap + 3) % 3], -44); ctx.lineWidth = 1.4;
        for (const dx of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(lx + dx, ly - 10); ctx.lineTo(lx + dx, ly + 10); ctx.stroke(); }
        ctx.fillStyle = '#8a5a1b'; ctx.fillRect(lx - 4, ly - 14, 8, 4); ctx.fillRect(lx - 4, ly + 10, 8, 4);
        circle(ctx, lx, ly, 3.4, 'rgba(255,240,180,0.9)');
      }
    }
  }
}

function paintStall(ctx, scene, cx, awningColor, goodsKind, rand, opts) {
  const counterY = 232;
  // posts
  ctx.fillStyle = '#6a4630';
  ctx.fillRect(cx - 82, 128, 7, 128); ctx.fillRect(cx + 75, 128, 7, 128);
  ctx.fillStyle = '#54382a';
  ctx.fillRect(cx - 82, 128, 2.5, 128); ctx.fillRect(cx + 75, 128, 2.5, 128);
  // keeper behind the counter
  if (opts.keeper) paintKeeper(ctx, cx + opts.keeperDx, counterY - 6, 0.92, opts.keeper, opts.time * 2.2 + cx);
  // counter: planks, cloth front, shadow
  ellipse(ctx, cx, 262, 88, 8, 'rgba(40,20,10,0.25)');
  ctx.fillStyle = '#9a6a3a'; ctx.fillRect(cx - 84, counterY, 168, 10);
  ctx.fillStyle = shade(awningColor, -8); ctx.fillRect(cx - 80, counterY + 10, 160, 22);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 8; i++) ctx.fillRect(cx - 80 + i * 20, counterY + 10, 9, 22);
  ctx.strokeStyle = 'rgba(60,35,15,0.55)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(cx - 80, counterY + 10, 160, 22);
  paintGoods(ctx, goodsKind, cx, counterY, rand, awningColor);
  // hanging scale + sacks at the side
  ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx + 62, 150); ctx.lineTo(cx + 62, 178); ctx.stroke();
  ellipse(ctx, cx + 62, 182, 13, 4, '#c9a227');
  circle(ctx, cx + 58, 176, 4.6, '#e63946'); circle(ctx, cx + 66, 176, 4.6, '#f4a261');
  // awning: striped, scalloped, shaded — the middle one is a hunt target
  if (!opts.noAwning) {
    const aw = 92 * (opts.awningScale || 1), ah = 34 * (opts.awningScale || 1);
    const topY = 128 - ah + 8;
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? '#fdf6e8' : awningColor;
      const sx = cx - aw + (2 * aw / 8) * i;
      ctx.beginPath();
      ctx.moveTo(sx, topY + 12); ctx.lineTo(sx + 2 * aw / 8, topY + 12);
      ctx.lineTo(sx + 2 * aw / 8 + 6, topY + ah); ctx.lineTo(sx - 6, topY + ah);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = shade(awningColor, -34);
    ctx.fillRect(cx - aw - 4, topY + 6, 2 * aw + 8, 7);
    // scalloped valance
    for (let i = 0; i < 9; i++) {
      const sx = cx - aw + (2 * aw / 9) * i + aw / 9;
      ctx.fillStyle = i % 2 ? shade(awningColor, -16) : '#fdf6e8';
      ctx.beginPath(); ctx.arc(sx, topY + ah, aw / 9, 0, Math.PI); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(cx - aw, topY + 12, 2 * aw, 5);
  }
}

function paintLanternString(ctx, scene, time, changedKind) {
  // two sagging strings of lanterns and bunting across the market
  const cols = ['#ff5964', '#ffb400', '#00c2a8', '#4361ee', '#e75480'];
  for (const [y0, sag] of [[40, 34], [58, 26]]) {
    ctx.strokeStyle = 'rgba(50,35,25,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(306, y0 + sag * 2, 618, y0 - 6); ctx.stroke();
  }
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const x = 14 + t * 584;
    const y = 40 + Math.sin(t * Math.PI) * 34 + Math.sin(time * 1.6 + i) * 1.6;
    const isTarget = i === 3; // x ~189..212 zone, the hunt lantern
    if (isTarget && changedKind === 'missing') continue;
    const scale = isTarget && changedKind === 'size' ? 1.65 : 1;
    const color = isTarget && changedKind === 'colour' ? '#7b2ff7' : cols[i % cols.length];
    ctx.strokeStyle = 'rgba(50,35,25,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, y - 14 * scale); ctx.lineTo(x, y - 6 * scale); ctx.stroke();
    ellipse(ctx, x, y + 4 * scale, 9 * scale, 11 * scale, color);
    ellipse(ctx, x - 3 * scale, y, 3.4 * scale, 6 * scale, 'rgba(255,255,255,0.45)');
    ctx.strokeStyle = shade(color, -46); ctx.lineWidth = 1.3;
    for (const dx of [-5, 0, 5]) {
      ctx.beginPath(); ctx.moveTo(x + dx * scale, y - 6 * scale); ctx.lineTo(x + dx * scale, y + 13 * scale); ctx.stroke();
    }
    ctx.fillStyle = '#8a5a1b';
    ctx.fillRect(x - 4 * scale, y - 9 * scale, 8 * scale, 4 * scale);
    ctx.fillRect(x - 4 * scale, y + 13 * scale, 8 * scale, 3.4 * scale);
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + 16 * scale); ctx.lineTo(x, y + 23 * scale); ctx.stroke();
    if (isTarget && changedKind === 'added') {
      ellipse(ctx, x + 30, y + 8, 9, 11, '#00c2a8');
      ellipse(ctx, x + 27, y + 4, 3.4, 6, 'rgba(255,255,255,0.45)');
      ctx.fillStyle = '#8a5a1b'; ctx.fillRect(x + 26, y - 5, 8, 4);
    }
  }
  // bunting triangles on the lower string
  for (let i = 0; i < 14; i++) {
    const t = (i + 0.5) / 14;
    const x = 10 + t * 592, y = 56 + Math.sin(t * Math.PI) * 26;
    ctx.fillStyle = cols[(i + 2) % cols.length];
    ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 10, y); ctx.lineTo(x, y + 17); ctx.fill();
  }
}

function paintGround(ctx, scene, rand) {
  const g = ctx.createLinearGradient(0, 196, 0, 328);
  g.addColorStop(0, shade(scene.ground, 16)); g.addColorStop(1, shade(scene.ground, -34));
  ctx.fillStyle = g; ctx.fillRect(0, 196, 612, 132);
  // cobble rows
  ctx.strokeStyle = 'rgba(60,40,25,0.28)'; ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = 224 + row * 24;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(612, y); ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const x = (i * 52 + (row % 2) * 26 + rand() * 6) % 612;
      ctx.beginPath(); ctx.arc(x, y + 12, 17, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
  }
  // woven rug in the middle of the lane
  ctx.save();
  ctx.translate(306, 302); ctx.scale(1, 0.32);
  ctx.fillStyle = '#9b2226'; ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ee9b00'; ctx.beginPath(); ctx.arc(0, 0, 94, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#005f73'; ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf6e8';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    ctx.save(); ctx.translate(Math.cos(a) * 81, Math.sin(a) * 81); ctx.rotate(a);
    ctx.fillRect(-7, -4, 14, 8); ctx.restore();
  }
  ctx.restore();
  if (scene.weather === 'rain') {
    for (const [px, py, pw] of [[120, 306, 74], [430, 316, 92], [300, 278, 54]]) {
      ellipse(ctx, px, py, pw / 2, 8, 'rgba(140,190,230,0.55)');
      ellipse(ctx, px - 8, py - 2, pw / 4, 3.4, 'rgba(255,255,255,0.5)');
    }
  }
}

function paintWeather(ctx, scene, rand, time) {
  if (scene.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,220,250,0.75)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const x = rand() * 620, y = (rand() * 330 + time * 260) % 330;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 13); ctx.stroke();
    }
  } else if (scene.weather === 'snow') {
    for (let i = 0; i < 80; i++) {
      const x = (rand() * 620 + Math.sin(time + i) * 6) % 620;
      const y = (rand() * 330 + time * 34) % 330;
      circle(ctx, x, y, 1.8 + rand() * 2.2, 'rgba(255,255,255,0.92)');
    }
  } else if (scene.weather === 'mist') {
    ctx.fillStyle = 'rgba(240,250,244,0.4)';
    for (let i = 0; i < 4; i++) ellipse(ctx, 90 + i * 150, 128 + i * 26, 130, 15, 'rgba(240,250,244,0.38)');
  } else if (scene.weather === 'gulls') {
    ctx.strokeStyle = 'rgba(50,70,90,0.85)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const gx = 90 + i * 105 + Math.sin(time * 0.7 + i * 2) * 12, gy = 34 + (i % 3) * 20;
      const flap = Math.sin(time * 5 + i) * 5;
      ctx.beginPath(); ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
      ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap); ctx.stroke();
    }
  } else if (scene.weather === 'leaves') {
    for (let i = 0; i < 26; i++) {
      const x = (rand() * 620 + time * 22) % 620, y = (rand() * 300 + time * 30) % 310;
      ctx.save(); ctx.translate(x, y); ctx.rotate(time * 2 + i);
      ellipse(ctx, 0, 0, 6, 3, i % 2 ? '#57a773' : '#f4a261'); ctx.restore();
    }
  } else if (scene.weather === 'fireworks') {
    for (let i = 0; i < 46; i++) circle(ctx, rand() * 612, rand() * 130, 1.4, 'rgba(255,255,255,0.85)');
    for (const [fx, fy, col] of [[120, 44, '#ffb400'], [470, 34, '#ff5964'], [330, 58, '#00c2a8']]) {
      ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 + 0.3;
        ctx.beginPath(); ctx.moveTo(fx + Math.cos(a) * 7, fy + Math.sin(a) * 7);
        ctx.lineTo(fx + Math.cos(a) * 24, fy + Math.sin(a) * 24); ctx.stroke();
      }
      circle(ctx, fx, fy, 3.4, '#fff3b0');
    }
  }
}

function paintCratesAndProps(ctx, scene, changed, time) {
  // stacked crates front-left, the cat's throne
  for (const [cx, cy, w] of [[62, 282, 76], [70, 252, 62], [128, 292, 52]]) {
    ctx.fillStyle = '#a8743c'; ctx.fillRect(cx - w / 2, cy - 26, w, 28);
    ctx.fillStyle = shade('#a8743c', -30);
    ctx.fillRect(cx - w / 2, cy - 26, w, 5); ctx.fillRect(cx - w / 2, cy - 4, w, 5);
    for (let i = 1; i < 4; i++) ctx.fillRect(cx - w / 2 + (w / 4) * i - 1.5, cy - 26, 3, 28);
    ctx.strokeStyle = 'rgba(70,45,20,0.6)'; ctx.lineWidth = 2;
    ctx.strokeRect(cx - w / 2, cy - 26, w, 28);
  }
  // fruit spilling from the low crate
  for (let i = 0; i < 6; i++) circle(ctx, 112 + i * 8, 268 - (i % 2) * 5, 5.4, ['#e63946', '#f4a261', '#ffd60a'][i % 3]);
  const catKind = changed.catOnCrates;
  if (catKind !== 'missing') {
    const fur = catKind === 'colour' ? '#7b5ea7' : '#e8873a';
    const dx = catKind === 'moved' ? 52 : 0;
    const s = catKind === 'size' ? 1.55 : 1.08;
    paintCat(ctx, 88 + dx, 252 - (s - 1.08) * 18, s, fur, time * 2.4);
  }
  // sacks of grain
  for (const [sx, col] of [[196, '#c9a86a'], [222, '#b8935a']]) {
    ellipse(ctx, sx, 292, 19, 22, col);
    ellipse(ctx, sx, 272, 10, 7, shade(col, -26));
    ctx.strokeStyle = shade(col, -44); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(sx - 9, 278); ctx.lineTo(sx + 9, 278); ctx.stroke();
    circle(ctx, sx, 292, 6, 'rgba(255,246,220,0.55)');
  }
  // the barrel by the right stall — a hunt target
  const barrelKind = changed.barrelByStall;
  const drawBarrel = (bx, color) => {
    ellipse(ctx, bx, 292, 24, 5, 'rgba(40,20,10,0.25)');
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(bx - 17, 238); ctx.quadraticCurveTo(bx - 23, 264, bx - 17, 290);
    ctx.lineTo(bx + 17, 290); ctx.quadraticCurveTo(bx + 23, 264, bx + 17, 238);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, bx, 238, 17, 5.5, shade(color, 34));
    ctx.fillStyle = '#4a3a2a';
    ctx.fillRect(bx - 20, 250, 40, 5); ctx.fillRect(bx - 20, 274, 40, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(bx - 12, 240, 5, 48);
  };
  if (barrelKind !== 'missing') {
    const bx = barrelKind === 'moved' ? 458 : 512;
    drawBarrel(bx, barrelKind === 'colour' ? '#2e6fd8' : '#9a6a3a');
    if (barrelKind === 'added') drawBarrel(512 + 44, '#9a6a3a');
  }
  // potted plant front-right — a hunt target
  const plantKind = changed.pottedPlant;
  const drawPlant = (px, s, flower) => {
    ellipse(ctx, px, 316, 20 * s, 4.5 * s, 'rgba(40,20,10,0.25)');
    ctx.fillStyle = plantKind === 'colour' ? '#2e6fd8' : '#c05a34';
    ctx.beginPath(); ctx.moveTo(px - 15 * s, 292 * 1); ctx.lineTo(px + 15 * s, 292);
    ctx.lineTo(px + 11 * s, 316); ctx.lineTo(px - 11 * s, 316); ctx.closePath();
    ctx.save(); ctx.translate(px, 316); ctx.scale(s, s); ctx.translate(-px, -316); ctx.fill(); ctx.restore();
    ctx.fillStyle = shade(plantKind === 'colour' ? '#2e6fd8' : '#c05a34', -30);
    ctx.fillRect(px - 16 * s, 288 + (1 - s) * 24, 32 * s, 7 * s);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      const lx = px + Math.cos(a) * 26 * s, ly = 288 + (1 - s) * 24 + Math.sin(a) * 30 * s;
      ctx.strokeStyle = '#2d7a3f'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px, 290 + (1 - s) * 24); ctx.quadraticCurveTo(px + Math.cos(a) * 14 * s, 276 + (1 - s) * 24, lx, ly); ctx.stroke();
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(a + Math.PI / 2);
      ellipse(ctx, 0, 0, 6 * s, 10 * s, i % 2 ? '#35914a' : '#2d7a3f'); ctx.restore();
      if (i % 2 === 0) circle(ctx, lx, ly - 4 * s, 4.6 * s, flower);
    }
  };
  if (plantKind !== 'missing') {
    drawPlant(556, plantKind === 'size' ? 1.5 : 1, plantKind === 'colour' ? '#ffd60a' : '#e75480');
    if (plantKind === 'added') drawPlant(556 - 52, 0.82, '#e75480');
  }
}

function paintPriceSign(ctx, scene, changedKind) {
  if (changedKind === 'missing') return;
  const x = 168, y = 168;
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 16, y - 34); ctx.lineTo(x - 16, y - 20);
  ctx.moveTo(x + 16, y - 34); ctx.lineTo(x + 16, y - 20); ctx.stroke();
  const board = changedKind === 'colour' ? '#7b2ff7' : '#fdf3d8';
  rrect(ctx, x - 30, y - 21, 60, 44, 6, board);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x - 30, y - 21, 60, 44, 6); ctx.stroke();
  const ink = changedKind === 'colour' ? '#ffffff' : '#7a3a1e';
  ctx.fillStyle = ink; ctx.textAlign = 'center';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText(scene.sign, x, y - 4);
  const price = changedKind === 'number' ? scene.price + 2 : scene.price;
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('$' + price, x, y + 19);
}

function paintCrowd(ctx, scene, idx, changed, time) {
  const pick = (arr, n) => arr[(idx * 3 + n) % arr.length];
  // background shoppers between stalls
  paintShopper(ctx, 212, 290, 0.94, {
    skin: pick(SKINS, 0), hair: pick(HAIRS, 0), top: pick(TOPS, 1), bottom: pick(BOTTOMS, 0),
    hat: 'scarf', hatColor: pick(TOPS, 4), bag: '#f2b705', dress: true, longHair: true, phase: time * 3.1,
  });
  // the hat shopper — a hunt target at (386, 196)
  const hatKind = changed.shopperHat;
  paintShopper(ctx, 386, 272, 1.0, {
    skin: pick(SKINS, 2), hair: pick(HAIRS, 1), top: pick(TOPS, 3), bottom: pick(BOTTOMS, 2),
    hat: hatKind === 'missing' ? 'none' : 'sun',
    hatColor: hatKind === 'colour' ? '#2ee66b' : '#f7d154',
    hatScale: hatKind === 'size' ? 1.7 : 1,
    hatDx: hatKind === 'moved' ? 15 : 0,
    bag: '#e63946', dress: false, longHair: false, phase: time * 2.7 + 2,
  });
  paintShopper(ctx, 466, 296, 1.02, {
    skin: pick(SKINS, 3), hair: pick(HAIRS, 3), top: pick(TOPS, 5), bottom: pick(BOTTOMS, 4),
    hat: 'cap', hatColor: pick(TOPS, 0), bag: '#2a9d8f', dress: false, longHair: false, phase: time * 3.4 + 4,
  });
  // foreground shopper, bigger, bottom-left of the lane
  paintShopper(ctx, 140, 320, 1.12, {
    skin: pick(SKINS, 4), hair: pick(HAIRS, 4), top: pick(TOPS, 6), bottom: pick(BOTTOMS, 1),
    hat: 'none', hatColor: '#f2b705', bag: '#4361ee', dress: true, longHair: true, phase: time * 2.9 + 1,
  });
  paintDog(ctx, 272, 306, 0.92, '#c98d5a', time * 6);
}

// Paint one whole market picture into the current transform (612 x 328).
// `changed` maps hunt-target id -> difference kind for the right picture,
// and is empty for the left (original) picture.
export function paintMarketPicture(ctx, scene, sceneIndex, changed, time) {
  const rand = rng(1234 + sceneIndex * 977);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 612, 328); ctx.clip();
  paintSkyAndLandmark(ctx, scene, sceneIndex, rand);
  paintBuildings(ctx, scene, sceneIndex, rand);
  // the roof bird — a hunt target; 'added' means it only exists changed
  const birdKind = changed.roofBird;
  const birdBase = (sceneIndex + 3) % 4 === 0; // scenes where the bird is the 'added' kind
  if (birdKind === 'added' || (!birdBase && birdKind !== 'missing')) {
    const bx = birdKind === 'moved' ? 398 : 452;
    paintBird(ctx, bx, 62, 1.05, birdKind === 'colour' ? '#e75480' : '#7a8aa0');
  }
  paintGround(ctx, scene, rand);
  const stallXs = [110, 306, 502];
  for (let i = 0; i < 3; i++) {
    const isMiddle = i === 1;
    const awnKind = isMiddle ? changed.awningStripe : null;
    paintStall(ctx, scene, stallXs[i],
      awnKind === 'colour' ? '#00b8a9' : scene.awnings[i],
      scene.goods, rand, {
        time,
        noAwning: awnKind === 'missing',
        awningScale: awnKind === 'size' ? 1.28 : 1,
        keeper: {
          skin: SKINS[(sceneIndex + i) % SKINS.length],
          hair: HAIRS[(sceneIndex + i * 2) % HAIRS.length],
          top: TOPS[(sceneIndex * 2 + i * 3) % TOPS.length],
        },
        keeperDx: i === 1 ? -34 : 30,
      });
  }
  paintPriceSign(ctx, scene, changed.priceSign);
  paintCrowd(ctx, scene, sceneIndex, changed, time);
  paintCratesAndProps(ctx, scene, changed, time);
  paintLanternString(ctx, scene, time, changed.lanternString);
  paintWeather(ctx, scene, rng(555 + sceneIndex * 31), time);
  // warm vignette for a painted feel
  const v = ctx.createRadialGradient(306, 164, 210, 306, 164, 430);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(60,30,10,0.20)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 612, 328);
  ctx.restore();
}
