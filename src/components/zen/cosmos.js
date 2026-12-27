// The journey inside the breathing circle: from the universe down to an ant.
// Every scene draws in a square from -1 to 1, clipped to a circle. `t` is in seconds.
const TAU = Math.PI * 2;
const rnd = (i, k = 1) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const disc = (g, x, y, r, fill) => {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};

const glow = (g, x, y, r, inner, outer = 'rgba(0,0,0,0)') => {
  const shade = g.createRadialGradient(x, y, 0, x, y, r);
  shade.addColorStop(0, inner);
  shade.addColorStop(1, outer);
  disc(g, x, y, r, shade);
};

const sky = (g, t, count = 90) => {
  g.fillStyle = '#0a1220';
  g.fillRect(-1, -1, 2, 2);
  for (let i = 0; i < count; i++) {
    g.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 0.4 + i));
    disc(g, rnd(i, 2) * 2 - 1, rnd(i, 3) * 2 - 1, 0.004 + rnd(i, 4) * 0.006, '#e6f4ee');
  }
  g.globalAlpha = 1;
};

// A lit ball with its details painted inside it and the night side shaded over them.
const planet = (g, t, r, colors, details) => {
  const shade = g.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r);
  colors.forEach((c, i) => shade.addColorStop(i / (colors.length - 1), c));
  disc(g, 0, 0, r, shade);
  g.save();
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.clip();
  if (details) details(g, t, r);
  glow(g, -r * 0.5, -r * 0.5, r * 2, 'rgba(0,0,0,0)', 'rgba(4,8,16,0.75)');
  g.restore();
};

// Spots drift sideways, so the planet seems to turn.
const spots = (count, color, size, seed = 1) => (g, t, r) => {
  for (let i = 0; i < count; i++) {
    const x = (((rnd(i, seed) * 4 + t * 0.06) % 4) - 2) * r;
    const y = (rnd(i, seed + 1) * 2 - 1) * r * 0.9;
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, r * size * (0.4 + rnd(i, seed + 2)), r * size * (0.25 + rnd(i, seed + 3) * 0.5), rnd(i, seed + 4), 0, TAU);
    g.fill();
  }
};

const bands = colors => (g, t, r) => {
  colors.forEach((c, i) => {
    g.fillStyle = c;
    const y = -r + (i + 0.5) * (2 * r / colors.length);
    g.beginPath();
    g.ellipse(Math.sin(t * 0.3 + i) * r * 0.05, y, r * 1.3, r / colors.length * 0.7, 0, 0, TAU);
    g.fill();
  });
};

const ring = (g, r, from, to) => {
  [[1.95, 0.09, '#d9c9a366'], [1.7, 0.13, '#e8d9b5aa'], [1.45, 0.07, '#bfae8877']].forEach(([size, width, color]) => {
    g.strokeStyle = color;
    g.lineWidth = r * width;
    g.beginPath();
    g.ellipse(0, 0, r * size, r * size * 0.3, -0.25, from, to);
    g.stroke();
  });
};

const universe = (g, t) => {
  sky(g, t, 60);
  // Threads of galaxies.
  const points = Array.from({ length: 70 }, (_, i) => {
    const a = rnd(i, 7) * TAU + t * 0.015;
    const d = Math.sqrt(rnd(i, 8));
    return [Math.cos(a) * d, Math.sin(a) * d];
  });
  g.lineWidth = 0.004;
  points.forEach((a, i) => {
    points.slice(i + 1).forEach(b => {
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d < 0.3) {
        g.globalAlpha = 1 - d / 0.3;
        g.strokeStyle = '#8f9fe0';
        g.beginPath();
        g.moveTo(...a);
        g.lineTo(...b);
        g.stroke();
      }
    });
    g.globalAlpha = 1;
    glow(g, a[0], a[1], 0.02 + rnd(i, 9) * 0.04, ['#e6f4eecc', '#b9a6ffcc', '#9fd3c4cc'][i % 3]);
  });
};

const galaxy = (g, t) => {
  sky(g, t);
  g.save();
  g.scale(1, 0.62);
  g.rotate(t * 0.07);
  glow(g, 0, 0, 0.9, 'rgba(150,160,230,0.35)');
  for (let i = 0; i < 520; i++) {
    const d = 0.05 + rnd(i, 11) * 0.85;
    const a = (i % 3) * TAU / 3 + d * 4.5 + (rnd(i, 12) - 0.5) * 0.7;
    g.globalAlpha = 1 - d * 0.6;
    disc(g, Math.cos(a) * d, Math.sin(a) * d, 0.006 + rnd(i, 13) * 0.009, i % 4 ? '#dfe6ff' : '#9fd3c4');
  }
  g.globalAlpha = 1;
  glow(g, 0, 0, 0.28, '#fff3d6');
  g.restore();
};

