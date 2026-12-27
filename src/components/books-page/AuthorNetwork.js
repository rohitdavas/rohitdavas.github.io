import React, { useEffect, useMemo, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { Panel, mono } from '../ui';
import { shortTitle, surname, stars } from './text';

const inner = 172; // authors
const outer = 300; // books

const pulse = keyframes`
  to { stroke-dashoffset: -100; }
`;

const Frame = styled(Panel)`
  padding: 0.5rem;
  margin-top: 1.5rem;

  svg { display: block; width: 100%; max-width: 860px; margin: 0 auto; }
  text { font: 15px ${mono}; fill: ${({ theme }) => theme.textSecondary}; }
  .edge { fill: none; stroke: ${({ theme }) => theme.accent}; stroke-opacity: 0.25; }
  .signal { fill: none; stroke: ${({ theme }) => theme.accent2}; stroke-width: 2.5; stroke-dasharray: 5 95; opacity: 0; }
  .ring { fill: none; stroke: ${({ theme }) => theme.border}; stroke-dasharray: 2 6; }
  .author { fill: ${({ theme }) => theme.accent}; }
  .book { fill: ${({ theme }) => theme.card}; stroke: ${({ theme }) => theme.accent2}; stroke-width: 2.5; }
  .read .book { fill: ${({ theme }) => theme.accent2}; }
  .node { cursor: pointer; outline: none; transition: opacity 0.25s; }
  .node:focus-visible circle { stroke: ${({ theme }) => theme.heading}; stroke-width: 4; }
  .dim { opacity: 0.25; }
  .lit text { fill: ${({ theme }) => theme.heading}; }
  .edge.lit { stroke-opacity: 1; stroke-width: 2; }
  .box { fill: none; stroke: ${({ theme }) => theme.accent}; stroke-width: 2; }
  .count { font-size: 42px; font-weight: 700; fill: ${({ theme }) => theme.heading}; }

  @media (prefers-reduced-motion: no-preference) {
    .signal { opacity: 0.8; animation: ${pulse} 4s linear infinite; }
    .signal.dim { opacity: 0; }
  }

  /* labels are too small to read on a phone: tap a node instead */
  @media (max-width: 640px) {
    .label { display: none; }
    .book { r: 15px; }
    .count { font-size: 56px; }
    text { font-size: 26px; }
  }
`;

const Readout = styled.p`
  min-height: 3.4em;
  text-align: center;
  font: 13px ${mono};
  color: ${({ theme }) => theme.accent};
`;

const point = (radius, angle) => [radius * Math.cos(angle), radius * Math.sin(angle)];

// Without labels (narrow screens) the rings can fill the frame.
const narrow = '(max-width: 640px)';
const useNarrow = () => {
  const [matches, setMatches] = useState(() => window.matchMedia(narrow).matches);
  useEffect(() => {
    const query = window.matchMedia(narrow);
    const update = () => setMatches(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return matches;
};

// Books sit on the outer ring, grouped by author; each author sits inside, facing their books.
const layout = books => {
  const names = [...new Set(books.map(b => b.author))];
  const ordered = names.flatMap(name => books.filter(b => b.author === name));
  const step = (Math.PI * 2) / Math.max(1, ordered.length);
  const nodes = ordered.map((book, i) => ({ ...book, angle: i * step - Math.PI / 2 }));
  const authors = names.map(name => {
    const own = nodes.filter(n => n.author === name);
    return { name, own, angle: own.reduce((sum, n) => sum + n.angle, 0) / own.length };
  });
  return { nodes, authors };
};

// Text runs outward along the spoke, flipped on the left so it is never upside down.
const Spoke = ({ angle, radius, outward = false, children }) => {
  const left = Math.cos(angle) < -0.001;
  const degrees = (angle * 180) / Math.PI;
  return (
    <text
      className="label"
      transform={`rotate(${left ? degrees + 180 : degrees}) translate(${left ? -radius : radius} 0)`}
      textAnchor={left === outward ? 'end' : 'start'}
      dominantBaseline="middle"
    >
      {children}
    </text>
  );
};

const AuthorNetwork = ({ books }) => {
  const { nodes, authors } = useMemo(() => layout(books), [books]);
  const [pick, setPick] = useState(null); // { author, title? }
  const small = useNarrow();

  const state = name => (!pick ? '' : pick.author === name ? 'lit' : 'dim');
  const choose = (author, title) => ({
    tabIndex: 0,
    onPointerEnter: () => setPick({ author, title }),
    onFocus: () => setPick({ author, title }),
    onClick: () => setPick({ author, title })
  });

  const picked = pick && nodes.filter(n => n.author === pick.author);
  const book = pick?.title && nodes.find(n => n.title === pick.title);

  return (
    <Frame>
      <svg viewBox={small ? '-330 -330 660 660' : '-500 -500 1000 1000'} role="group" aria-label="Network: authors inside, their books around them" onPointerLeave={() => setPick(null)}>
        <circle className="ring" r={inner} />
        <circle className="ring" r={outer} />
        {authors.map(a => a.own.map(n => {
          const [x1, y1] = point(inner, a.angle);
          const [x2, y2] = point(outer, n.angle);
          const [c1x, c1y] = point((inner + outer) / 2, a.angle);
          const [c2x, c2y] = point((inner + outer) / 2, n.angle);
          const d = `M${x1} ${y1}C${c1x} ${c1y} ${c2x} ${c2y} ${x2} ${y2}`;
          return (
            <g key={n.title}>
              <path className={`edge ${state(a.name)}`} d={d} />
              <path className={`signal ${state(a.name)}`} d={d} pathLength="100" style={{ animationDelay: `${-((n.angle + 2) % 4)}s` }} />
            </g>
          );
        }))}
        {authors.map(a => {
          const [x, y] = point(inner, a.angle);
          return (
            <g key={a.name} className={`node ${state(a.name)}`} role="button" aria-label={`${a.name}, ${a.own.length} on the shelf`} {...choose(a.name)}>
              <circle className="author" cx={x} cy={y} r={4 + a.own.length * 2} />
              <Spoke angle={a.angle} radius={inner - 14 - a.own.length * 2}>{surname(a.name)}</Spoke>
            </g>
          );
        })}
        {nodes.map(n => {
          const [x, y] = point(outer, n.angle);
          return (
            <g key={n.title} className={`node ${n.open ? '' : 'read'} ${state(n.author)}`} role="button" aria-label={`${n.title}, ${n.author}`} {...choose(n.author, n.title)}>
              <circle className="book" cx={x} cy={y} r="10" />
              {pick?.title === n.title && <rect className="box" x={x - 18} y={y - 18} width="36" height="36" />}
              <Spoke angle={n.angle} radius={outer + 20} outward>{shortTitle(n.title, 19)}</Spoke>
            </g>
          );
        })}
        <text className="count" textAnchor="middle" y="4">{books.length}</text>
        <text textAnchor="middle" y="30">books</text>
      </svg>
      <Readout aria-live="polite">
        {book && `${book.title} · ${book.author} · ${book.open ? 'reading' : 'read'} ${stars(book)}`}
        {!book && picked && `${pick.author} · ${picked.map(n => shortTitle(n.title, 40)).join(', ')}`}
        {!pick && 'touch a node · authors inside, books outside · filled = read'}
      </Readout>
    </Frame>
  );
};

export default AuthorNetwork;
