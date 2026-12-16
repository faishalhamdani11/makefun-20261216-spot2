// Passport progress: the stamp strip under the pictures and the atlas map
// of all twelve markets with their stamps and grades.

import { SCENES } from './scenes-atlas.js';

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

// One round passport stamp: ring, city initial, grade.
export function drawPassportStamp(ctx, x, y, r, scene, grade, angle) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle || 0);
  ctx.globalAlpha = grade ? 0.95 : 0.28;
  ctx.strokeStyle = scene.stamp; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, 0, r - 4.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = scene.stamp; ctx.textAlign = 'center';
  ctx.font = `900 ${Math.round(r * 0.92)}px system-ui, sans-serif`;
  ctx.fillText(grade || '·', 0, r * 0.34);
  ctx.font = `800 ${Math.max(7, Math.round(r * 0.34))}px system-ui, sans-serif`;
  ctx.fillText(scene.city.slice(0, 4).toUpperCase(), 0, r * 0.78);
  ctx.restore();
  ctx.globalAlpha = 1;
}

// The strip of twelve stamps along the bottom bar.
export function drawStampStrip(ctx, tour, x, y) {
  ctx.fillStyle = '#5a4632'; ctx.textAlign = 'left';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillText('PASSPORT', x, y - 16);
  for (let i = 0; i < SCENES.length; i++) {
    drawPassportStamp(ctx, x + 16 + i * 34, y + 8, 15, SCENES[i], tour.stamps[i], (i % 5 - 2) * 0.09);
  }
}

