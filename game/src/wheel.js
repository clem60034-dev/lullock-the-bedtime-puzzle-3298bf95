// The wooden lantern wheel: eight soft petals around a warm hub,
// drawn fresh on canvas every frame. Nothing here is an image file.
import { WHEEL, PETAL_COLORS, PETAL_NAMES, TARGETS, FONT } from './config.js';

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amount));
  const b = Math.min(255, Math.max(0, (n & 255) + amount));
  return `rgb(${r},${g},${b})`;
}

// Angle of petal i (its centre) when the wheel sits at rotation `angle`.
export function petalAngle(i, angle) {
  return angle + (i / WHEEL.petals) * Math.PI * 2;
}

// Shortest signed distance from a petal's centre to the moon marker at top.
export function distanceToMoon(i, angle) {
  const top = -Math.PI / 2;
  let d = petalAngle(i, angle) - top;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function drawWheel(ctx, state) {
  const { cx, cy, outer, inner } = WHEEL;
  const dim = state.dim;
  ctx.save();
  ctx.translate(cx, cy);
  // Wooden rim.
  ctx.beginPath();
  ctx.arc(0, 0, outer + 14, 0, Math.PI * 2);
  ctx.fillStyle = shade('#6b4a2c', -Math.round(dim * 28));
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, outer + 14, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(243,230,200,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Petals.
  for (let i = 0; i < WHEEL.petals; i++) {
    const a0 = (i / WHEEL.petals) * Math.PI * 2 + state.angle;
    const a1 = ((i + 1) / WHEEL.petals) * Math.PI * 2 + state.angle;
    const isTarget = TARGETS[state.locked] === i && state.phase === 'play';
    const isSettled = state.locked > 0 && TARGETS.slice(0, state.locked).includes(i);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, outer, a0 + 0.03, a1 - 0.03);
    ctx.closePath();
    ctx.fillStyle = shade(PETAL_COLORS[i], -Math.round(dim * 34) + (isSettled ? 6 : 0));
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,10,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // A small lantern dot on each petal, glowing on the target one.
    const mid = (a0 + a1) / 2;
    const px = Math.cos(mid) * (outer - 52);
    const py = Math.sin(mid) * (outer - 52);
    ctx.beginPath();
    ctx.arc(px, py, isTarget ? 17 : 11, 0, Math.PI * 2);
    ctx.fillStyle = isTarget ? '#ffe9a8' : 'rgba(255,233,168,0.55)';
    ctx.fill();
    if (isTarget) {
      ctx.beginPath();
      ctx.arc(px, py, 26, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,233,168,0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(30,20,10,0.75)';
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(PETAL_NAMES[i], Math.cos(mid) * (outer - 96), Math.sin(mid) * (outer - 96));
  }
  // Warm hub with a crescent.
  ctx.beginPath();
  ctx.arc(0, 0, inner, 0, Math.PI * 2);
  ctx.fillStyle = shade('#8a5a30', -Math.round(dim * 26));
  ctx.fill();
  ctx.strokeStyle = 'rgba(243,230,200,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = `52px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('☾', 0, -6);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = 'rgba(243,230,200,0.85)';
  ctx.fillText(state.locked === 0 ? 'turn me, slowly' : `${state.locked} of 3 settled`, 0, 44);
  ctx.restore();
}

export function drawMoonMarker(ctx, state) {
  const { cx, cy, outer } = WHEEL;
  const y = cy - outer - 52;
  ctx.save();
  ctx.translate(cx, y);
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,233,168,0.16)';
  ctx.fill();
  ctx.font = `34px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('☾', 0, 0);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = 'rgba(243,230,200,0.9)';
  ctx.fillText('the moon', 0, 36);
  ctx.restore();
}

export function drawStars(ctx, state) {
  // A few faint stars that only come out as the scene dims.
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const x = (i * 173.3) % 1280;
    const y = (i * 97.7) % 300;
    const tw = 0.25 + 0.2 * Math.sin(state.time * 0.4 + i);
    ctx.globalAlpha = Math.max(0, state.dim * 0.75) * tw + 0.05;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
