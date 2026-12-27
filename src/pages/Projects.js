import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Eyebrow, PageShell, Panel, Pill, mono, reveal } from '../components/ui';
import HangingProjects from '../components/HangingProjects';
import ProjectNetwork from '../components/projects-page/ProjectNetwork';
import ProjectCard, { Links } from '../components/projects-page/ProjectCard';
import { groups, hanging, projects, tagCounts, tagNames } from '../components/projects-page/data';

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

const Filters = styled(Panel)`
  position: sticky;
  top: 4.75rem;
  z-index: 2;
  padding: 0.75rem 0.9rem;
  background: ${({ theme }) => theme.primary};
  scroll-margin-top: 4.75rem;

  /* too tall to pin on small screens */
  @media (max-width: 768px), (max-height: 700px) {
    position: static;
  }
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;

  & + & { margin-top: 0.5rem; }
`;

const Chip = styled.button`
  font: 12px ${mono};
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  border: 1px solid ${({ theme }) => theme.border};
  background: none;
  color: ${({ theme }) => theme.text};
  cursor: pointer;

  &[aria-pressed='true'] {
    background: ${({ theme }) => theme.accent};
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.onAccent};
  }
`;

const Count = styled.span`
  margin-left: auto;
  font: 12px ${mono};
  color: ${({ theme }) => theme.textSecondary};
`;

const Role = styled.header`
  margin: 1.75rem 0 0.75rem;
  ${reveal}

  h3 { font-size: 1.05rem; margin: 0; }
  div:first-of-type { font: 11px ${mono}; color: ${({ theme }) => theme.textSecondary}; }
  p { font-size: 0.9rem; max-width: 75ch; color: ${({ theme }) => theme.textSecondary}; }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
  gap: 1rem;
`;

const Empty = styled(Panel)`
  margin-top: 1.25rem;
`;

const categories = ['All', 'Open source', 'Work', 'Research'];
const storageKey = 'projects-seen';

const readSeen = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(storageKey)) || []);
  } catch {
    return new Set();
  }
};

const Projects = () => {
  const [category, setCategory] = useState('All');
  const [tag, setTag] = useState(null);
  const [allTags, setAllTags] = useState(false);
  const [hover, setHover] = useState(null);
  const [target, setTarget] = useState(null); // project to scroll to
  const [seen, setSeen] = useState(readSeen); // remembered between visits
  const filters = useRef(null);

  const matches = p => (category === 'All' || p.category === category) && (!tag || p.tags.includes(tag));
  const hits = projects.filter(matches).length;
  const shownTags = tagNames.filter(t => allTags || tagCounts[t] > 2 || t === tag);

  const visit = id => setSeen(previous => new Set(previous).add(projects[id].name));

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify([...seen]));
    } catch {
      // storage can be unavailable; the page works without it
    }
  }, [seen]);

  // Jumps use scrollIntoView so the router's URL hash stays untouched.
  useEffect(() => {
    if (!target) return;
    const card = document.getElementById(`project-${target.id}`);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    card.focus({ preventScroll: true });
  }, [target]);

  const open = id => {
    if (!matches(projects[id])) {
      setCategory('All');
      setTag(null);
    }
    visit(id);
    setTarget({ id });
  };

  const toggleTag = name => setTag(current => (current === name ? null : name));

  const tagFromCard = name => {
    toggleTag(name);
    filters.current.scrollIntoView();
  };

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
          active={hover || (tag ? { tag } : null)}
          seen={seen}
          matches={matches}
          onHover={setHover}
          onOpen={open}
          onTag={toggleTag}
        />
      </Hero>

      <HangingProjects title="Try my projects" projects={hanging} />

      <h2>All projects</h2>
      <Filters ref={filters}>
        <Row role="group" aria-label="Filter by type">
          {categories.map(name => (
            <Chip key={name} type="button" aria-pressed={name === category} onClick={() => setCategory(name)}>
              {name}
            </Chip>
          ))}
          <Count aria-live="polite">{hits} of {projects.length} projects</Count>
        </Row>
        <Row role="group" aria-label="Filter by tag">
          {shownTags.map(name => (
            <Chip key={name} type="button" aria-pressed={name === tag} onClick={() => toggleTag(name)}>
              {name} {tagCounts[name]}
            </Chip>
          ))}
          <Chip type="button" aria-expanded={allTags} onClick={() => setAllTags(value => !value)}>
            {allTags ? 'fewer tags' : `+${tagNames.length - shownTags.length} tags`}
          </Chip>
        </Row>
      </Filters>

      {groups.map(group => {
        const items = group.items.filter(matches);
        if (!items.length) return null;
        return (
          <section key={group.title}>
            <Role>
              <h3>{group.title}</h3>
              <div>{group.meta}</div>
              {group.text && <p>{group.text}</p>}
              <Links>
                {group.links.map(link => (
                  <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.text} ↗</a>
                ))}
              </Links>
            </Role>
            <Grid>
              {items.map(project => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  lit={hover?.id === project.id}
                  onHover={setHover}
                  onTag={tagFromCard}
                  onVisit={visit}
                />
              ))}
            </Grid>
          </section>
        );
      })}

      {hits === 0 && (
        <Empty>
          No project has both of these.{' '}
          <Pill as="button" type="button" onClick={() => { setCategory('All'); setTag(null); }}>
            Show everything
          </Pill>
        </Empty>
      )}
    </PageShell>
  );
};

export default Projects;
