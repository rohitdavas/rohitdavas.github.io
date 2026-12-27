import React, { useState } from 'react';
import styled from 'styled-components';
import { Panel, Tag, mono } from '../ui';
import ProjectArt from '../ProjectArt';

const Card = styled(Panel)`
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  scroll-margin-top: 6rem;
  transition: translate 0.25s, border-color 0.25s;

  &:hover, &:focus-within, &.lit {
    translate: 0 -4px;
    border-color: ${({ theme }) => theme.accent};
  }

  /* spotlight that follows the pointer */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.3s;
    background: radial-gradient(220px circle at var(--x, 50%) var(--y, 0), ${({ theme }) => theme.accent}, transparent 70%);
  }

  &:hover::after { opacity: 0.08; }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &::after { transition: none; }
  }
`;

// Motion-capture tracking box that closes in on hover.
const Shot = styled.div`
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;

  img { width: 100%; height: 100%; object-fit: cover; display: block; transition: scale 0.4s; }

  i {
    --a: ${({ theme }) => theme.accent};
    position: absolute;
    inset: 18% 28%;
    opacity: 0;
    transition: opacity 0.25s, inset 0.35s;
    border-inline: 1px dashed var(--a);
    background:
      linear-gradient(var(--a) 0 0) 0 0, linear-gradient(var(--a) 0 0) 100% 0,
      linear-gradient(var(--a) 0 0) 0 100%, linear-gradient(var(--a) 0 0) 100% 100%;
    background-size: 18px 2px;
    background-repeat: no-repeat;
  }

  ${Card}:hover & img { scale: 1.05; }
  ${Card}:hover & i { opacity: 1; inset: 8% 14%; }

  @media (prefers-reduced-motion: reduce) {
    img, i { transition: none; }
  }
`;

const Body = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.1rem;

  h4 { font-size: 1rem; line-height: 1.35; margin: 0; }
  p { font-size: 0.9rem; }
`;

const Meta = styled.div`
  font: 11px ${mono};
  color: ${({ theme }) => theme.textSecondary};

  span { color: ${({ theme }) => theme.accent2}; }
`;

export const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
  margin-top: auto;
  font-weight: 600;
  font-size: 0.85rem;
`;

const TagButton = styled(Tag).attrs({ as: 'button', type: 'button' })`
  background: none;
  cursor: pointer;
`;

// Images named in the timeline have small "pj-" copies; fall back to the original.
const Picture = ({ image, thumbnail }) => {
  const original = image || thumbnail;
  const [src, setSrc] = useState(image ? image.replace(/images\/(.+)\.png$/, 'images/pj-$1.jpg') : thumbnail);
  if (!src) return null;
  return (
    <Shot>
      <img src={src} alt="" loading="lazy" onError={() => setSrc(src === original ? null : original)} />
      <i />
    </Shot>
  );
};

const spotlight = e => {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
};

const ProjectCard = ({ project, lit, onHover, onTag, onVisit }) => {
  const { id, name, description, type, date, status, icon, art, color, tags, links, image, thumbnail } = project;
  return (
    <Card
      as="article"
      id={`project-${id}`}
      tabIndex={-1}
      className={lit ? 'lit' : undefined}
      onPointerEnter={() => onHover({ id })}
      onPointerLeave={() => onHover(null)}
      onPointerMove={spotlight}
    >
      <Picture image={image} thumbnail={thumbnail} />
      <Body>
        {art && <ProjectArt art={art} color={color} />}
        {(type || date || status) && (
          <Meta>
            {[type, date].filter(Boolean).join(' · ')}
            {status && <span> ● {status}</span>}
          </Meta>
        )}
        <h4>{icon && !art && <span aria-hidden="true">{icon} </span>}{name}</h4>
        <p>{description}</p>
        {tags.length > 0 && (
          <div>{tags.map(tag => <TagButton key={tag} onClick={() => onTag(tag)}>{tag}</TagButton>)}</div>
        )}
        <Links>
          {links.map(link => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" onClick={() => onVisit(id)}>
              {link.text} ↗
            </a>
          ))}
        </Links>
      </Body>
    </Card>
  );
};

export default ProjectCard;
