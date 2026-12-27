import React, { useEffect, useMemo, useRef } from 'react';
import styled, { useTheme } from 'styled-components';
import funSkits from './skits/skits';
import buildSkits from './skits/projectSkits';
import createMotion from './skits/motion';
import openSource from '../data/open-source.json';
import homeContent from '../data/home-content.json';

const Canvas = styled.canvas`
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
`;

const random = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const line = (g, from, to, color) => {
  g.strokeStyle = color;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(...from);
  g.lineTo(...to);
  g.stroke();
};

// Each theme's own layer, drawn behind the skeletons.
const layers = {
  // A drifting neural graph.
  current(g, w, h, t, { theme, nodes }) {
    const points = nodes.map(n => [
      (((n.x + n.vx * t) % 1) + 1) % 1 * w,
      (((n.y + n.vy * t - window.scrollY * 0.00012) % 1) + 1) % 1 * h
    ]);
    points.forEach((a, i) => {
      for (let j = i + 1; j < points.length; j++) {
        const distance = Math.hypot(a[0] - points[j][0], a[1] - points[j][1]);
        if (distance < 130) {
          g.globalAlpha = (1 - distance / 130) * 0.2;
          line(g, a, points[j], theme.accent);
        }
      }
      g.globalAlpha = 0.3;
      g.fillStyle = theme.accent;
      g.beginPath();
      g.arc(a[0], a[1], 1.8, 0, Math.PI * 2);
      g.fill();
    });
  },
  // A studio floor with four cameras following the nearest head.
  volume(g, w, h, t, { theme, motion }) {
    const camera = motion.camera(w, h);
    const at = (x, z) => motion.project(camera, [x, 0, z]);
    g.globalAlpha = 0.2;
    for (let x = -24; x <= 24; x += 1.5) line(g, at(x, 1.6), at(x, 40), theme.accent2);
    for (let i = 0; i < 22; i++) {
      const z = 1.6 + ((i * 1.5 - t * 0.5) % 33 + 33) % 33;
      line(g, at(-24, z), at(24, z), theme.accent2);
    }
    [[24, 90], [w - 24, 90], [24, h - 60], [w - 24, h - 60]].forEach((c, i) => {
      if (motion.lead) {
        g.globalAlpha = 0.22;
        line(g, c, motion.lead, theme.accent);
      }
      g.globalAlpha = 0.7;
      g.strokeStyle = g.fillStyle = theme.accent;
      g.strokeRect(c[0] - 9, c[1] - 7, 18, 14);
      g.font = `10px ${theme.monoFont}`;
      g.fillText(`cam_${i + 1}`, i % 2 ? c[0] - 36 : c[0] - 8, c[1] + 22);
    });
    if (motion.lead) {
      g.globalAlpha = 0.7;
      g.strokeStyle = theme.accent;
      g.strokeRect(motion.lead[0] - 14, motion.lead[1] - 14, 28, 28);
    }
  },
  // Dotted paper.
  chrono(g, w, h, t, { theme }) {
    g.globalAlpha = 0.16;
    g.fillStyle = theme.heading;
    for (let x = 14; x < w; x += 28) {
      for (let y = 14; y < h; y += 28) g.fillRect(x, y, 1.5, 1.5);
    }
  }
};

// Skeletons play short skits behind the page, one per project among them.
// A click on empty space makes them all jump.
const AiBackground = () => {
  const theme = useTheme();
  const ref = useRef(null);
  // One skit per project comes from the data, so new projects appear by themselves.
  const motion = useMemo(() => createMotion(
    buildSkits(funSkits(), [...openSource.featured, ...openSource.more], homeContent.skills)
  ), []);
  const nodes = useMemo(() => Array.from(
    { length: Math.min(80, Math.floor(window.innerWidth / 16)) },
    (_, i) => ({ x: random(i, 1), y: random(i, 2), vx: (random(i, 3) - 0.5) * 0.012, vy: (random(i, 4) - 0.5) * 0.012 })
  ), []);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const jump = e => {
      if (!e.target.closest('a, button, input, textarea, canvas, label')) motion.jump();
    };
    window.addEventListener('pointerdown', jump);
    let frame;

    const tick = ms => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ratio = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, w, h);
      const t = still ? 8 : ms / 1000;
      layers[theme.id](g, w, h, t, { theme, motion, nodes });
      g.globalAlpha = 1;
      motion.draw(g, w, h, t, {
        head: theme.heading,
        accent: theme.accent,
        accent2: theme.accent2,
        strength: theme.walkers,
        bg: theme.primary,
        mono: theme.monoFont
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointerdown', jump);
    };
  }, [theme, motion, nodes]);

  return <Canvas ref={ref} aria-hidden="true" />;
};

export default AiBackground;
