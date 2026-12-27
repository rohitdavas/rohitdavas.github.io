// The smaller projects, as dots swinging under a second rail.
import React, { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { mono } from '../ui';
import { experiments } from './work';

const swing = keyframes`
  from { transform: rotate(-7deg); }
  to { transform: rotate(7deg); }
`;

const Section = styled.section`
  margin-top: 2.5rem;
  text-align: center;

  > p { font: 12px ${mono}; color: ${({ theme }) => theme.textSecondary}; min-height: 20px; margin-top: 0.6rem; }
  summary { cursor: pointer; font: 12px ${mono}; color: ${({ theme }) => theme.accent}; }
  details p { font: 12px/2.2 ${mono}; margin-top: 0.6rem; }
  details a { margin: 0 0.5rem; white-space: nowrap; }
`;

const Rail = styled.div`
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: clamp(10px, 4vw, 44px);
  border-top: 2px solid ${({ theme }) => theme.border};
`;

const Dot = styled.a`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 4px 4px;
  transform-origin: top center;
  scroll-margin: 6rem;

  &::before { content: ''; width: 1px; height: ${({ $length }) => $length}px; background: ${({ theme }) => theme.border}; }
  &::after { content: ''; width: 16px; height: 16px; border-radius: 50%; border: 1.5px solid ${({ theme }) => theme.accent}; }
  &:hover::after, &:focus-visible::after, &.found::after { background: ${({ theme }) => theme.accent}; }
  &.found::after { box-shadow: 0 0 14px ${({ theme }) => theme.accent}; }

  @media (prefers-reduced-motion: no-preference) {
    animation: ${swing} ${({ $duration }) => $duration}s ease-in-out infinite alternate;
    &:hover, &:focus-visible { animation-play-state: paused; }
  }
`;

const lengths = [22, 46, 30, 58, 26, 50, 36];

const Experiments = ({ found, onHover, onVisit }) => {
  const [named, setNamed] = useState(null);
  const shown = named || experiments.find(p => p.id === found);
  const total = `${experiments.length} more experiments`;

  const link = p => ({ href: p.codeUrl, target: '_blank', rel: 'noopener noreferrer', onClick: () => onVisit(p.id) });
  const point = p => { setNamed(p); onHover(p); };

  return (
    <Section aria-label={total}>
      <Rail>
        {experiments.map((p, i) => (
          <Dot
            key={p.id}
            id={`project-${p.id}`}
            className={found === p.id ? 'found' : undefined}
            aria-label={p.name}
            $length={lengths[i % lengths.length]}
            $duration={2.4 + (i % 3) * 0.5}
            {...link(p)}
            onPointerEnter={() => point(p)}
            onPointerLeave={() => point(null)}
            onFocus={() => point(p)}
            onBlur={() => point(null)}
          />
        ))}
      </Rail>
      <p>{shown ? `${shown.name} ↗` : total}</p>
      <details>
        <summary>show them as a list</summary>
        <p>{experiments.map(p => <a key={p.id} {...link(p)}>{p.name}</a>)}</p>
      </details>
    </Section>
  );
};

export default Experiments;
