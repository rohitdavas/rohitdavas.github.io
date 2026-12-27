import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { Panel, mono } from '../ui';
import { shortTitle, surname, stars } from './text';

const limit = 12; // the input layer stays this tall however long the list gets

const outputs = [
  { label: 'reading', holds: b => b.open },
  { label: '★★★★★', holds: b => !b.open && b.stars === 5 },
  { label: '★★★★', holds: b => !b.open && b.stars === 4 },
  { label: 'read', holds: b => !b.open && b.stars < 4 }
];

const flow = keyframes`
  to { stroke-dashoffset: -100; }
`;

const Net = styled(Panel)`
  margin-top: 1.5rem;
  padding: 1rem 0.5rem;

  svg { display: block; width: 100%; }
  text { font: 12px ${mono}; fill: ${({ theme }) => theme.textSecondary}; }
  .edge { fill: none; stroke: ${({ theme }) => theme.accent}; stroke-opacity: 0.28; stroke-width: 1.5; }
  .signal { fill: none; stroke: ${({ theme }) => theme.accent2}; stroke-width: 3; stroke-dasharray: 4 96; opacity: 0; }
  .input { fill: ${({ theme }) => theme.accent}; }
  .output { fill: ${({ theme }) => theme.card}; stroke: ${({ theme }) => theme.accent2}; stroke-width: 2.5; }
  .node { cursor: pointer; outline: none; }
  .node:focus-visible circle { stroke: ${({ theme }) => theme.heading}; stroke-width: 4; }
  .node.lit text { fill: ${({ theme }) => theme.heading}; }
  .lit .edge { stroke-opacity: 0.9; }
  .dim { opacity: 0.1; }

  @media (prefers-reduced-motion: no-preference) {
    .signal { opacity: 1; animation: ${flow} 3.5s linear infinite; }
  }
`;

const Readout = styled.p`
  min-height: 3.4em;
  padding-top: 0.5rem;
  text-align: center;
  font: 13px ${mono};
  color: ${({ theme }) => theme.accent};
`;

const List = styled.ul`
  list-style: none;
  columns: 2 300px;
  column-gap: 28px;

  li { break-inside: avoid; border-bottom: 1px solid ${({ theme }) => theme.border}; padding: 7px 0; font-size: 0.9rem; color: ${({ theme }) => theme.heading}; }
  small { display: block; font: 11px ${mono}; color: ${({ theme }) => theme.textSecondary}; }
`;

// The drawing is laid out in real pixels, so labels stay 12px at any width.
const useWidth = () => {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
};

const ForwardPass = ({ books }) => {
  const [ref, width] = useWidth();
  const [pick, setPick] = useState(null); // { author } or { verdict }
  const [all, setAll] = useState(false);

  const { names, count } = useMemo(() => {
    const count = {};
    books.forEach(b => { count[b.author] = (count[b.author] || 0) + 1; });
    return { count, names: Object.keys(count).sort((a, b) => count[b] - count[a]) };
  }, [books]);

  // "+1 more" would take the same row as the author, so only fold two or more
  const folded = !all && names.length > limit + 1;
  const shown = folded ? names.slice(0, limit) : names;
  const rows = shown.length + (folded ? 1 : 0);
  const height = Math.max(420, rows * 32);
  const left = Math.min(190, width * 0.38);
  const right = width - Math.min(100, width * 0.24);
  const mid = (left + right) / 2;
  const inputY = i => ((i + 0.5) * height) / rows;
  const outputY = i => ((i + 0.5) * height) / outputs.length;

  const holds = book => !pick || (pick.author ? book.author === pick.author : outputs[pick.verdict].holds(book));
  const list = pick ? books.filter(holds) : [];

  const choose = next => ({
    tabIndex: 0,
    role: 'button',
    onPointerEnter: () => setPick(next),
    onFocus: () => setPick(next),
    onClick: () => setPick(next)
  });
  const open = () => setAll(true);

  return (
    <>
      <Net>
        <div ref={ref}>
          {width > 0 && (
            <svg viewBox={`0 0 ${width} ${height}`} height={height} role="group" aria-label="Network: authors as inputs, ratings as outputs, one connection for each book">
              {books.map((book, k) => {
                const at = shown.indexOf(book.author);
                const y1 = inputY(at < 0 ? rows - 1 : at);
                const y2 = outputY(outputs.findIndex(o => o.holds(book)));
                const d = `M${left} ${y1}C${mid} ${y1} ${mid} ${y2} ${right} ${y2}`;
                return (
                  <g key={book.title} className={pick ? (holds(book) ? 'lit' : 'dim') : ''}>
                    <path className="edge" d={d} />
                    <path className="signal" d={d} pathLength="100" style={{ animationDelay: `${-((k * 0.37) % 3.5)}s` }} />
                  </g>
                );
              })}
              {shown.map((name, i) => (
                <g key={name} className={`node ${pick?.author === name ? 'lit' : ''}`} aria-label={`${name}, ${count[name]} books`} {...choose({ author: name })}>
                  <circle className="input" cx={left} cy={inputY(i)} r={4 + Math.min(8, count[name])} />
                  <text x={left - 18} y={inputY(i) + 4} textAnchor="end">{width < 560 ? surname(name) : name}</text>
                </g>
              ))}
              {folded && (
                <g className="node" role="button" tabIndex={0} onClick={open} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}>
                  <circle className="input" cx={left} cy={inputY(rows - 1)} r="5" />
                  <text x={left - 18} y={inputY(rows - 1) + 4} textAnchor="end">+{names.length - limit} more</text>
                </g>
              )}
              {outputs.map((output, i) => (
                <g key={output.label} className={`node ${pick?.verdict === i ? 'lit' : ''}`} aria-label={`${output.label}, ${books.filter(output.holds).length} books`} {...choose({ verdict: i })}>
                  <circle className="output" cx={right} cy={outputY(i)} r="14" />
                  <text x={right + 22} y={outputY(i) - 2}>{output.label}</text>
                  <text x={right + 22} y={outputY(i) + 14}>{books.filter(output.holds).length}</text>
                </g>
              ))}
            </svg>
          )}
        </div>
        <Readout aria-live="polite">
          {pick ? `${pick.author || outputs[pick.verdict].label} · ${list.length}` : 'touch an author or a rating to list the books'}
        </Readout>
      </Net>
      {pick && (
        <Panel>
          <List>
            {list.map(book => (
              <li key={book.title} title={book.title}>
                {shortTitle(book.title, 60)}
                <small>{book.author} · {book.open ? 'reading' : stars(book) || 'read'}</small>
              </li>
            ))}
          </List>
        </Panel>
      )}
    </>
  );
};

export default ForwardPass;
