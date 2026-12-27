import React from 'react';
import styled from 'styled-components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLinkedin, faGithub, faInstagram } from '@fortawesome/free-brands-svg-icons';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { Panel, mono, reveal } from '../ui';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 0.9rem;
  ${reveal}
`;

const Card = styled(Panel).attrs({ as: 'a' })`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.9rem;
  min-width: 0;
  color: ${({ theme }) => theme.text};
  transition: transform 0.2s, border-color 0.2s;

  svg {
    font-size: 2rem;
    color: ${({ theme }) => theme.accent};
  }

  strong {
    display: block;
    color: ${({ theme }) => theme.heading};
  }

  small {
    display: block;
    font: 11px ${mono};
    color: ${({ theme }) => theme.textSecondary};
    overflow-wrap: anywhere;
  }

  &::after {
    content: 'detected ✓';
    position: absolute;
    top: 0.4rem;
    right: 0.75rem;
    font: 10px ${mono};
    color: ${({ theme }) => theme.accent};
    opacity: 0;
    transition: opacity 0.2s;
  }

  &:hover, &:focus-visible {
    color: ${({ theme }) => theme.text};
    border-color: ${({ theme }) => theme.accent};
    transform: translateY(-3px);
  }

  &:hover::after, &:focus-visible::after {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &::after { transition: none; }
    &:hover, &:focus-visible { transform: none; }
  }
`;

const handle = url => url.replace(/\/+$/, '').split('/').pop();

const networks = [
  { key: 'linkedin', label: 'LinkedIn', icon: faLinkedin, text: url => `in/${handle(url)}` },
  { key: 'github', label: 'GitHub', icon: faGithub, text: handle },
  { key: 'instagram', label: 'Instagram', icon: faInstagram, text: url => `@${handle(url)}` },
  { key: 'email', label: 'Email', icon: faEnvelope, text: address => address }
];

const SocialCards = ({ links }) => (
  <Grid>
    {networks.filter(({ key }) => links[key]).map(({ key, label, icon, text }) => (
      <Card
        key={key}
        href={key === 'email' ? `mailto:${links[key]}` : links[key]}
        {...(key !== 'email' && { target: '_blank', rel: 'noopener noreferrer' })}
      >
        <FontAwesomeIcon icon={icon} />
        <span>
          <strong>{label}</strong>
          <small>{text(links[key])}</small>
        </span>
      </Card>
    ))}
  </Grid>
);

export default SocialCards;
