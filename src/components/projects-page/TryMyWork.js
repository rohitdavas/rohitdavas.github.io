// Cards hanging from a hub, one dot per piece of work. A card opens everything inside it.
import React, { useLayoutEffect, useRef, useState } from 'react';
import styled, { keyframes, useTheme } from 'styled-components';
import { Panel, Pill, mono } from '../ui';
import ProjectArt from '../ProjectArt';
import Rows from './Rows';
import { cards, rowFor } from './work';

const sway = keyframes`
  from { transform: rotate(-1.6deg); }
  to { transform: rotate(1.6deg); }
`;
const flow = keyframes`to { stroke-dashoffset: -24; }`;
const blink = keyframes`from { opacity: 0.3; }`;

const Heading = styled.div`
  text-align: center;

  p { color: ${({ theme }) => theme.textSecondary}; }
`;

const Top = styled.div`
  position: relative;
  height: 74px;
  margin-top: 1rem;

  span {
    position: absolute;
    top: 0;
    left: 50%;
    translate: -50% 0;
    z-index: 1;
    font: 12px ${mono};
    white-space: nowrap;
    padding: 0.2rem 0.9rem;
    border-radius: 20px;
    border: 1px solid ${({ theme }) => theme.accent};
    background: ${({ theme }) => theme.primary};
  }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  path { stroke: ${({ theme }) => theme.accent}; stroke-width: 1.5; fill: none; opacity: 0.4; stroke-dasharray: 5 7; }
  @media (prefers-reduced-motion: no-preference) {
    path { animation: ${flow} 1.6s linear infinite; }
  }
  @media (max-width: 1024px) {
    height: 42px;
    svg { display: none; }
  }
`;

const Rail = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 1rem;
  align-items: start;
  padding-bottom: 0.75rem;
  border-top: 2px solid ${({ theme }) => theme.border};

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
`;

const Hanger = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  transform-origin: top center;

  > i {
    width: 2px;
    height: ${({ $length }) => $length}px;
    background: linear-gradient(${({ theme }) => theme.border}, ${({ $color }) => $color});
  }
  @media (prefers-reduced-motion: no-preference) {
    animation: ${sway} ${({ $duration }) => $duration}s ease-in-out infinite alternate;
    &:hover, &:focus-within { animation-play-state: paused; }
  }
  /* phones get compact clusters; links open underneath */
  @media (max-width: 700px) {
    animation: none;
    > i { height: ${({ $length }) => $length / 5 + 8}px; }
  }
`;

const Card = styled(Panel)`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  padding: 1.1rem 1rem 0.8rem;
  text-align: center;
  cursor: pointer;
  border-top: 4px solid ${({ $color }) => $color};
  box-shadow: ${({ $color, $on }) => ($on ? `0 0 34px -10px ${$color}` : 'none')};

  .kicker { font: 11px ${mono}; text-transform: uppercase; letter-spacing: 0.08em; color: ${({ theme }) => theme.textSecondary}; }
  h3 { font-size: 1.05rem; margin: 0; color: ${({ theme }) => theme.heading}; }
  p { font-size: 0.82rem; margin: 0; color: ${({ theme }) => theme.textSecondary}; }
  .pill { align-self: stretch; font-size: 0.82rem; }
  .code { font: 12px ${mono}; }

  @media (max-width: 700px) {
    padding: 0.75rem 0.5rem 0.4rem;
    gap: 0.4rem;
    h3 { font-size: 0.82rem; }
    .kicker, p, .rows, .pill, .code { display: none; }
  }
`;

const More = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem;
  font: 12px ${mono};
  color: ${({ theme }) => theme.text};
  background: none;
  border: 0;
  cursor: pointer;

  span { display: flex; flex-wrap: wrap; justify-content: center; gap: 5px; }
  i { width: 7px; height: 7px; border-radius: 50%; background: ${({ $color }) => $color}; }
  @media (prefers-reduced-motion: no-preference) {
    i { animation: ${blink} 2.6s ease-in-out infinite alternate; }
  }
`;

const Art = styled.div`
  width: 100%;
  svg { height: 72px; }
`;

const threads = [30, 86, 48, 108];

const TryMyWork = ({ open, onToggle, onHover, onVisit }) => {
  const theme = useTheme();
  const rail = useRef(null);
  const [wires, setWires] = useState({ width: 0, ends: [] });

  // Lines from the hub to where each thread meets the rail.
  useLayoutEffect(() => {
    const measure = () => setWires({
      width: rail.current.clientWidth,
      ends: [...rail.current.children].map(el => el.offsetLeft + el.offsetWidth / 2)
    });
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const mid = wires.width / 2;

  return (
    <section>
      <Heading>
        <h2>Try My Work</h2>
        <p>Each dot is one piece of work. Tap a card to open all of it.</p>
      </Heading>
      <Top aria-hidden="true">
        <span>my work</span>
        <svg>
          {wires.ends.map((x, i) => <path key={cards[i].key} d={`M${mid} 12C${mid} 52 ${x} 30 ${x} 74`} />)}
        </svg>
      </Top>
      <Rail ref={rail}>
        {cards.map((card, i) => {
          const on = open === card.key;
          const color = card.color || theme.accent; // no colour of its own: follow the theme
          return (
            <Hanger key={card.key} $color={color} $length={threads[i % threads.length]} $duration={3 + (i % 4) * 0.5}>
              <i />
              <Card
                $color={color}
                $on={on}
                onClick={e => { if (!e.target.closest('a')) onToggle(card.key); }}
                onPointerEnter={() => onHover(card)}
                onPointerLeave={() => onHover(null)}
              >
                <Art><ProjectArt art={card.art} color={color} /></Art>
                <span className="kicker">{card.kicker}</span>
                <h3>{card.title}</h3>
                <p>{card.short || card.blurb}</p>
                {card.preview.length > 0 && (
                  <Rows
                    className="rows"
                    onVisit={onVisit}
                    rows={card.preview.map(p => {
                      const row = rowFor(p);
                      // the card has room for the venue; the full paper title is inside
                      return card.key === 'research' ? { ...row, name: row.note, note: 'Publication' } : row;
                    })}
                  />
                )}
                {card.live && (
                  <>
                    <Pill $solid className="pill" href={card.url} target="_blank" rel="noopener noreferrer">{card.cta} →</Pill>
                    {card.code && <a className="code" href={card.code} target="_blank" rel="noopener noreferrer">View code</a>}
                    {card.videos && <a className="code" href={card.videos} target="_blank" rel="noopener noreferrer">Watch videos</a>}
                  </>
                )}
                <More type="button" $color={color} aria-expanded={on} aria-label={`${card.title}: ${card.all}`}>
                  <span>{card.items.map((p, n) => <i key={p.id} style={{ animationDelay: `${n * 0.23}s` }} />)}</span>
                  {card.all}
                </More>
              </Card>
            </Hanger>
          );
        })}
      </Rail>
    </section>
  );
};

export default TryMyWork;
