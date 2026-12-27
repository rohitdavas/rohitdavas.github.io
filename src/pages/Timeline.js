import React, { useEffect, useState } from 'react';
import { timelineData } from '../constants/timelineData';
import { PageShell, Eyebrow, Pill } from '../components/ui';
import TrackedFigure from '../components/timeline-page/TrackedFigure';
import ProjectCard from '../components/timeline-page/ProjectCard';
import { useTimelineFocus, useSeen } from '../components/timeline-page/useTimelineFocus';
import { poses, shortNames, typeOf } from '../components/timeline-page/content';
import {
  Hero, Hud, Meter, Filters, Chip, Layout, Rail, Readout, Outline, Spine, Role, Neuron,
  RoleHead, Reveal, Place, Actions, Projects
} from '../styles/TimelineStyles';

const projects = timelineData.flatMap(role => role.subtimeline || []);
const types = ['All', ...new Set(projects.map(typeOf))];
const nameOf = role => shortNames[role.title] || role.title;

const scrollBehavior = () =>
  (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

const Timeline = () => {
  const { spine, role, lit, picked, focus } = useTimelineFocus();
  const { seen, mark } = useSeen(picked);
  const [filter, setFilter] = useState({ type: 'All', skill: null });
  const [navHeight, setNavHeight] = useState(0);

  // The overview sticks just below the site's navbar.
  useEffect(() => {
    const measure = () => setNavHeight(document.querySelector('nav')?.offsetHeight || 0);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Keep the current role visible in the horizontal overview on phones.
  useEffect(() => {
    const current = spine.current?.parentElement.querySelector('[aria-current]');
    if (current) {
      const bar = current.parentElement;
      bar.scrollLeft += current.getBoundingClientRect().left - bar.getBoundingClientRect().left - 4;
    }
  }, [role, spine]);

  const matches = (item, { type, skill }) =>
    (type === 'All' || typeOf(item) === type) &&
    (!skill || (item.tags || []).some(t => t.toLowerCase() === skill));

  // Filters only highlight; nothing is removed from the page.
  const pickType = type => {
    setFilter({ type, skill: null });
    if (type === 'All') return;
    const first = [...spine.current.querySelectorAll('[data-title]')].find(c => c.dataset.type === type);
    first?.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
  };
  const pickSkill = skill => setFilter(f => ({ type: 'All', skill: f.skill === skill ? null : skill }));

  const goTo = index => spine.current
    .querySelector(`[data-role="${index}"]`)
    .scrollIntoView({ behavior: scrollBehavior(), block: 'start' });

  const current = timelineData[role];
  const tracking = picked || nameOf(current);
  const read = projects.filter(p => seen.has(p.title)).length;

  return (
    <PageShell style={{ '--nav': `${navHeight}px` }}>
      <Hero>
        <Eyebrow>sequence 2017 → present · motion log</Eyebrow>
        <h1>My Journey</h1>
        <p>Each role is a layer in the network, newest first. Scroll to send the signal through it; the tracked figure mirrors whatever you are reading.</p>
        <Hud aria-live="polite">
          model trained on <b>{read}/{projects.length}</b> projects{read === projects.length && ' · converged ✓'}
          <Meter $value={read / projects.length} />
        </Hud>
      </Hero>

      <Filters role="group" aria-label="Highlight by type">
        {types.map(type => (
          <Chip key={type} type="button" aria-pressed={!filter.skill && filter.type === type} onClick={() => pickType(type)}>
            {type}
          </Chip>
        ))}
      </Filters>

      <Layout>
        <Rail>
          <TrackedFigure pose={poses[picked || current.title] || 'walk'} className="figure" />
          <Readout>tracking: {tracking}</Readout>
          <Outline aria-label="Timeline overview">
            {timelineData.map((item, index) => (
              <button type="button" key={item.title} aria-current={index === role || undefined} onClick={() => goTo(index)}>
                <b>{nameOf(item)}</b>
                <span>{item.date}</span>
              </button>
            ))}
          </Outline>
        </Rail>

        <Spine ref={spine}>
          {timelineData.map((item, index) => (
            <Role key={item.title} data-role={index} $lit={index < lit}>
              <Neuron aria-hidden="true" />
              <Reveal>
                <RoleHead>
                  <Eyebrow>layer {String(timelineData.length - index).padStart(2, '0')} · {item.date}</Eyebrow>
                  <h2>{item.title}</h2>
                  {item.location && <Place>◎ {item.location}</Place>}
                  <p>{item.description}</p>
                  {item.links?.length > 0 && (
                    <Actions>
                      {item.links.map(link => (
                        <Pill key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.text} ↗</Pill>
                      ))}
                    </Actions>
                  )}
                </RoleHead>
              </Reveal>
              {item.subtimeline && (
                <Projects>
                  {item.subtimeline.map(project => (
                    <ProjectCard
                      key={project.title}
                      item={project}
                      active={picked === project.title}
                      dimmed={!matches(project, filter)}
                      seen={seen.has(project.title)}
                      skill={filter.skill}
                      onSkill={pickSkill}
                      onFocus={focus}
                      onRead={mark}
                    />
                  ))}
                </Projects>
              )}
            </Role>
          ))}
        </Spine>
      </Layout>
    </PageShell>
  );
};

export default Timeline;