const system = (g, t) => {
  sky(g, t);
  g.save();
  g.scale(1, 0.55);
  glow(g, 0, 0, 0.2, '#ffd98a');
  disc(g, 0, 0, 0.075, '#ffe9b0');
  ['#a89f95', '#e3c38c', '#5da9e9', '#c9694b', '#d6b48a', '#e0cfa0', '#9fd8dc', '#5a7fd6'].forEach((color, i) => {
    const d = 0.17 + i * 0.11;
    const a = rnd(i, 21) * TAU + t * 0.5 / (1 + i * 0.6);
    g.strokeStyle = '#a9d6c930';
    g.lineWidth = 0.005;
    g.beginPath();
    g.arc(0, 0, d, 0, TAU);
    g.stroke();
    disc(g, Math.cos(a) * d, Math.sin(a) * d, i === 4 || i === 5 ? 0.04 : 0.024, color);
  });
  g.restore();
};

const world = (r, colors, details) => (g, t) => {
  sky(g, t);
  planet(g, t, r, colors, details);
};

const saturn = (g, t) => {
  sky(g, t);
  ring(g, 0.45, Math.PI, TAU);
  planet(g, t, 0.45, ['#f3e2bb', '#d8bd86', '#8f7750'], bands(['#cbb07a55', '#f3e6c455', '#b8996255', '#ead9ae55', '#a98d5a55']));
  ring(g, 0.45, 0, Math.PI);
};

const earth = (g, t) => {
  sky(g, t);
  glow(g, 0, 0, 0.82, 'rgba(120,190,255,0.55)');
  planet(g, t, 0.66, ['#8fd0f5', '#3b86c4', '#16406e'], (c, time, r) => {
    spots(14, '#5f9e6e', 0.2, 31)(c, time, r);
    spots(18, '#ffffff55', 0.16, 41)(c, time * 1.6, r);
  });
};

// A person on a hill, very small under the whole sky.
const person = (g, x, y, h, color) => {
  g.strokeStyle = color;
  g.lineCap = 'round';
  g.lineWidth = h * 0.09;
  const line = (ax, ay, bx, by) => {
    g.beginPath();
    g.moveTo(x + ax * h, y + ay * h);
    g.lineTo(x + bx * h, y + by * h);
    g.stroke();
  };
  disc(g, x, y - h * 0.9, h * 0.11, color);
  line(0, -0.76, 0, -0.42);
  line(0, -0.42, -0.14, 0);
  line(0, -0.42, 0.14, 0);
  line(0, -0.72, -0.17, -0.45);
  line(0, -0.72, 0.17, -0.45);
};

const human = (g, t) => {
  sky(g, t, 260);
  g.save();
  g.rotate(-0.5);
  g.scale(1, 0.28);
  glow(g, 0, -0.9, 1.3, 'rgba(160,150,230,0.3)');
  g.restore();
  disc(g, 0, 1.9, 1.42, '#14302f');
  person(g, 0, 0.485, 0.16, '#e6f4ee');
};

const ant = (g, t) => {
  sky(g, t, 120);
  g.fillStyle = '#1b3a35';
  g.fillRect(-1, 0.5, 2, 0.5);
  // Two feet and legs, rising far above the ant.
  g.strokeStyle = '#35585a';
  g.lineCap = 'round';
  g.lineWidth = 0.2;
  [[-0.62, -0.42], [-0.12, -0.3]].forEach(([foot, top]) => {
    g.beginPath();
    g.moveTo(top, -1.2);
    g.lineTo(foot, 0.4);
    g.lineTo(foot + 0.16, 0.4);
    g.stroke();
  });
  // The ant.
  const x = 0.52 - (t % 8) * 0.012;
  const y = 0.47;
  g.strokeStyle = '#f0c9a0';
  g.lineWidth = 0.008;
  [-0.035, 0, 0.035].forEach((leg, i) => {
    const step = Math.sin(t * 6 + i * 2) * 0.012;
    g.beginPath();
    g.moveTo(x + leg * 0.4, y - 0.01);
    g.lineTo(x + leg + step, y + 0.035);
    g.stroke();
  });
  g.beginPath();
  g.moveTo(x - 0.06, y - 0.025);
  g.lineTo(x - 0.095, y - 0.06);
  g.stroke();
  disc(g, x - 0.05, y - 0.012, 0.022, '#f0c9a0');
  disc(g, x, y - 0.008, 0.018, '#f0c9a0');
  disc(g, x + 0.05, y - 0.014, 0.03, '#f0c9a0');
  glow(g, x, y, 0.16, 'rgba(240,201,160,0.25)');
};

