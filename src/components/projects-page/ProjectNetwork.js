// Tags on an inner ring, projects on the outer ring, linked like a neural net.
import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import { Panel, mono } from '../ui';
import { projects, tagCounts, tagNames } from './data';

const flow = keyframes`to { stroke-dashoffset: -10; }`;

const Box = styled(Panel)`
  padding: 0.6rem;
  width: 100%;
  max-width: 500px;
  justify-self: center;

  svg { display: block; width: 100%; height: auto; overflow: visible; }
  line { stroke: ${({ theme }) => theme.accent}; stroke-width: 0.7; opacity: 0.14; }
  line.lit { opacity: 0.9; stroke-width: 1.3; stroke-dasharray: 5 5; }
  @media (prefers-reduced-motion: no-preference) {
    line.lit { ${css`animation: ${flow} 0.6s linear infinite;`} }
  }

  g { cursor: pointer; outline: none; }
  .project { fill: ${({ theme }) => theme.primary}; stroke: ${({ theme }) => theme.accent2}; stroke-width: 1.5; }
  g.seen .project { fill: ${({ theme }) => theme.accent2}; }
  g.lit .project { r: 8px; fill: ${({ theme }) => theme.accent}; stroke: ${({ theme }) => theme.accent}; }
  g:focus-visible circle { stroke: ${({ theme }) => theme.heading}; stroke-width: 2.5; }
  .tag { fill: ${({ theme }) => theme.accent}; }
  text { font: 11px ${mono}; fill: ${({ theme }) => theme.text}; paint-order: stroke; stroke: ${({ theme }) => theme.primary}; stroke-width: 4px; }
  g.lit text { fill: ${({ theme }) => theme.accent}; font-weight: 700; }
`;

const Readout = styled.p`
  font: 12px ${mono};
  color: ${({ theme }) => theme.textSecondary};
  text-align: center;
  min-height: 40px;
`;

const ring = (i, total, radius) => {
  const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
  return [220 + Math.cos(angle) * radius, 220 + Math.sin(angle) * radius];
};

const hubs = tagNames.filter(t => tagCounts[t] > 1).slice(0, 9)
  .map((tag, i, all) => ({ tag, at: ring(i + 0.5, all.length, i % 2 ? 140 : 100) }));
const nodes = projects.map(p => ({ ...p, at: ring(p.id, projects.length, 205) }));

// `active` is { id } for a project, { tag } for a tag, { ids, label } for a group, or null.
const ProjectNetwork = ({ active, seen, onHover, onOpen, onTag }) => {
  let litIds = active?.ids || [];
  if (active?.id != null) litIds = [active.id];
  if (active?.tag) litIds = projects.filter(p => p.tags.includes(active.tag)).map(p => p.id);
  const litTags = active?.tag ? [active.tag] : litIds.flatMap(id => projects[id].tags);

  const control = (target, label, action) => ({
    tabIndex: 0,
    role: 'button',
    'aria-label': label,
    onPointerEnter: () => onHover(target),
    onPointerLeave: () => onHover(null),
    onFocus: () => onHover(target),
    onBlur: () => onHover(null),
    onClick: action,
    onKeyDown: e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        action();
      }
    }
  });

  let readout = `${seen.size} of ${projects.length} nodes explored · hover or tap one`;
  if (active?.id != null) {
    const p = projects[active.id];
    readout = `${p.name} · ${p.category.toLowerCase()} · click to open`;
  } else if (active?.tag) {
    readout = `${active.tag}: ${litIds.length} projects`;
  } else if (active?.label) {
    readout = active.label;
  }

  return (
    <Box>
      <svg viewBox="0 0 440 440" role="group" aria-label="Network linking projects to their tags">
        {nodes.flatMap(p => hubs.filter(h => p.tags.includes(h.tag)).map(h => (
          <line
            key={`${p.id}-${h.tag}`}
            className={litIds.includes(p.id) && litTags.includes(h.tag) ? 'lit' : undefined}
            x1={p.at[0]} y1={p.at[1]} x2={h.at[0]} y2={h.at[1]}
          />
        )))}
        {nodes.map(p => (
          <g
            key={p.id}
            className={[seen.has(p.name) && 'seen', litIds.includes(p.id) && 'lit'].filter(Boolean).join(' ')}
            {...control({ id: p.id }, p.name, () => onOpen(p.id))}
          >
            <circle cx={p.at[0]} cy={p.at[1]} r="14" fill="transparent" />
            <circle className="project" cx={p.at[0]} cy={p.at[1]} r="5.5" />
          </g>
        ))}
        {hubs.map(({ tag, at }) => (
          <g key={tag} className={litTags.includes(tag) ? 'lit' : undefined} {...control({ tag }, `Projects with ${tag}`, () => onTag(tag))}>
            <circle className="tag" cx={at[0]} cy={at[1]} r="4" />
            <text x={at[0]} y={at[1] - 9} textAnchor="middle">{tag}</text>
          </g>
        ))}
      </svg>
      <Readout aria-live="polite">{readout}</Readout>
    </Box>
  );
};

export default ProjectNetwork;
