import React, { useEffect, useRef } from 'react';
import { useTheme } from 'styled-components';
import { drawFigure } from './poses';

// Decorative: the overview beside it names what is being tracked.
const TrackedFigure = ({ pose, className }) => {
  const { accent, accent2 } = useTheme();
  const ref = useRef(null);
  const memory = useRef({});

  useEffect(() => {
    const canvas = ref.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = ms => drawFigure(canvas, {
      pose,
      time: still ? 0.45 : ms / 1000,
      colors: { accent, accent2 },
      memory: memory.current,
      snap: still
    });
    if (still) {
      const redraw = () => draw(0);
      redraw();
      window.addEventListener('resize', redraw);
      return () => window.removeEventListener('resize', redraw);
    }
    let frame;
    const tick = ms => {
      draw(ms);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [pose, accent, accent2]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
};

export default TrackedFigure;
