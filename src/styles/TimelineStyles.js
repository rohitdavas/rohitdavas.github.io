import styled, { css, keyframes } from 'styled-components';
import { mono, reveal, Panel } from '../components/ui';

const fire = keyframes`
  from { box-shadow: 0 0 0 0 var(--accent); }
  to { box-shadow: 0 0 0 16px transparent; }
`;

const blink = keyframes`
  50% { opacity: 0.2; }
`;

const phone = '@media (max-width: 800px)';
const moving = '@media (prefers-reduced-motion: no-preference)';

export const Hero = styled.header`
  > p:not(:first-child) {
    max-width: 560px;
    margin-top: 0.75rem;
    color: ${({ theme }) => theme.textSecondary};
  }

  h1 {
    margin-bottom: 0;
  }
`;

export const Hud = styled.div`
  margin-top: 1.1rem;
  font: 12px ${mono};
  color: ${({ theme }) => theme.textSecondary};

  b {
    color: ${({ theme }) => theme.accent};
  }
`;

export const Meter = styled.div`
  height: 3px;
  max-width: 320px;
  margin-top: 6px;
  border-radius: 3px;
  overflow: hidden;
  background: ${({ theme }) => theme.border};

  &::after {
    content: '';
    display: block;
    height: 100%;
    width: ${({ $value }) => $value * 100}%;
    background: linear-gradient(90deg, ${({ theme }) => theme.accent}, ${({ theme }) => theme.accent2});
    transition: width 0.5s;
  }
`;

export const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 1.4rem 0 1.75rem;
`;

export const Chip = styled.button`
  font: 12px ${mono};
  padding: 0.4rem 0.9rem;
  border-radius: 20px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.panel};
  color: ${({ theme }) => theme.text};
  cursor: pointer;

  &[aria-pressed='true'] {
    background: ${({ theme }) => theme.accent};
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.onAccent};
  }
`;

export const Layout = styled.div`
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 1.75rem;
  align-items: start;

  ${phone} {
    display: block;
  }
`;

export const Rail = styled(Panel).attrs({ as: 'aside' })`
  position: sticky;
  top: calc(var(--nav, 0px) + 12px);
  padding: 0.9rem;

  .figure {
    display: block;
    width: 100%;
    height: 240px;
  }

  /* Short screens: shrink the figure so the whole overview stays visible. */
  @media (max-height: 700px) {
    .figure {
      height: 150px;
    }
  }

  ${phone} {
    top: var(--nav, 0px);
    z-index: 5;
    display: grid;
    grid-template-columns: 76px minmax(0, 1fr);
    gap: 4px 10px;
    align-items: center;
    padding: 0.5rem 0.6rem;
    margin-bottom: 1.25rem;
    background: ${({ theme }) => theme.primary};

    .figure {
      grid-row: span 2;
      height: 92px;
    }
  }
`;

export const Readout = styled.p`
  font: 11px ${mono};
  color: ${({ theme }) => theme.accent};
  margin-bottom: 0.6rem;

  ${phone} {
    margin: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
`;

export const Outline = styled.nav`
  button {
    display: block;
    width: 100%;
    text-align: left;
    line-height: 1.35;
    padding: 0.4rem 0 0.4rem 0.6rem;
    background: none;
    border: 0;
    border-left: 2px solid ${({ theme }) => theme.border};
    color: ${({ theme }) => theme.textSecondary};
    cursor: pointer;
  }

  b {
    display: block;
    font-size: 13px;
  }

  span {
    font: 10px ${mono};
  }

  button[aria-current] {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.heading};
  }

  ${phone} {
    display: flex;
    gap: 6px;
    overflow-x: auto;

    button {
      flex: none;
      width: auto;
      padding: 0.2rem 0.6rem;
      border: 1px solid ${({ theme }) => theme.border};
      border-radius: 14px;
    }

    span {
      display: none;
    }

    b {
      font-size: 12px;
    }
  }
`;

export const Spine = styled.div`
  position: relative;
  padding-left: 34px;

  &::before,
  &::after {
    content: '';
    position: absolute;
    left: 8px;
    top: 0;
    width: 2px;
  }

  &::before {
    bottom: 0;
    background: ${({ theme }) => theme.border};
  }

  &::after {
    height: var(--signal, 0px);
    background: linear-gradient(${({ theme }) => theme.accent2}, ${({ theme }) => theme.accent});
    box-shadow: 0 0 10px ${({ theme }) => theme.accent};
  }

  ${phone} {
    padding-left: 22px;

    &::before,
    &::after {
      left: 4px;
    }
  }
