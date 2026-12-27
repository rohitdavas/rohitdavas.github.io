import React, { useEffect, useRef } from 'react';
import styled, { useTheme } from 'styled-components';
import { Panel, mono } from '../ui';

const Stage = styled(Panel)`
  display: flex;
  flex-direction: column;
  min-height: 460px;
  padding: 0;
  overflow: hidden;
`;

const Hud = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.9rem 1.1rem 0;
  font: 11px ${mono};
  color: ${({ theme }) => theme.textSecondary};

  b {
    color: ${({ theme }) => theme.accent};
    font-weight: 400;
  }
`;

const View = styled.div`
  position: relative;
  flex: 1;
  min-height: 240px;

  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
`;

const NetView = styled(View)`
  flex: none;
  height: 190px;
  min-height: 0;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

const setup = canvas => {
  const g = canvas.getContext('2d');
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const ratio = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, w, h);
  return [g, w, h];
};

const line = (g, a, b) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
const dot = (g, p, r) => { g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); };

// A tracked skeleton: it breathes, reaches for the pointer, nods while you type and waves after a send.
function drawBody(canvas, ms, still, live, anim, colors) {
  const [g, w, h] = setup(canvas);
  const s = Math.min(h / 250, w / 230);
  const t = still ? 0 : ms / 1000;
  const cx = w / 2;
  const cy = h / 2 + 8 * s;
  const P = (x, y) => [cx + x * s, cy + y * s];
  const wave = live.sentAt && (still || Date.now() - live.sentAt < 6000);
  const bob = Math.sin(t * 2) * 2.5;
  const nod = anim.energy * Math.sin(t * 14) * 3;
  const lean = live.focus >= 0 ? -6 : Math.sin(t * 0.7) * 3;

  const head = P(lean * 1.4, -86 + bob + nod);
  const neck = P(lean, -60 + bob);
  const hip = P(0, 8 + bob * 0.4);
  const sl = P(lean - 26, -52 + bob);
  const sr = P(lean + 26, -52 + bob);
  let handL = P(-50, 4 + Math.sin(t * 1.6) * 5);
  let handR = P(50, 4 - Math.sin(t * 1.6) * 5);
  if (live.submitting) {
    handL = P(-62, -82);
    handR = P(62, -82);
  } else if (wave) {
    handR = P(58 + Math.sin(t * 9) * 15, -100);
  } else if (anim.pointer && !still) {
    const box = canvas.getBoundingClientRect();
    const px = anim.pointer.x - box.left;
    const py = anim.pointer.y - box.top;
    const side = px < cx ? -1 : 1;
    const from = side < 0 ? sl : sr;
    const a = Math.atan2(py - from[1], px - from[0]);
    const reach = [from[0] + Math.cos(a) * 62 * s, from[1] + Math.sin(a) * 62 * s];
    if (side < 0) handL = reach;
    else handR = reach;
  }
  const ease = (from, to) => (still || !from
    ? to
    : [from[0] + (to[0] - from[0]) * 0.12, from[1] + (to[1] - from[1]) * 0.12]);
  anim.handL = ease(anim.handL, handL);
  anim.handR = ease(anim.handR, handR);
  const left = anim.handL;
  const right = anim.handR;

  const elbow = (a, b, side) => [(a[0] + b[0]) / 2 + side * 14 * s, (a[1] + b[1]) / 2 + 8 * s];
  const el = elbow(sl, left, -1);
  const er = elbow(sr, right, 1);
  const hl = P(-17, 10);
  const hr = P(17, 10);
  const kl = P(-24, 56);
  const kr = P(24, 56);
  const fl = P(-28, 104);
  const fr = P(28, 104);

  // floor grid
  g.strokeStyle = colors.accent2;
  g.globalAlpha = 0.18;
  g.lineWidth = 1;
  for (let i = -4; i <= 4; i++) line(g, P(i * 14, 106), P(i * 34, 124));
  [106, 112, 124].forEach(y => line(g, P(-145, y), P(145, y)));
  // bones
  g.globalAlpha = 0.85;
  g.lineWidth = 2;
  [[head, neck], [neck, hip], [sl, sr], [sl, el], [el, left], [sr, er], [er, right],
    [hip, hl], [hip, hr], [hl, kl], [kl, fl], [hr, kr], [kr, fr]].forEach(([a, b]) => line(g, a, b));
  // joints
  g.fillStyle = g.strokeStyle = colors.accent;
  g.globalAlpha = 1;
  [neck, hip, sl, sr, el, er, left, right, hl, hr, kl, kr, fl, fr].forEach(p => dot(g, p, 3.5));
  g.beginPath();
  g.arc(head[0], head[1], 16 * s, 0, 7);
  g.stroke();
  dot(g, head, 3);
  // tracking box around the leading hand
  const lead = left[1] < right[1] ? left : right;
  g.lineWidth = 1;
  g.globalAlpha = 0.7;
  g.strokeRect(lead[0] - 14, lead[1] - 14, 28, 28);
  g.font = `10px ${mono}`;
  g.fillText(`hand ${(0.9 + 0.09 * Math.abs(Math.sin(t))).toFixed(2)}`, lead[0] - 14, lead[1] - 19);
  g.globalAlpha = 1;

  if (live.submitting) return 'transmitting';
  if (wave) return 'waving back';
  return live.focus >= 0 ? 'listening' : 'tracking';
}

