// Lullock — the bedtime puzzle. One session, one slow wheel.
// Drag (or ← →) to turn the lit petal to the moon. Each settled petal
// dims the room a little and quiets the lullaby a little. After three,
// a short 4–7–8 breath closes the session. No score, no timer, no fail.
import { FIELD, WHEEL, TURN, TARGETS, SKY_START, SKY_END } from './config.js';
import { Lullaby } from './audio.js';
import { drawWheel, drawMoonMarker, drawStars, distanceToMoon } from './wheel.js';
import { drawBreath, breathDone } from './breath.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const hintEl = document.getElementById('hint');
const moonsEl = document.getElementById('moons');
const beginEl = document.getElementById('begin');
const startBtn = document.getElementById('startBtn');
const soundBtn = document.getElementById('soundBtn');
const againBtn = document.getElementById('againBtn');
const lullaby = new Lullaby();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot'); // start | play | late | end — for screenshots

const state = {
  phase: 'begin', // begin | play | breath
  angle: 0.55,
  targetAngle: 0.55,
  velocity: 0,
  locked: 0,
  dim: 0, // 0 bright .. 1 deep night
  time: 0,
  breathTime: 0,
  holdTime: 0,
  dragging: false,
  lastPointerAngle: 0,
  keys: new Set(),
};

function mix(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }

function setHint(text) { hintEl.textContent = text; }

function updateMoons() {
  moonsEl.querySelectorAll('.moon').forEach((el, i) => {
    el.classList.toggle('lit', i < state.locked);
  });
}

function applyShot() {
  if (!shot) return;
  beginEl.style.display = 'none';
  state.phase = 'play';
  if (shot === 'start') { state.angle = 0.55; state.targetAngle = 0.55; state.locked = 0; }
  if (shot === 'play') { state.angle = 2.0; state.targetAngle = 2.0; state.locked = 1; }
  if (shot === 'late') { state.angle = 0.4; state.targetAngle = 0.4; state.locked = 2; }
  if (shot === 'end') { state.phase = 'breath'; state.breathTime = 5; state.locked = 3; }
  state.dim = state.locked / 3;
  lullaby.setDim(state.dim);
  updateMoons();
  setHint(state.phase === 'breath' ? 'Breathe with the circle.' : 'Turn the lit petal to the moon.');
}

function startSession() {
  beginEl.style.display = 'none';
  state.phase = 'play';
  lullaby.start();
  setHint('Turn the lit petal to the moon — slowly, there is no hurry.');
}

function settlePetal() {
  state.locked += 1;
  state.holdTime = 0;
  lullaby.chime();
  state.dim = state.locked / 3;
  lullaby.setDim(state.dim);
  updateMoons();
  if (state.locked >= 3) {
    state.phase = 'breath';
    state.breathTime = 0;
    setHint('Breathe with the circle.');
    againBtn.hidden = false;
  } else {
    setHint(`One petal rests. ${3 - state.locked} more, then the room sleeps.`);
  }
}

function pointerAngle(e) {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * FIELD.width - WHEEL.cx;
  const y = ((e.clientY - rect.top) / rect.height) * FIELD.height - WHEEL.cy;
  return Math.atan2(y, x);
}

canvas.addEventListener('pointerdown', (e) => {
  if (state.phase !== 'play') return;
  state.dragging = true;
  state.lastPointerAngle = pointerAngle(e);
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!state.dragging || state.phase !== 'play') return;
  const a = pointerAngle(e);
  let d = a - state.lastPointerAngle;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  state.lastPointerAngle = a;
  state.targetAngle += d * TURN.follow;
});
canvas.addEventListener('pointerup', () => { state.dragging = false; });
canvas.addEventListener('pointercancel', () => { state.dragging = false; });

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    state.keys.add(e.key);
    e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => { state.keys.delete(e.key); });

startBtn.addEventListener('click', startSession);
againBtn.addEventListener('click', () => {
  state.phase = 'play';
  state.locked = 0;
  state.dim = 0;
  state.angle = 0.55;
  state.targetAngle = 0.55;
  state.breathTime = 0;
  againBtn.hidden = true;
  lullaby.setDim(0);
  updateMoons();
  setHint('Turn the lit petal to the moon — slowly, there is no hurry.');
});
soundBtn.addEventListener('click', () => {
  lullaby.setMuted(!lullaby.muted);
  soundBtn.textContent = lullaby.muted ? 'Sound: off' : 'Sound: on';
});

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  state.time += dt;

  if (state.phase === 'play') {
    if (state.keys.has('ArrowLeft')) state.targetAngle -= TURN.maxSpeed * dt * 0.7;
    if (state.keys.has('ArrowRight')) state.targetAngle += TURN.maxSpeed * dt * 0.7;
    // The wheel creeps toward the target, never faster than the gentle cap.
    let diff = state.targetAngle - state.angle;
    const step = Math.max(-TURN.maxSpeed * dt, Math.min(TURN.maxSpeed * dt, diff * 0.12));
    state.angle += step;
    state.velocity = step / Math.max(dt, 0.001);
    // Settle: hold the lit petal under the moon a breath, then it locks.
    const target = TARGETS[state.locked];
    if (target !== undefined && Math.abs(distanceToMoon(target, state.angle)) < TURN.snapTolerance) {
      state.holdTime += dt;
      if (state.holdTime >= TURN.settleHold) settlePetal();
    } else {
      state.holdTime = 0;
    }
  }
  if (state.phase === 'breath') state.breathTime += dt;

  draw(now);
  requestAnimationFrame(frame);
}

function draw(now) {
  const sky = mix(SKY_START, SKY_END, state.dim);
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, `rgb(${sky[0]},${sky[1]},${sky[2]})`);
  grad.addColorStop(1, `rgb(${Math.round(sky[0] * 0.55)},${Math.round(sky[1] * 0.55)},${Math.round(sky[2] * 0.7)})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawStars(ctx, state);

  if (state.phase === 'breath') {
    drawBreath(ctx, state);
  } else {
    drawMoonMarker(ctx, state);
    drawWheel(ctx, state);
    // A soft vignette that deepens with the dim, never a sudden jump.
    const vg = ctx.createRadialGradient(640, 402, 240, 640, 402, 720);
    vg.addColorStop(0, 'rgba(8,10,26,0)');
    vg.addColorStop(1, `rgba(8,10,26,${0.15 + state.dim * 0.45})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  void now;
}

applyShot();
updateMoons();
requestAnimationFrame(frame);
