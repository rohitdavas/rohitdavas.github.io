// Shared building blocks for every page.
import styled, { css, keyframes } from 'styled-components';

// Set per theme in GlobalStyles.
export const mono = 'var(--mono)';

const rise = keyframes`
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: none; }
`;

// Eases a block in as it scrolls into view, where the browser supports it.
export const reveal = css`
  @media (prefers-reduced-motion: no-preference) {
    @supports (animation-timeline: view()) {
      animation: ${rise} linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 40%;
    }
  }
`;

export const PageShell = styled.div`
  max-width: 1100px;
  margin: 0 auto;
  padding: 2.5rem 1rem 5rem;

  h1 {
    font-size: clamp(2.25rem, 6vw, 4.25rem);
    line-height: 1.08;
    letter-spacing: -0.03em;
  }

  h2 {
    font-size: 1.5rem;
    margin: 3rem 0 1rem;
  }
`;

export const Eyebrow = styled.p`
  font: 12px ${mono};
  color: ${({ theme }) => theme.accent};
  text-transform: uppercase;
  letter-spacing: 0.12em;
  margin-bottom: 0.5rem;
`;

export const Panel = styled.div`
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 18px;
  padding: 1.4rem;
`;

// Use $solid for the primary action.
export const Pill = styled.a`
  display: inline-block;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  padding: 0.5rem 1.1rem;
  border-radius: 30px;
  border: 1px solid ${({ theme }) => theme.accent};
  background: ${({ theme, $solid }) => ($solid ? theme.accent : 'transparent')};
  color: ${({ theme, $solid }) => ($solid ? theme.onAccent : theme.accent)};

  &:hover {
    color: ${({ theme, $solid }) => ($solid ? theme.onAccent : theme.accent)};
    opacity: 0.85;
  }
`;

export const Tag = styled.span`
  display: inline-block;
  font: 11px ${mono};
  padding: 0.1rem 0.6rem;
  margin: 0 0.25rem 0.25rem 0;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.accent};
`;
