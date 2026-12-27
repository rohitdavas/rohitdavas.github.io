// The motion-capture figure. Joints live in a 100 x 130 space.
const bones = [['head','neck'],['neck','hip'],['neck','ls'],['ls','le'],['le','lw'],['neck','rs'],['rs','re'],['re','rw'],['hip','lh'],['lh','lk'],['lk','la'],['hip','rh'],['rh','rk'],['rk','ra']];

const stand = () => ({
  head: [50, 22], neck: [50, 35], hip: [50, 70], ls: [40, 39], le: [34, 55], lw: [32, 70], rs: [60, 39],
  re: [66, 55], rw: [68, 70], lh: [44, 72], lk: [42, 93], la: [40, 115], rh: [56, 72], rk: [58, 93], ra: [60, 115]
});
const joints = Object.keys(stand());

const bodies = {
  walk: t => {
    const s = Math.sin(t * 3.4);
    const c = Math.cos(t * 3.4);
    const p = Object.assign(stand(), {
      le: [37 - s * 7, 54], lw: [35 - s * 14, 68 - Math.abs(s) * 4],
      re: [63 + s * 7, 54], rw: [65 + s * 14, 68 - Math.abs(s) * 4],
      lk: [45 + s * 11, 93], la: [43 + s * 22, 115 - Math.max(0, c) * 9],
      rk: [55 - s * 11, 93], ra: [57 - s * 22, 115 - Math.max(0, -c) * 9]
    });
    ['head', 'neck', 'ls', 'rs', 'hip', 'lh', 'rh'].forEach(k => { p[k][1] -= Math.abs(c) * 2; });
    return p;
  },
  wave: t => Object.assign(stand(), { re: [74, 35], rw: [74 + Math.sin(t * 7) * 8, 18] }),
  dance: t => {
    const s = Math.sin(t * 2.6);
    return Object.assign(stand(), {
      head: [50 + s * 4, 22], neck: [50 + s * 3, 35], le: [27, 42 - s * 10], lw: [22, 27 - s * 16],
      re: [73, 42 + s * 10], rw: [78, 27 + s * 16], hip: [50 - s * 4, 71], lh: [44 - s * 4, 73],
      rh: [56 - s * 4, 73], lk: [38, 93], rk: [62, 93], la: [34, 115], ra: [66, 115]
    });
  },
  guitar: t => Object.assign(stand(), {
    head: [47, 23], le: [25, 52], lw: [24, 40], re: [70, 58],
    rw: [55 + Math.sin(t * 11) * 2, 62 + Math.sin(t * 11) * 5]
  }),
  ball: t => {
    const a = (t % 1.6) / 1.6;
    const p = Object.assign(stand(), {
      re: [72, 44], rw: [70 + Math.sin(a * 6.28) * 10, 30 + Math.cos(a * 6.28) * 8], lk: [36, 93], la: [30, 115]
    });
    p.ball = [72 + a * 24, 34 - Math.sin(a * 3.14) * 26 + a * 40];
    return p;
  },
  type: t => Object.assign(stand(), {
    head: [50, 24], le: [36, 56], lw: [45, 60 + Math.sin(t * 14) * 3], re: [64, 56],
    rw: [55, 60 + Math.cos(t * 14) * 3], prop: [[36, 66], [64, 66]]
  }),
  vr: t => {
    const x = Math.sin(t * 1.7) * 5;
    return Object.assign(stand(), {
      head: [50 + x, 22], le: [28, 50], lw: [24, 36 + Math.sin(t * 3) * 8], re: [72, 50],
      rw: [76, 36 + Math.cos(t * 3) * 8], prop: [[42 + x, 20], [58 + x, 20]]
    });
  }
};