// Seconds add up to 80, the length of the whole sitting.
export const scenes = [
  { seconds: 8, caption: 'The universe · 93 billion light years that we can see', draw: universe },
  { seconds: 8, caption: 'One galaxy, the Milky Way · 100,000 light years across', draw: galaxy },
  { seconds: 8, caption: 'One star and its planets · our solar system', draw: system },
  { seconds: 5, caption: 'Neptune', draw: world(0.55, ['#9db8ff', '#4a6fd4', '#1d2f70'], bands(['#ffffff10', '#1d2f7055', '#ffffff18', '#1d2f7033'])) },
  { seconds: 5, caption: 'Uranus', draw: world(0.55, ['#d6f6f4', '#8fcfd3', '#3d7882']) },
  { seconds: 5, caption: 'Saturn', draw: saturn },
  { seconds: 5, caption: 'Jupiter · 11 Earths wide', draw: world(0.72, ['#f2e0c4', '#cfa57a', '#7d5a3d'], (g, t, r) => {
    bands(['#a4704d66', '#efe0c455', '#a4704d88', '#efe0c433', '#a4704d88', '#efe0c455', '#8a5c4066'])(g, t, r);
    disc(g, r * 0.3, r * 0.34, r * 0.14, '#b5533c');
  }) },
  { seconds: 5, caption: 'Mars', draw: world(0.42, ['#f0a27a', '#c2603f', '#672c20'], spots(12, '#7d382766', 0.2, 51)) },
  { seconds: 5, caption: 'Mercury', draw: world(0.34, ['#d5cfc8', '#958d84', '#4b463f'], spots(26, '#5d564e88', 0.09, 61)) },
  { seconds: 5, caption: 'Venus', draw: world(0.55, ['#fbe9bd', '#dfb468', '#8b6530'], spots(10, '#fff3d044', 0.4, 71)) },
  { seconds: 8, caption: 'Earth · home to everyone you know', draw: earth },
  { seconds: 7, caption: 'You · under all of this', draw: human },
  { seconds: 6, caption: 'And an ant, next to you', draw: ant }
];

const FADE = 1.4;

const paint = (g, scene, t, zoom, alpha) => {
  g.save();
  g.globalAlpha = 1;
  g.scale(zoom, zoom);
  // Scenes set their own transparency, so each is drawn apart and then faded in as a whole.
  if (alpha >= 1) {
    scene.draw(g, t);
  } else {
    const layer = document.createElement('canvas');
    layer.width = g.canvas.width;
    layer.height = g.canvas.height;
    const c = layer.getContext('2d');
    c.setTransform(g.getTransform());
    scene.draw(c, t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = alpha;
    g.drawImage(layer, 0, 0);
  }
  g.restore();
};

// Draws the moment `elapsed` seconds into the journey and returns its caption.
// We keep moving inwards: each scene grows, and the next one rises out of its middle.
export const drawJourney = (canvas, elapsed, still) => {
  let into = Math.max(0, elapsed);
  let i = 0;
  while (i < scenes.length - 1 && into >= scenes[i].seconds) into -= scenes[i++].seconds;
  const scene = scenes[i];
  const left = scene.seconds - into;
  const next = scenes[i + 1];
  const g = canvas.getContext('2d');
  const half = canvas.width / 2;
  g.setTransform(half, 0, 0, half, half, half);
  g.clearRect(-1, -1, 2, 2);
  paint(g, scene, elapsed, still ? 1 : 1 + 0.18 * Math.min(1, into / scene.seconds), 1);
  if (next && left < FADE) {
    const k = 1 - left / FADE;
    paint(g, next, elapsed, still ? 1 : 0.35 + 0.65 * k, k);
  }
  return next && left < FADE / 2 ? next.caption : scene.caption;
};