`;

export const Neuron = styled.span`
  position: absolute;
  left: -33px;
  top: 26px;
  z-index: 1;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid ${({ theme }) => theme.textSecondary};
  background: ${({ theme }) => theme.primary};

  &::after {
    content: '';
    position: absolute;
    left: 16px;
    top: 6px;
    width: 17px;
    height: 2px;
    background: ${({ theme }) => theme.border};
  }

  ${phone} {
    left: -23px;
    width: 12px;
    height: 12px;

    &::after {
      left: 10px;
      top: 3px;
      width: 11px;
    }
  }
`;

export const Role = styled.section`
  position: relative;
  margin-bottom: 3.25rem;
  scroll-margin-top: calc(var(--nav, 0px) + 16px);

  ${phone} {
    scroll-margin-top: calc(var(--nav, 0px) + 130px);
  }

  ${({ $lit }) => $lit && css`
    ${Neuron} {
      --accent: ${({ theme }) => theme.accent};
      border-color: var(--accent);
      background: var(--accent);
      box-shadow: 0 0 18px var(--accent);

      ${moving} {
        animation: ${fire} 2.4s ease-out infinite;
      }
    }
  `}
`;

export const Reveal = styled.div`
  display: flex;
  flex-direction: column;
  ${reveal}

  > * {
    flex: 1;
  }
`;

export const RoleHead = styled(Panel)`
  h2 {
    margin: 0 0 0.25rem;
    line-height: 1.25;
  }

  > p:not(:first-child) {
    margin-top: 0.6rem;
  }
`;

export const Place = styled.div`
  font: 12px ${mono};
  color: ${({ theme }) => theme.textSecondary};
`;

export const When = styled(Place)``;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;

  a {
    font-size: 12px;
    padding: 0.25rem 0.75rem;
  }
`;

export const Projects = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
  gap: 1rem;
  margin-top: 1rem;
`;

export const Card = styled.article`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  border-radius: 18px;
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme, $active }) => ($active ? theme.accent : theme.border)};
  box-shadow: ${({ theme, $active }) => ($active ? `0 0 24px ${theme.border}` : 'none')};
  opacity: ${({ $dimmed }) => ($dimmed ? 0.45 : 1)};
  transition: border-color 0.25s, box-shadow 0.25s, opacity 0.25s;

  &:hover,
  &:focus-within {
    border-color: ${({ theme }) => theme.accent};
    opacity: 1;
  }

  h4 {
    margin: 0;
    font-size: 1.05rem;
    line-height: 1.3;
  }

  ul {
    padding-left: 1.2rem;
  }

  > small {
    align-self: flex-end;
    margin-top: auto;
    font: 9px ${mono};
    color: ${({ theme }) => theme.textSecondary};
  }
`;

export const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.6rem;
  font: 11px ${mono};
`;

export const Type = styled.span`
  color: ${({ theme }) => theme.accent2};
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

export const Status = styled.span`
  color: ${({ theme, $wip }) => ($wip ? theme.accent2 : theme.accent)};

  &::before {
    content: '● ';
  }

  ${moving} {
    ${({ $wip }) => $wip && css`
      &::before {
        animation: ${blink} 1.4s steps(2) infinite;
      }
    `}
  }
`;

export const Tags = styled.div`
  button {
    background: none;
    cursor: pointer;
  }

  button[aria-pressed='true'] {
    background: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.onAccent};
  }
`;

// A media frame with motion-capture tracking corners.
export const Media = styled.div`
  position: relative;
  display: block;
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  overflow: hidden;
  background: #000;

  img,
  iframe {
    display: block;
    width: 100%;
    height: 100%;
    border: 0;
    object-fit: cover;
    object-position: 50% 35%;
  }

  &::before {
    --c: linear-gradient(${({ theme }) => theme.accent}, ${({ theme }) => theme.accent});
    content: '';
    position: absolute;
    inset: 8px;
    z-index: 1;
    pointer-events: none;
    background:
      var(--c) 0 0 / 14px 2px, var(--c) 0 0 / 2px 14px, var(--c) 100% 0 / 14px 2px, var(--c) 100% 0 / 2px 14px,
      var(--c) 0 100% / 14px 2px, var(--c) 0 100% / 2px 14px, var(--c) 100% 100% / 14px 2px, var(--c) 100% 100% / 2px 14px;
    background-repeat: no-repeat;
    transition: inset 0.3s;
  }

  &:hover::before {
    inset: 16px;
  }
`;

export const Play = styled.span`
  position: absolute;
  inset: 0;
  margin: auto;
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 1px solid #fff8;
  background: #000b;
  color: #fff;
`;

export const Caption = styled.span`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 18px 12px 7px;
  font: 11px ${mono};
  color: #fff;
  background: linear-gradient(transparent, #000d);
`;
