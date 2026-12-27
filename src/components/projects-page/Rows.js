import React from 'react';
import styled from 'styled-components';
import { mono } from '../ui';

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  align-self: stretch;
  text-align: left;

  li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    padding: 0.55rem 0;
    border-top: 1px solid ${({ theme }) => theme.border};
    font-size: 0.82rem;
    line-height: 1.35;
    break-inside: avoid;
    scroll-margin: 6rem;
  }
  li.found { outline: 2px solid ${({ theme }) => theme.accent}; outline-offset: 2px; border-radius: 6px; }
  small { display: block; font: 10px ${mono}; color: ${({ theme }) => theme.textSecondary}; text-transform: uppercase; }
  .links { display: flex; gap: 0.6rem; font: 600 12px ${mono}; white-space: nowrap; }
`;

// `anchor` gives each row an id the network can jump to.
const Rows = ({ rows, anchor, found, onVisit, className }) => (
  <List className={className}>
    {rows.map(row => (
      <li key={row.id} id={anchor ? `project-${row.id}` : undefined} className={found === row.id ? 'found' : undefined} tabIndex={anchor ? -1 : undefined}>
        <span>{row.name}<small>{row.note}</small></span>
        <span className="links">
          {row.links.map(link => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" onClick={() => onVisit(row.id)}>{link.text} ↗</a>
          ))}
        </span>
      </li>
    ))}
  </List>
);

export default Rows;
