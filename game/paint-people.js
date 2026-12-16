// Painting the crowd: shoppers, stall keepers and market animals.
// Every figure is drawn from shapes — skin, hair or hat, patterned clothes,
// arms carrying bags and baskets, legs mid-stride — so the pictures feel
// like busy painted markets, never flat icons.

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
export { shade };

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function circle(ctx, x, y, r, color) { ellipse(ctx, x, y, r, r, color); }
function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// One shopper. opts: skin, hair, top, bottom, hat ('cap'|'sun'|'scarf'|'none'),
// dress (skirt instead of trousers), bag colour, facing, stride phase.
export function paintShopper(ctx, x, groundY, s, o) {
  const bob = Math.sin(o.phase) * 1.6 * s;
  const hipY = groundY - 34 * s + bob;
  const shoulderY = groundY - 62 * s + bob;
  const headY = groundY - 76 * s + bob;
  // soft shadow
  ellipse(ctx, x, groundY + 3 * s, 20 * s, 4.5 * s, 'rgba(40,20,10,0.25)');
  // legs mid-stride
  const stride = Math.sin(o.phase) * 10 * s;
  if (o.dress) {
    ctx.fillStyle = o.bottom;
    ctx.beginPath();
    ctx.moveTo(x - 13 * s, hipY - 8 * s); ctx.lineTo(x + 13 * s, hipY - 8 * s);
    ctx.lineTo(x + 17 * s, groundY - 10 * s); ctx.lineTo(x - 17 * s, groundY - 10 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(o.bottom, -28);
    ctx.fillRect(x - 17 * s, groundY - 14 * s, 34 * s, 4 * s);
    limb(ctx, x - 6 * s, groundY - 12 * s, x - 6 * s + stride, groundY, 6 * s, o.skin);
    limb(ctx, x + 6 * s, groundY - 12 * s, x + 6 * s - stride, groundY, 6 * s, o.skin);
  } else {
    limb(ctx, x - 5 * s, hipY, x - 5 * s + stride, groundY, 8 * s, o.bottom);
    limb(ctx, x + 5 * s, hipY, x + 5 * s - stride, groundY, 8 * s, shade(o.bottom, -22));
  }
  // shoes
  ellipse(ctx, x - 5 * s + stride, groundY + 1, 6 * s, 3 * s, '#3a2a22');
  ellipse(ctx, x + 5 * s - stride, groundY + 1, 6 * s, 3 * s, '#3a2a22');
  // torso with a patterned band
  ctx.fillStyle = o.top;
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, shoulderY); ctx.lineTo(x + 12 * s, shoulderY);
  ctx.lineTo(x + 10 * s, hipY + 4 * s); ctx.lineTo(x - 10 * s, hipY + 4 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(o.top, -30);
  ctx.fillRect(x - 11 * s, hipY - 6 * s, 22 * s, 5 * s);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = -1; i <= 1; i++) circle(ctx, x + i * 7 * s, shoulderY + 12 * s, 2.2 * s, 'rgba(255,255,255,0.6)');
  // arms: one swinging, one carrying a shopping bag
  const swing = Math.cos(o.phase) * 8 * s;
  limb(ctx, x - 11 * s, shoulderY + 4 * s, x - 17 * s + swing, hipY + 6 * s, 6.5 * s, shade(o.top, -18));
  limb(ctx, x + 11 * s, shoulderY + 4 * s, x + 18 * s, hipY + 2 * s, 6.5 * s, shade(o.top, -18));
  circle(ctx, x - 17 * s + swing, hipY + 8 * s, 3.6 * s, o.skin);
  circle(ctx, x + 18 * s, hipY + 4 * s, 3.6 * s, o.skin);
  // shopping bag with goods peeking out
  ctx.fillStyle = o.bag;
  ctx.fillRect(x + 12 * s, hipY + 4 * s, 15 * s, 18 * s);
  ctx.fillStyle = shade(o.bag, -30);
  ctx.fillRect(x + 12 * s, hipY + 4 * s, 15 * s, 4 * s);
  circle(ctx, x + 16 * s, hipY + 3 * s, 4 * s, '#e63946');
  circle(ctx, x + 22 * s, hipY + 2 * s, 4 * s, '#f4a261');
  // head, hair, face
  circle(ctx, x, headY, 11 * s, o.skin);
  ctx.fillStyle = o.hair;
  ctx.beginPath(); ctx.arc(x, headY - 2 * s, 11 * s, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  if (o.longHair) {
    ctx.fillRect(x - 12 * s, headY - 4 * s, 5 * s, 26 * s);
    ctx.fillRect(x + 7 * s, headY - 4 * s, 5 * s, 26 * s);
  }
  circle(ctx, x - 4 * s, headY + 1 * s, 1.4 * s, '#2b211c');
  circle(ctx, x + 4 * s, headY + 1 * s, 1.4 * s, '#2b211c');
  ctx.strokeStyle = '#8a4a3a'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(x, headY + 3.5 * s, 4 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ellipse(ctx, x - 7.5 * s, headY + 4 * s, 2.6 * s, 1.8 * s, 'rgba(240,120,110,0.55)');
  ellipse(ctx, x + 7.5 * s, headY + 4 * s, 2.6 * s, 1.8 * s, 'rgba(240,120,110,0.55)');
  // hats — one shopper's hat is a hunt target, so it must read clearly
  const hs = (o.hatScale || 1) * s, hx = x + (o.hatDx || 0);
  if (o.hat === 'sun') {
    ellipse(ctx, hx, headY - 8 * s, 17 * hs, 4.5 * hs, o.hatColor);
    ctx.fillStyle = shade(o.hatColor, -24);
    ctx.beginPath(); ctx.arc(hx, headY - 8 * s, 9.5 * hs, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#e63946'; ctx.fillRect(hx - 9.5 * hs, headY - 11 * hs, 19 * hs, 3.4 * hs);
  } else if (o.hat === 'cap') {
    ctx.fillStyle = o.hatColor;
    ctx.beginPath(); ctx.arc(x, headY - 4 * s, 11 * s, Math.PI, 0); ctx.fill();
    ellipse(ctx, x + 12 * s, headY - 5 * s, 8 * s, 3 * s, shade(o.hatColor, -26));
  } else if (o.hat === 'scarf') {
    ctx.fillStyle = o.hatColor;
    ctx.beginPath(); ctx.arc(x, headY - 2 * s, 12 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillRect(x + 8 * s, headY - 2 * s, 5 * s, 18 * s);
    circle(ctx, x, headY - 13 * s, 3 * s, shade(o.hatColor, 30));
  }
}

// A stall keeper behind a counter: head, apron, waving arm.
export function paintKeeper(ctx, x, counterY, s, o, wave) {
  circle(ctx, x, counterY - 44 * s, 11 * s, o.skin);
  ctx.fillStyle = o.hair;
  ctx.beginPath(); ctx.arc(x, counterY - 46 * s, 11 * s, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f7f3e8';
  ctx.beginPath(); ctx.arc(x, counterY - 50 * s, 8 * s, Math.PI, 0); ctx.fill();
  circle(ctx, x - 4 * s, counterY - 43 * s, 1.4 * s, '#2b211c');
  circle(ctx, x + 4 * s, counterY - 43 * s, 1.4 * s, '#2b211c');
  ctx.strokeStyle = '#8a4a3a'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(x, counterY - 40 * s, 4.5 * s, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.fillStyle = o.top;
  ctx.fillRect(x - 13 * s, counterY - 34 * s, 26 * s, 34 * s);
  ctx.fillStyle = '#fdfaf2';
  ctx.fillRect(x - 9 * s, counterY - 30 * s, 18 * s, 30 * s);
  ctx.fillStyle = shade(o.top, -20);
  ctx.fillRect(x - 9 * s, counterY - 30 * s, 18 * s, 4 * s);
  const lift = Math.sin(wave) * 6 * s;
  limb(ctx, x + 12 * s, counterY - 30 * s, x + 22 * s, counterY - 48 * s + lift, 6.5 * s, o.top);
  circle(ctx, x + 22 * s, counterY - 49 * s + lift, 3.8 * s, o.skin);
  limb(ctx, x - 12 * s, counterY - 30 * s, x - 19 * s, counterY - 8 * s, 6.5 * s, o.top);
}

// The market cat sitting on crates — a hunt target.
export function paintCat(ctx, x, y, s, fur, tailPhase) {
  ellipse(ctx, x, y + 14 * s, 16 * s, 4 * s, 'rgba(40,20,10,0.22)');
  ellipse(ctx, x, y + 4 * s, 13 * s, 11 * s, fur);            // body
  ellipse(ctx, x, y + 8 * s, 8 * s, 7 * s, shade(fur, 42));   // chest
  circle(ctx, x, y - 10 * s, 9.5 * s, fur);                   // head
  ctx.fillStyle = fur;                                        // ears
  ctx.beginPath(); ctx.moveTo(x - 8 * s, y - 15 * s); ctx.lineTo(x - 6 * s, y - 24 * s); ctx.lineTo(x - 1 * s, y - 17 * s); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 8 * s, y - 15 * s); ctx.lineTo(x + 6 * s, y - 24 * s); ctx.lineTo(x + 1 * s, y - 17 * s); ctx.fill();
  ctx.fillStyle = '#f2a9b8';
  ctx.beginPath(); ctx.moveTo(x - 6 * s, y - 17 * s); ctx.lineTo(x - 5.4 * s, y - 21 * s); ctx.lineTo(x - 3 * s, y - 17.4 * s); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 6 * s, y - 17 * s); ctx.lineTo(x + 5.4 * s, y - 21 * s); ctx.lineTo(x + 3 * s, y - 17.4 * s); ctx.fill();
  // stripes
  ctx.strokeStyle = shade(fur, -38); ctx.lineWidth = 2.2 * s;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 6 * s, y - 4 * s); ctx.lineTo(x + i * 6 * s, y + 2 * s); ctx.stroke();
  }
  circle(ctx, x - 3.6 * s, y - 11 * s, 1.7 * s, '#20301e');
  circle(ctx, x + 3.6 * s, y - 11 * s, 1.7 * s, '#20301e');
  ellipse(ctx, x, y - 7 * s, 2 * s, 1.4 * s, '#d96a7a');
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1 * s;
  for (const d of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + d * 5 * s, y - 7 * s); ctx.lineTo(x + d * 13 * s, y - 8 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + d * 5 * s, y - 5.6 * s); ctx.lineTo(x + d * 13 * s, y - 4.6 * s); ctx.stroke();
  }
  // paws + curling tail
  ellipse(ctx, x - 7 * s, y + 14 * s, 5 * s, 3 * s, shade(fur, 26));
  ellipse(ctx, x + 7 * s, y + 14 * s, 5 * s, 3 * s, shade(fur, 26));
  ctx.strokeStyle = fur; ctx.lineWidth = 4.5 * s; ctx.lineCap = 'round';
  const curl = Math.sin(tailPhase) * 4 * s;
  ctx.beginPath(); ctx.moveTo(x + 12 * s, y + 10 * s);
  ctx.quadraticCurveTo(x + 24 * s, y + 6 * s, x + 21 * s, y - 8 * s + curl); ctx.stroke();
  ctx.strokeStyle = shade(fur, -38); ctx.lineWidth = 4.5 * s;
  ctx.beginPath(); ctx.moveTo(x + 21.6 * s, y - 4 * s + curl * 0.8);
  ctx.lineTo(x + 21 * s, y - 8 * s + curl); ctx.stroke();
}

// A plump pigeon on a roof — a hunt target.
export function paintBird(ctx, x, y, s, bodyColor) {
  ellipse(ctx, x, y + 8 * s, 11 * s, 3 * s, 'rgba(40,20,10,0.2)');
  ellipse(ctx, x, y, 12 * s, 9 * s, bodyColor);
  ellipse(ctx, x - 2 * s, y + 2 * s, 8 * s, 6 * s, shade(bodyColor, 34));
  // wing with feather arcs
  ctx.fillStyle = shade(bodyColor, -26);
  ctx.beginPath(); ctx.ellipse(x - 3 * s, y - 1 * s, 8 * s, 5.5 * s, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = shade(bodyColor, -52); ctx.lineWidth = 1.3 * s;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x - 6 * s + i * 3.4 * s, y + 1 * s, 3.4 * s, 0.2, Math.PI * 0.9); ctx.stroke();
  }
  // tail fan
  ctx.fillStyle = shade(bodyColor, -40);
  ctx.beginPath(); ctx.moveTo(x - 10 * s, y + 2 * s); ctx.lineTo(x - 22 * s, y + 8 * s);
  ctx.lineTo(x - 20 * s, y + 11 * s); ctx.lineTo(x - 9 * s, y + 7 * s); ctx.closePath(); ctx.fill();
  circle(ctx, x + 10 * s, y - 8 * s, 6.5 * s, shade(bodyColor, -12));
  ellipse(ctx, x + 9 * s, y - 4 * s, 4 * s, 3 * s, '#3fa08c'); // iridescent neck
  ctx.fillStyle = '#f2a13a';
  ctx.beginPath(); ctx.moveTo(x + 15.5 * s, y - 9 * s); ctx.lineTo(x + 21 * s, y - 7.4 * s);
  ctx.lineTo(x + 15.5 * s, y - 6 * s); ctx.closePath(); ctx.fill();
  circle(ctx, x + 11.5 * s, y - 9.5 * s, 1.6 * s, '#1c1c22');
  circle(ctx, x + 12 * s, y - 10 * s, 0.6 * s, '#ffffff');
  limb(ctx, x - 2 * s, y + 8 * s, x - 2 * s, y + 13 * s, 1.8 * s, '#d96a5a');
  limb(ctx, x + 4 * s, y + 8 * s, x + 4 * s, y + 13 * s, 1.8 * s, '#d96a5a');
}

