import React from 'react';
import styled, { keyframes } from 'styled-components';
import ProjectArt from './ProjectArt';

const sway = keyframes`
  from { transform: rotate(-4deg); }
  to { transform: rotate(4deg); }
`;

const Section = styled.div`
  margin-top: 3rem;

  h2 {
    color: ${({ theme }) => theme.heading};
    text-align: center;
    margin-bottom: 1rem;
  }
`;

const Rail = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  align-items: start;
  padding: 0 0.5rem 1.5rem;
  border-top: 2px solid ${({ theme }) => theme.border};

  @media (max-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: 600px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }
`;

const Hanger = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  transform-origin: top center;
  animation: ${sway} ${({ $duration }) => $duration}s ease-in-out infinite alternate;

  &:hover,
  &:focus-within {
    animation-play-state: paused;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Thread = styled.span`
  width: 2px;
  height: ${({ $length }) => $length}px;
  background: linear-gradient(${({ theme }) => theme.border}, ${({ $color }) => $color});

  @media (max-width: 1024px) {
    height: ${({ $length }) => $length / 2 + 10}px;
  }
`;

const Card = styled.a`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 1rem;
  border-radius: 14px;
  border: 1px solid ${({ theme }) => theme.border};
  border-top: 4px solid ${({ $color }) => $color};
  background: ${({ theme }) => theme.card};
  box-shadow: 0 8px 24px ${({ theme }) => theme.shadow};
  color: ${({ theme }) => theme.text};
  text-decoration: none;

  .icon { font-size: 1.8rem; }
  strong { color: ${({ theme }) => theme.heading}; font-size: 0.95rem; }
  small { font-size: 0.8rem; color: ${({ theme }) => theme.textSecondary}; }
  em { font-style: normal; font-weight: 600; font-size: 0.8rem; color: ${({ theme }) => theme.link}; }
`;

const threadLengths = [40, 150, 70, 130, 50, 110];

const HangingProjects = ({ title, projects }) => (
  <Section>
    <h2>{title}</h2>
    <Rail>
      {projects.map(({ name, icon, art, color, blurb, tryUrl, tryText, codeUrl }, i) => (
        <Hanger key={name} $duration={2.6 + (i % 4) * 0.5}>
          <Thread $length={threadLengths[i % threadLengths.length]} $color={color} />
          <Card $color={color} href={tryUrl || codeUrl} target="_blank" rel="noopener noreferrer">
            {art ? <ProjectArt art={art} color={color} /> : <span className="icon" aria-hidden="true">{icon}</span>}
            <strong>{name}</strong>
            <small>{blurb}</small>
            <em>{tryText || 'View code'} →</em>
          </Card>
        </Hanger>
      ))}
    </Rail>
  </Section>
);

export default HangingProjects;
