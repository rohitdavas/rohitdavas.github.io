import React, { useCallback, useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Eyebrow, PageShell, mono } from '../components/ui';
import ProjectNetwork from '../components/projects-page/ProjectNetwork';
import TryMyWork from '../components/projects-page/TryMyWork';
import WorkPanel from '../components/projects-page/WorkPanel';
import Experiments from '../components/projects-page/Experiments';
import { projects } from '../components/projects-page/data';

const Hero = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 1.5rem;
  align-items: center;

  @media (max-width: 800px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Lead = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.05rem;
  margin-bottom: 1.1rem;
`;

const Stats = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem 1.1rem;
  font: 12px ${mono};
  color: ${({ theme }) => theme.textSecondary};

  b { display: block; font-size: 28px; line-height: 1.2; color: ${({ theme }) => theme.heading}; }
`;

const storageKey = 'projects-seen';

const readSeen = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(storageKey)) || []);
  } catch {
    return new Set();
  }
};

const Projects = () => {
  // What is open under the cards: { card }, { tag }, { id } or null. Phones start with Captury open.
  const [view, setView] = useState(() => (window.matchMedia('(max-width: 700px)').matches ? { card: 'captury' } : null));
  const [hover, setHover] = useState(null);
  const [jump, setJump] = useState(null); // { id } of a project to show, or { panel: true }
  const [seen, setSeen] = useState(readSeen); // remembered between visits
  const panel = useRef(null);

  const visit = useCallback(id => setSeen(previous => new Set(previous).add(projects[id].name)), []);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify([...seen]));
    } catch {
      // storage can be unavailable; the page works without it
    }
  }, [seen]);

  // Jumps use scrollIntoView so the router's URL hash stays untouched.
  useEffect(() => {
    if (!jump) return;
    const spot = jump.id == null ? null : document.getElementById(`project-${jump.id}`);
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    (spot || panel.current)?.scrollIntoView({ block: spot ? 'center' : 'nearest', behavior });
    spot?.focus({ preventScroll: true });
  }, [jump]);

  // A network node opens wherever that project lives.
  const show = id => {
    const { cluster } = projects[id];
    visit(id);
    if (cluster === 'other') setView({ id });
    else if (cluster !== 'more') setView({ card: cluster });
    setJump({ id });
  };

  const showTag = tag => {
    setView({ tag });
    setJump({ panel: true });
  };

  const toggleCard = card => {
    const closing = view?.card === card;
    setView(closing ? null : { card });
    setJump(closing ? null : { panel: true });
  };

  const hoverCard = card => setHover(card && {
    ids: card.items.map(p => p.id),
    label: `${card.title} · ${card.items.length} in the network`
  });

  const stats = [
    [projects.length, 'projects'],
    [projects.filter(p => p.status === 'In Production').length, 'in production'],
    [projects.filter(p => p.name.startsWith('Published')).length, 'publications'],
    [projects.filter(p => seen.has(p.name)).length, 'explored by you']
  ];

  return (
    <PageShell>
      <Hero>
        <div>
          <Eyebrow>projects · motion capture · neural networks</Eyebrow>
          <h1>Things I have built.</h1>
          <Lead>
            Open source you can try, work that runs in production, and published research.
            Touch a node in the network to trace how they connect.
          </Lead>
          <Stats>
            {stats.map(([value, label]) => <div key={label}><b>{value}</b>{label}</div>)}
          </Stats>
        </div>
        <ProjectNetwork
          active={hover || (view?.tag ? { tag: view.tag } : null)}
          seen={seen}
          onHover={setHover}
          onOpen={show}
          onTag={showTag}
        />
      </Hero>

      <TryMyWork open={view?.card} onToggle={toggleCard} onHover={hoverCard} onVisit={visit} />
      {view && (
        <WorkPanel
          ref={panel}
          view={view}
          found={jump?.id}
          onClose={() => setView(null)}
          onShow={show}
          onVisit={visit}
        />
      )}
      <Experiments found={jump?.id} onHover={p => setHover(p && { id: p.id })} onVisit={visit} />
    </PageShell>
  );
};

export default Projects;