// Hand and face use their own keypoint sets.
const closeups = {
  hand: t => {
    const points = [[50, 112]];
    const edges = [];
    [[-1.05, 13], [-0.45, 17], [-0.1, 18], [0.25, 17], [0.62, 14]].forEach(([angle, length], finger) => {
      let previous = 0;
      let x = 50 + Math.sin(angle) * 14;
      let y = 112 - Math.cos(angle) * (finger ? 30 : 14);
      const bend = (Math.sin(t * 2.2 - finger * 0.7) + 1) * 0.22;
      for (let j = 0; j < 4; j++) {
        points.push([x, y]);
        edges.push([previous, points.length - 1]);
        previous = points.length - 1;
        const q = angle + bend * j * (finger ? 1 : 0.6);
        x += Math.sin(q) * length;
        y -= Math.cos(q) * length;
      }
    });
    return { points, edges };
  },
  face: t => {
    const points = [];
    const edges = [];
    const dx = Math.sin(t * 1.3) * 4;
    const open = (Math.sin(t * 2.4) + 1) * 3;
    const loop = (cx, cy, rx, ry, n) => {
      const start = points.length;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        points.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
        edges.push([start + i, start + ((i + 1) % n)]);
      }
    };
    loop(50, 66, 34, 46, 16);
    loop(37 + dx, 54, 8, 3.5, 6);
    loop(63 + dx, 54, 8, 3.5, 6);
    loop(50 + dx * 1.3, 90, 13, 3 + open, 8);
    const s = points.length;
    points.push([50 + dx, 58], [50 + dx * 1.6, 74], [44 + dx, 77], [56 + dx, 77]);
    edges.push([s, s + 1], [s + 1, s + 2], [s + 1, s + 3]);
    return { points, edges };
  }
};

const frameOf = (pose, t) => {
  if (closeups[pose]) return { family: pose, ...closeups[pose](t) };
  const body = (bodies[pose] || bodies.walk)(t);
  return {
    family: 'body',
    points: joints.map(id => body[id]),
    edges: bones.map(([a, b]) => [joints.indexOf(a), joints.indexOf(b)]),
    prop: body.prop,
    ball: body.ball
  };
};

// Draws one frame. `memory` carries the last points so a new pose eases in.
export const drawFigure = (canvas, { pose, time, colors, memory, snap }) => {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w) return;
  const ratio = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const g = canvas.getContext('2d');
  const k = Math.min(w / 100, h / 130);
  const { family, points, edges, prop, ball } = frameOf(pose, time);

  if (snap || memory.family !== family) memory.points = points.map(p => [...p]);
  else memory.points.forEach((p, i) => { p[0] += (points[i][0] - p[0]) * 0.22; p[1] += (points[i][1] - p[1]) * 0.22; });
  memory.family = family;
  const shown = memory.points;

  const line = (a, b) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  const dot = (p, r) => { g.beginPath(); g.arc(p[0], p[1], r, 0, Math.PI * 2); g.fill(); };

  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, w, h);
  g.translate((w - 100 * k) / 2, (h - 130 * k) / 2);
  g.scale(k, k);
  g.lineCap = 'round';

  // Floor
  g.strokeStyle = colors.accent2;
  g.globalAlpha = 0.18;
  g.lineWidth = 0.5;
  for (let y = 119; y <= 129; y += 5) line([4, y], [96, y]);

  // Skeleton
  g.globalAlpha = 1;
  g.lineWidth = 1.6;
  edges.forEach(([a, b]) => line(shown[a], shown[b]));
  g.fillStyle = g.strokeStyle = colors.accent;
  shown.forEach(p => dot(p, 2));
  if (family === 'body') { g.beginPath(); g.arc(shown[0][0], shown[0][1], 8, 0, Math.PI * 2); g.stroke(); }
  if (prop) line(prop[0], prop[1]);
  if (ball) {
    dot(ball, 4);
    g.lineWidth = 0.7;
    g.strokeRect(ball[0] - 7, ball[1] - 7, 14, 14);
  }
  if (pose === 'guitar') {
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(58, 64, 13, 9, 0.5, 0, Math.PI * 2);
    g.moveTo(48, 58);
    g.lineTo(20, 38);
    g.stroke();
  }

  // Tracking box around the keypoints
  const xs = shown.map(p => p[0]);
  const ys = shown.map(p => p[1]);
  const x0 = Math.min(...xs) - 7;
  const y0 = Math.min(...ys) - 10;
  const x1 = Math.max(...xs) + 7;
  const y1 = Math.max(...ys) + 5;
  const c = 8;
  g.lineWidth = 0.8;
  g.globalAlpha = 0.8;
  [[x0, y0, c, c], [x1, y0, -c, c], [x0, y1, c, -c], [x1, y1, -c, -c]].forEach(([x, y, a, b]) => {
    g.beginPath();
    g.moveTo(x + a, y);
    g.lineTo(x, y);
    g.lineTo(x, y + b);
    g.stroke();
  });
  g.globalAlpha = 1;
};
