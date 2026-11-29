// The closing breath: a 4–7–8 circle, two slow cycles, then good night.
// No numbers on screen, no countdown — just a circle that grows, holds, shrinks.
import { BREATH, FONT } from './config.js';

export function breathPhase(elapsed) {
  const cycle = BREATH.inhale + BREATH.hold + BREATH.exhale;
  const t = elapsed % cycle;
  if (t < BREATH.inhale) return { label: 'Breathe in…', progress: t / BREATH.inhale, part: 'inhale' };
  if (t < BREATH.inhale + BREATH.hold) return { label: 'Hold, gently…', progress: 1, part: 'hold' };
  return { label: 'Breathe out…', progress: 1 - (t - BREATH.inhale - BREATH.hold) / BREATH.exhale, part: 'exhale' };
}

export function breathDone(elapsed) {
  return elapsed >= BREATH.cycles * (BREATH.inhale + BREATH.hold + BREATH.exhale);
}

export function drawBreath(ctx, state) {
  const cx = 640;
  const cy = 360;
  const phase = breathPhase(state.breathTime);
  const radius = 62 + phase.progress * 118;
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 26, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,233,168,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,233,168,0.22)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,168,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = `26px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f3e6c8';
  if (breathDone(state.breathTime)) {
    ctx.fillText('Good night.', cx, cy - 8);
    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = 'rgba(243,230,200,0.8)';
    ctx.fillText('The wheel rests. You can begin again, or drift off.', cx, cy + 30);
  } else {
    ctx.fillText(phase.label, cx, cy - 6);
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = 'rgba(243,230,200,0.75)';
    ctx.fillText('4 in · 7 hold · 8 out', cx, cy + 28);
  }
  ctx.restore();
}
