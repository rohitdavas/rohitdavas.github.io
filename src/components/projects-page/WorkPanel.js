// What opens under the cards: a whole card, the projects with one tag, or a single project.
import React from 'react';
import styled from 'styled-components';
import { Panel, Pill, mono } from '../ui';
import { projects } from './data';
import Rows from './Rows';
import { cards, rowFor } from './work';

const Box = styled(Panel)`
  margin-top: 0.9rem;
  border-top: 4px solid ${({ theme, $color }) => $color || theme.accent};
  scroll-margin-top: 6rem;

  header { display: flex; justify-content: space-between; align-items: start; gap: 0.75rem; }
  .kicker { font: 11px ${mono}; text-transform: uppercase; letter-spacing: 0.08em; color: ${({ theme }) => theme.textSecondary}; }
  h3 { font-size: 1.4rem; margin: 0.25rem 0 0.5rem; color: ${({ theme }) => theme.heading}; }
  .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.9rem; margin: 0.9rem 0 0.4rem; }
  .list { columns: 2 320px; column-gap: 1.75rem; }
`;

const Plain = styled.button`
  font: 12px ${mono};
  color: ${({ theme }) => theme.textSecondary};
  background: none;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 20px;
  padding: 0.25rem 0.75rem;
  cursor: pointer;
  white-space: nowrap;
`;

const Show = styled.button`
  font: 600 12px ${mono};
  color: ${({ theme }) => theme.link};
  background: none;
  border: 0;
  cursor: pointer;
`;

const Tagged = styled.ul`
  list-style: none;
  padding: 0;
  columns: 2 320px;
  column-gap: 1.75rem;

  li { display: flex; justify-content: space-between; gap: 0.75rem; padding: 0.5rem 0; border-top: 1px solid ${({ theme }) => theme.border}; font-size: 0.85rem; break-inside: avoid; }
`;

const WorkPanel = React.forwardRef(({ view, found, onClose, onShow, onVisit }, ref) => {
  const card = view.card && cards.find(c => c.key === view.card);
  const one = view.id != null && projects[view.id];
  const tagged = view.tag && projects.filter(p => p.tags.includes(view.tag));

  const kicker = card ? card.kicker : one ? [one.date, one.category].filter(Boolean).join(' · ') : `${tagged.length} projects`;
  const title = card ? card.title : one ? one.name : view.tag;

  return (
    <Box ref={ref} $color={card?.color}>
      <header>
        <div>
          <span className="kicker">{kicker}</span>
          <h3>{title}</h3>
        </div>
        <Plain type="button" onClick={onClose}>close ✕</Plain>
      </header>
      {card && (
        <>
          <p>{card.blurb}</p>
          <div className="actions">
            {card.url && <Pill $solid href={card.url} target="_blank" rel="noopener noreferrer">{card.cta} →</Pill>}
            {card.code && <a href={card.code} target="_blank" rel="noopener noreferrer">View code</a>}
            {card.videos && <a href={card.videos} target="_blank" rel="noopener noreferrer">Watch videos</a>}
          </div>
          {card.items.length > 1 && (
            <Rows className="list" rows={card.items.map(rowFor)} anchor found={found} onVisit={onVisit} />
          )}
        </>
      )}
      {one && <p>{one.description}</p>}
      {tagged && (
        <Tagged>
          {tagged.map(p => (
            <li key={p.id}>
              {p.name}
              <Show type="button" onClick={() => onShow(p.id)}>Show →</Show>
            </li>
          ))}
        </Tagged>
      )}
    </Box>
  );
});

export default WorkPanel;
