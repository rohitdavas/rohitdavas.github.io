import React, { useEffect, useRef } from 'react';
import styled, { useTheme } from 'styled-components';

const Canvas = styled.canvas`
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
`;

const randomNode = () => ({
  x: Math.random(),
  y: Math.random(),
  vx: (Math.random() - 0.5) * 0.0002,
  vy: (Math.random() - 0.5) * 0.0002
});

// A drifting neural graph. It shifts with scrolling, reaches for the pointer,
// grows as the visitor moves through the site, and now and then "detects" a node.
const AiBackground = ({ path }) => {
  const { accent } = useTheme();
  const ref = useRef(null);
  const nodes = useRef(null);
  if (!nodes.current) {
    nodes.current = Array.from({ length: Math.min(90, Math.floor(window.innerWidth / 14)) }, randomNode);
  }

  useEffect(() => {
    if (nodes.current.length < 130) nodes.current.push(...Array.from({ length: 4 }, randomNode));
  }, [path]);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = { x: -999, y: -999 };
    const move = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
    window.addEventListener('pointermove', move);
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
      const shift = still ? 0 : window.scrollY * 0.00012;
      const points = nodes.current.map(n => {
        if (!still) {
          n.x = (n.x + n.vx + 1) % 1;
          n.y = (n.y + n.vy + 1) % 1;
        }
        return [n.x * w, (((n.y - shift) % 1) + 1) % 1 * h];
      });

      g.strokeStyle = g.fillStyle = accent;
      g.lineWidth = 1;
      points.forEach((a, i) => {
        points.slice(i + 1).concat([[mouse.x, mouse.y]]).forEach(b => {
          const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
          if (distance < 130) {
            g.globalAlpha = (1 - distance / 130) * 0.2;
            g.beginPath();
            g.moveTo(...a);
            g.lineTo(...b);
            g.stroke();
          }
        });
        g.globalAlpha = 0.3;
        g.beginPath();
        g.arc(a[0], a[1], 1.8, 0, Math.PI * 2);
        g.fill();
      });

      const turn = still ? 0 : Math.floor(ms / 2600);
      g.globalAlpha = 0.35;
      g.font = '10px ui-monospace, monospace';
      [0, 1, 2].forEach(k => {
        const i = (turn * 7 + k * 29) % points.length;
        const [x, y] = points[i];
        g.strokeRect(x - 16, y - 16, 32, 32);
        g.fillText(`node_${i} ${(0.9 + (i % 9) / 100).toFixed(2)}`, x - 16, y - 21);
      });
      g.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
    };
  }, [accent]);

  return <Canvas ref={ref} aria-hidden="true" />;
};

export default AiBackground;