// The full atlas screen: a parchment world-tour map, twelve market cards
// on a dotted route, stamps and grades for finished stops.
export function drawAtlasMap(ctx, tour, W, H, time, hoverIndex) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#fdf3d8'); g.addColorStop(1, '#f2ddae');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // parchment speckles + compass rose
  ctx.fillStyle = 'rgba(160,120,60,0.16)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    ctx.fillRect(x, y, 3, 2);
  }
  ctx.save(); ctx.translate(W - 74, 66); ctx.rotate(time * 0.15);
  ctx.fillStyle = '#b8862e';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.fill();
  }
  circle(ctx, 0, 0, 7, '#8a5a1b');
  ctx.restore();
  ctx.fillStyle = '#5a3a1e'; ctx.textAlign = 'left';
  ctx.font = '900 34px Georgia, serif';
  ctx.fillText('Grand Bazaar Atlas', 28, 48);
  ctx.font = '700 16px system-ui, sans-serif'; ctx.fillStyle = '#7a5a34';
  const done = tour.stamps.filter(Boolean).length;
  ctx.fillText(`12 markets · 96 differences · ${done}/12 passport stamps · click a market to hunt`, 28, 74);

  // dotted tour route through the card centres
  const cols = 6, cardW = 196, cardH = 132, gapX = 12, gapY = 16;
  const x0 = (W - cols * cardW - (cols - 1) * gapX) / 2, y0 = 96;
  const centre = i => [x0 + (i % cols) * (cardW + gapX) + cardW / 2,
                       y0 + Math.floor(i / cols) * (cardH + gapY) + cardH / 2];
  ctx.strokeStyle = 'rgba(154,90,40,0.65)'; ctx.lineWidth = 3; ctx.setLineDash([2, 9]); ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < SCENES.length; i++) {
    const [cx, cy] = centre(i);
    if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
  }
  ctx.stroke(); ctx.setLineDash([]);

  for (let i = 0; i < SCENES.length; i++) {
    const scene = SCENES[i];
    const x = x0 + (i % cols) * (cardW + gapX), y = y0 + Math.floor(i / cols) * (cardH + gapY);
    const locked = i >= tour.unlocked;
    const hover = i === hoverIndex && !locked;
    ctx.fillStyle = 'rgba(90,60,30,0.25)';
    ctx.beginPath(); ctx.roundRect(x + 3, y + 5, cardW, cardH, 12); ctx.fill();
    const cg = ctx.createLinearGradient(x, y, x, y + cardH);
    cg.addColorStop(0, scene.sky[0]); cg.addColorStop(0.62, scene.sky[1]); cg.addColorStop(0.63, scene.ground); cg.addColorStop(1, scene.ground);
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.roundRect(x, y, cardW, cardH, 12); ctx.fill();
    // mini market silhouette on the card
    ctx.fillStyle = scene.roofs;
    for (let b = 0; b < 4; b++) {
      const bx = x + 12 + b * 46, bh = 30 + ((i * 7 + b * 13) % 22);
      ctx.fillRect(bx, y + 82 - bh, 38, bh);
      ctx.beginPath(); ctx.moveTo(bx - 3, y + 82 - bh); ctx.lineTo(bx + 19, y + 66 - bh); ctx.lineTo(bx + 41, y + 82 - bh); ctx.fill();
    }
    for (let s = 0; s < 3; s++) {
      const sx = x + 34 + s * 62;
      ctx.fillStyle = scene.awnings[s];
      ctx.beginPath(); ctx.moveTo(sx - 26, y + 92); ctx.lineTo(sx + 26, y + 92); ctx.lineTo(sx + 18, y + 78); ctx.lineTo(sx - 18, y + 78); ctx.fill();
      ctx.fillStyle = '#6a4630'; ctx.fillRect(sx - 22, y + 92, 4, 22); ctx.fillRect(sx + 18, y + 92, 4, 22);
    }
    circle(ctx, x + cardW - 26, y + 24, 13, scene.sun);
    // number badge + names
    circle(ctx, x + 20, y + 20, 14, hover ? '#ffb400' : '#fdf6e8');
    ctx.fillStyle = '#5a3a1e'; ctx.textAlign = 'center';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.fillText(String(i + 1), x + 20, y + 25.5);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(253,246,232,0.94)';
    ctx.beginPath(); ctx.roundRect(x + 8, y + cardH - 38, cardW - 16, 31, 7); ctx.fill();
    ctx.fillStyle = '#4a3018'; ctx.font = '800 13px system-ui, sans-serif';
    ctx.fillText(`${scene.name}`, x + 14, y + cardH - 23);
    ctx.fillStyle = '#8a5a34'; ctx.font = '700 11.5px system-ui, sans-serif';
    ctx.fillText(scene.city, x + 14, y + cardH - 10);
    ctx.textAlign = 'left';
    if (tour.stamps[i]) drawPassportStamp(ctx, x + cardW - 34, y + 52, 25, scene, tour.stamps[i], -0.16);
    if (locked) {
      ctx.fillStyle = 'rgba(60,45,35,0.45)';
      ctx.beginPath(); ctx.roundRect(x, y, cardW, cardH, 12); ctx.fill();
      ctx.fillStyle = '#fdf6e8'; ctx.textAlign = 'center';
      ctx.font = '900 15px system-ui, sans-serif';
      ctx.fillText('LOCKED', x + cardW / 2, y + 66);
      ctx.font = '700 11.5px system-ui, sans-serif';
      ctx.fillText('finish the market before', x + cardW / 2, y + 84);
      ctx.textAlign = 'left';
    }
    ctx.strokeStyle = hover ? '#ffb400' : 'rgba(122,84,40,0.7)';
    ctx.lineWidth = hover ? 4 : 2;
    ctx.beginPath(); ctx.roundRect(x, y, cardW, cardH, 12); ctx.stroke();
  }
  ctx.fillStyle = '#7a5a34'; ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('Keys: 1–9, 0, -, = pick a market · A atlas · H hint · F flicker · Z zoom · R restart', 28, H - 18);
  return { x0, y0, cardW, cardH, gapX, gapY, cols };
}

export function atlasCardAt(layout, mx, my) {
  const { x0, y0, cardW, cardH, gapX, gapY, cols } = layout;
  for (let i = 0; i < SCENES.length; i++) {
    const x = x0 + (i % cols) * (cardW + gapX), y = y0 + Math.floor(i / cols) * (cardH + gapY);
    if (mx >= x && mx <= x + cardW && my >= y && my <= y + cardH) return i;
  }
  return -1;
}
