import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { mono } from '../ui';
import { shortTitle, stars } from './text';

const Wrap = styled.div`
  max-width: 660px;
  margin: 1.5rem auto 0;
  overflow-x: clip;
  padding: 1rem 0 0;

  ul { list-style: none; position: relative; z-index: 1; }
  svg { display: block; width: 100%; height: 200px; overflow: visible; }
  line { stroke: ${({ theme }) => theme.accent}; stroke-width: 4; stroke-linecap: round; opacity: 0.75; }
  circle { fill: ${({ theme }) => theme.primary}; stroke: ${({ theme }) => theme.accent}; stroke-width: 3; }
  rect { fill: none; stroke: ${({ theme }) => theme.accent}; }
  .floor { height: 2px; margin-top: -5px; background: ${({ theme }) => theme.border}; }
`;

const Slab = styled.li`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  height: 28px;
  margin: 0 auto 3px;
  padding: 0 0.9rem;
  border: 1px ${({ $open }) => ($open ? 'dashed' : 'solid')} ${({ theme, $open }) => ($open ? theme.accent : theme.border)};
  border-radius: 4px;
  background: ${({ theme }) => theme.card};
  font: 12px ${mono};
  white-space: nowrap;
  will-change: transform;

  &::before, &::after {
    content: '';
    position: absolute;
    top: 50%;
    width: 9px;
    height: 9px;
    margin-top: -4.5px;
    border-radius: 50%;
    border: 2px solid ${({ theme }) => theme.accent};
    background: ${({ theme }) => theme.primary};
  }
  &::before { left: -5px; }
  &::after { right: -5px; }

  b { color: ${({ theme }) => theme.heading}; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  span { color: ${({ theme }) => theme.textSecondary}; }
  em { margin-left: auto; font-style: normal; color: ${({ theme }) => theme.accent}; }

  @media (max-width: 560px) {
    span { display: none; }
  }
`;

const bones = [
  ['head', 'neck'], ['neck', 'hip'], ['neck', 'le'], ['le', 'lh'], ['neck', 're'], ['re', 'rh'],
  ['hip', 'lk'], ['lk', 'lf'], ['hip', 'rk'], ['rk', 'rf']
];
const joints = ['head', 'neck', 'hip', 'le', 're', 'lh', 'rh', 'lk', 'rk', 'lf', 'rf'];

// Where the figure's joints are, given where its hands, hips and feet need to be.
const pose = (hands, body, step) => {
  const lift = side => Math.max(0, step * side) * 16;
  const lf = [body - 38 + Math.min(0, step) * 26, 190 - lift(-1)];
  const rf = [body + 38 + Math.max(0, step) * 26, 190 - lift(1)];
  const hip = [body, 128 + Math.abs(step) * 6];
  const neck = [(body + hands) / 2, 76];
  return {
    head: [neck[0] + (hands - body) * 0.5, 50],
    neck,
    hip,
    le: [neck[0] - 52, 52],
    re: [neck[0] + 52, 52],
    lh: [hands - 58, 2],
    rh: [hands + 58, 2],
    lk: [(hip[0] + lf[0]) / 2 - 10, (hip[1] + lf[1]) / 2],
    rk: [(hip[0] + rf[0]) / 2 + 10, (hip[1] + rf[1]) / 2],
    lf,
    rf
  };
};

// The pile bends more the higher it gets, while the figure shuffles to stay under it.
const useBalancing = (wrap, figure, count) => {
  useEffect(() => {
    const root = wrap.current;
    if (!root || !count) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slabs = [...root.querySelectorAll('li')].reverse(); // from the hands up
    const svg = figure.current;
    const lines = svg.querySelectorAll('line');
    const circles = svg.querySelectorAll('circle');
    const box = svg.querySelector('rect');
    let frame;
    let last;
    let time = 0;
    let effort = reduced ? 0 : 1; // eases to 0 while someone is reading the titles
    let calm = false;
    const still = () => { calm = true; };
    const go = () => { calm = false; };
    const list = root.querySelector('ul');
    list.addEventListener('pointerenter', still);
    list.addEventListener('pointerleave', go);

    const tick = ms => {
      const passed = Math.min(0.05, (ms - (last ?? ms)) / 1000);
      last = ms;
      effort += ((calm || reduced ? 0 : 1) - effort) * passed * 4;
      time += passed * effort;

      const width = root.clientWidth;
      const centre = width / 2;
      const lean = t => Math.sin(t * 1.7) * 0.72 + Math.sin(t * 0.69 + 1) * 0.28;
      const base = Math.min(18, width * 0.03) * lean(time) * effort;
      const height = count * 31;
      // a short pile tips less than a tall one
      const top = Math.min(48, width * 0.055, height * 0.06) * lean(time + 0.45) * effort;

      slabs.forEach((slab, i) => {
        const up = i / Math.max(1, count - 1);
        const x = base + top * up * up;
        const tilt = Math.atan((2 * top * up) / height);
        slab.style.transform = `translateX(${x.toFixed(2)}px) rotate(${tilt.toFixed(4)}rad)`;
      });

      // the body arrives late, always catching up
      const chase = lean(time - 0.5) * effort;
      const p = pose(centre + base, centre + chase * Math.min(34, width * 0.06), Math.sin(time * 3.4) * 0.5 * effort + chase * 0.5);
      bones.forEach(([a, b], i) => {
        const line = lines[i];
        line.setAttribute('x1', p[a][0]);
        line.setAttribute('y1', p[a][1]);
        line.setAttribute('x2', p[b][0]);
        line.setAttribute('y2', p[b][1]);
      });
      joints.forEach((name, i) => {
        circles[i].setAttribute('cx', p[name][0]);
        circles[i].setAttribute('cy', p[name][1]);
      });
      box.setAttribute('x', p.head[0] - 22);
      box.setAttribute('y', p.head[1] - 22);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      list.removeEventListener('pointerenter', still);
      list.removeEventListener('pointerleave', go);
    };
  }, [wrap, figure, count]);
};

const CarriedStack = ({ books }) => {
  const wrap = useRef(null);
  const figure = useRef(null);
  useBalancing(wrap, figure, books.length);
  const rest = pose(330, 330, 0);

  return (
    <Wrap ref={wrap}>
      <ul>
        {books.map((book, i) => (
          <Slab
            key={book.title}
            $open={book.open}
            title={`${book.title}, ${book.author}`}
            style={{ width: `${72 + ((book.title.length * 7 + i) % 17)}%` }}
          >
            <b>{shortTitle(book.title, 48)}</b>
            <span>{book.author}</span>
            <em>{book.open ? 'reading' : stars(book)}</em>
          </Slab>
        ))}
      </ul>
      <svg ref={figure} aria-hidden="true">
        {bones.map(([a, b]) => <line key={a + b} x1={rest[a][0]} y1={rest[a][1]} x2={rest[b][0]} y2={rest[b][1]} />)}
        {joints.map(name => <circle key={name} cx={rest[name][0]} cy={rest[name][1]} r={name === 'head' ? 15 : 5} />)}
        <rect x={rest.head[0] - 22} y={rest.head[1] - 22} width="44" height="44" />
      </svg>
      <div className="floor" />
    </Wrap>
  );
};

export default CarriedStack;
