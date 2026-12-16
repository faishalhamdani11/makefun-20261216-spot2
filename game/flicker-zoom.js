// Flicker-compare and the zoom lens: the two inspection tools.
// Flicker blinks the changed picture over the original so changed spots
// seem to jump; the lens magnifies both pictures around the pointer.

export function createInspectionTools() {
  return {
    flickerUntil: 0,     // timestamp the flicker burst ends
    flickerOn: false,    // current blink phase
    zoom: false,         // lens toggled on
    lensX: 306, lensY: 164, // pointer in picture coordinates
    lensSide: 0,         // which picture the pointer is over
  };
}

export function startFlickerBurst(tools, now, seconds = 1.6) {
  tools.flickerUntil = now + seconds;
}

export function flickerPhase(tools, now) {
  if (now >= tools.flickerUntil) { tools.flickerOn = false; return false; }
  tools.flickerOn = Math.floor(now * 5) % 2 === 0;
  return tools.flickerOn;
}

export function toggleZoomLens(tools) {
  tools.zoom = !tools.zoom;
  return tools.zoom;
}

// Draw a circular magnifier over a picture: the scene is repainted scaled
// inside a clipped circle by the caller-supplied paint function.
export function drawZoomLens(ctx, cx, cy, radius, magnification, paintScene) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, cy);
  ctx.scale(magnification, magnification);
  ctx.translate(-cx, -cy);
  paintScene();
  ctx.restore();
  // glass rim, handle and shine
  ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(cx, cy, radius - 4, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#6a4630'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + radius * 0.72, cy + radius * 0.72);
  ctx.lineTo(cx + radius * 1.22, cy + radius * 1.22);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, radius - 13, Math.PI * 1.12, Math.PI * 1.48); ctx.stroke();
  ctx.fillStyle = '#3a2a1e'; ctx.textAlign = 'center';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.fillText('ZOOM x2', cx, cy - radius - 10);
}

// The hint ring: pulsing dashed circle + arrow over an unfound difference.
export function drawHintRing(ctx, x, y, time) {
  const pulse = 30 + Math.sin(time * 6) * 5;
  ctx.strokeStyle = '#ff2e88'; ctx.lineWidth = 4; ctx.setLineDash([9, 7]);
  ctx.lineDashOffset = -time * 34;
  ctx.beginPath(); ctx.arc(x, y, pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ff2e88';
  const bob = Math.sin(time * 6) * 4;
  const below = y - pulse - 34 < 66; // keep the label inside the picture
  const dir = below ? 1 : -1;
  ctx.beginPath();
  ctx.moveTo(x, y + dir * (pulse + 6) + bob);
  ctx.lineTo(x - 10, y + dir * (pulse + 24) + bob);
  ctx.lineTo(x + 10, y + dir * (pulse + 24) + bob);
  ctx.closePath(); ctx.fill();
  ctx.font = '900 14px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HINT', x, y + dir * (pulse + 30) + bob + (below ? 12 : 0));
}