// A small network: the three form fields are the inputs, the output node is "send".
function drawNet(canvas, dt, live, anim, colors) {
  const [g, w, h] = setup(canvas);
  const column = (x, n) => Array.from({ length: n }, (_, i) => [x, h * (i + 1) / (n + 1)]);
  const hidden = 4 + Math.min(3, Math.floor(anim.keys / 30)); // grows as the visitor writes
  const layers = [column(76, 3), column(w * 0.46, hidden), column(w * 0.68, 4), column(w - 62, 1)];
  const total = live.fill.reduce((a, b) => a + b) / 3;

  g.lineWidth = 1;
  layers.slice(0, -1).forEach((layer, l) => layer.forEach((a, i) => layers[l + 1].forEach(b => {
    const strength = l === 0 ? live.fill[i] : total;
    g.strokeStyle = strength ? colors.accent : colors.muted;
    g.globalAlpha = 0.14 + strength * 0.35;
    line(g, a, b);
  })));
  layers.forEach((layer, l) => layer.forEach((p, i) => {
    let value = total;
    if (l === 0) value = live.fill[i];
    else if (l === 3 && live.sentAt) value = 1;
    g.globalAlpha = 1;
    g.strokeStyle = g.fillStyle = colors.accent;
    g.beginPath();
    g.arc(p[0], p[1], l === 3 ? 10 : 6, 0, 7);
    g.stroke();
    g.globalAlpha = value * 0.9;
    g.fill();
    if (l === 0 && live.focus === i) {
      g.globalAlpha = 1;
      g.strokeRect(p[0] - 11, p[1] - 11, 22, 22);
    }
  }));

  g.font = `10px ${mono}`;
  g.fillStyle = colors.muted;
  g.globalAlpha = 1;
  ['name', 'email', 'message'].forEach((label, i) => g.fillText(label, 14, layers[0][i][1] + 3));
  g.fillText('send', w - 44, h / 2 + 3);

  // pulses travel input → output
  g.fillStyle = colors.accent2;
  anim.pulses = anim.pulses.filter(p => (p.t += dt * 1.4) < 1);
  anim.pulses.forEach((p, k) => {
    if (p.t < 0) return;
    const step = p.t * 3;
    const l = Math.floor(step);
    const f = step - l;
    const at = n => (n === 0 ? layers[0][p.from] : layers[n][(p.from + k + n) % layers[n].length]);
    const a = at(l);
    const b = at(l + 1);
    dot(g, [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], 3);
  });
}

// Decorative: everything it shows is also in the form, so it is hidden from screen readers.
const MocapStage = ({ className, values, fill, focus, submitting, sentAt }) => {
  const theme = useTheme();
  const bodyRef = useRef(null);
  const netRef = useRef(null);
  const poseRef = useRef(null);
  const redraw = useRef(() => {});
  const live = useRef();
  const anim = useRef({ energy: 0, keys: 0, pulses: [], pointer: null, handL: null, handR: null });
  const previous = useRef(values);

  live.current = {
    fill,
    focus,
    submitting,
    sentAt,
    colors: { accent: theme.accent, accent2: theme.accent2, muted: theme.textSecondary }
  };

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = 0;
    const render = ms => {
      frame = 0;
      const still = motion.matches;
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      const state = anim.current;
      state.energy *= 0.93;
      const pose = drawBody(bodyRef.current, ms, still, live.current, state, live.current.colors);
      if (poseRef.current.textContent !== pose) poseRef.current.textContent = pose;
      drawNet(netRef.current, still ? 0 : dt, live.current, state, live.current.colors);
      if (!still) schedule();
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
    redraw.current = schedule;

    const move = e => { anim.current.pointer = { x: e.clientX, y: e.clientY }; };
    const out = e => { if (!e.relatedTarget) anim.current.pointer = null; };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerout', out);
    window.addEventListener('resize', schedule);
    motion.addEventListener?.('change', schedule);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerout', out);
      window.removeEventListener('resize', schedule);
      motion.removeEventListener?.('change', schedule);
    };
  }, []);

  // Typing sends a pulse from the edited field into the network.
  useEffect(() => {
    const changed = ['name', 'email', 'message']
      .findIndex(key => values[key] !== previous.current[key] && values[key]);
    previous.current = values;
    if (changed < 0) return;
    const state = anim.current;
    state.energy = 1;
    state.keys += 1;
    if (state.pulses.length < 30) state.pulses.push({ from: changed, t: 0 });
  }, [values]);

  useEffect(() => {
    if (submitting) {
      anim.current.pulses = Array.from({ length: 18 }, (_, i) => ({ from: i % 3, t: -i * 0.08 }));
    }
  }, [submitting]);

  // With reduced motion nothing loops, so redraw whenever something changes.
  useEffect(() => { redraw.current(); });

  const signal = Math.round(fill.reduce((a, b) => a + b) / 3 * 100);

  return (
    <Stage className={className} aria-hidden="true">
      <Hud>
        <span>mocap · <b ref={poseRef}>tracking</b></span>
        <span>signal <b>{signal}%</b></span>
      </Hud>
      <View><canvas ref={bodyRef} /></View>
      <NetView><canvas ref={netRef} /></NetView>
    </Stage>
  );
};

export default MocapStage;