// A small dog trotting with a basket — foreground life, not a target.
export function paintDog(ctx, x, y, s, fur, phase) {
  ellipse(ctx, x, y + 12 * s, 20 * s, 4 * s, 'rgba(40,20,10,0.22)');
  const step = Math.sin(phase) * 5 * s;
  limb(ctx, x - 12 * s, y + 4 * s, x - 12 * s + step, y + 12 * s, 4.5 * s, shade(fur, -18));
  limb(ctx, x + 10 * s, y + 4 * s, x + 10 * s - step, y + 12 * s, 4.5 * s, shade(fur, -18));
  ellipse(ctx, x, y, 19 * s, 10 * s, fur);
  ellipse(ctx, x + 2 * s, y + 3 * s, 13 * s, 6 * s, shade(fur, 36));
  circle(ctx, x - 6 * s, y - 4 * s, 6 * s, shade(fur, -30)); // spot
  circle(ctx, x + 20 * s, y - 8 * s, 9 * s, fur);
  ellipse(ctx, x + 27 * s, y - 5 * s, 6 * s, 4.5 * s, shade(fur, 30));
  circle(ctx, x + 32 * s, y - 6 * s, 2.2 * s, '#2b211c');
  circle(ctx, x + 21 * s, y - 10 * s, 1.7 * s, '#1c1c22');
  ellipse(ctx, x + 15 * s, y - 13 * s, 4 * s, 8 * s, shade(fur, -34)); // floppy ear
  ctx.strokeStyle = fur; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 18 * s, y - 4 * s);
  ctx.quadraticCurveTo(x - 27 * s, y - 12 * s, x - 24 * s, y - 18 * s + Math.sin(phase * 2) * 2 * s); ctx.stroke();
  ctx.fillStyle = '#c0392b'; ctx.fillRect(x + 13 * s, y - 6 * s, 7 * s, 4 * s); // collar
  circle(ctx, x + 16.5 * s, y - 1 * s, 2 * s, '#f2b705');
}
