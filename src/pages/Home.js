import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { Link } from 'react-router-dom';
import DripText from '../components/DripText';
import MotionCapture from '../components/MotionCapture';
import SkillNetwork from '../components/SkillNetwork';
import HangingProjects from '../components/HangingProjects';
import { PageShell, Panel, Pill, Tag, reveal, mono } from '../components/ui';
import homeContent from '../data/home-content.json';
import openSource from '../data/open-source.json';

const Hero = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 2rem;
  align-items: center;

  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
  }

  img {
    width: 110px;
    height: 110px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid ${({ theme }) => theme.accent};
    margin-bottom: 1rem;
  }

  h1 {
    font-size: clamp(2.2rem, 5vw, 3.6rem);
    line-height: 1.08;
    letter-spacing: -0.03em;
    margin-bottom: 0.4em; /* room for the drips */
  }

  p {
    color: ${({ theme }) => theme.textSecondary};
    font-size: 1.1rem;
  }
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1.25rem;
`;

const Icon = styled.a`
  font-size: 1.5rem;
  color: ${({ theme }) => theme.text};
`;

const Section = styled.section`
  margin-top: 3.5rem;
`;

const Status = styled.div`
  font: 14px ${mono};
  color: ${({ theme }) => theme.accent};
  min-height: 1.6em;
  margin-top: 0.5rem;
`;

const Works = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
`;

const Mentions = styled.p`
  margin-top: 1rem;
  text-align: center;
`;

const Media = styled.a`
  position: relative;
  display: block;
  margin-top: 0.6rem;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 10px;

  img { width: 100%; height: 100%; object-fit: cover; display: block; }

  span {
    position: absolute;
    left: 0.6rem;
    bottom: 0.6rem;
    font: 12px ${mono};
    padding: 0.2rem 0.7rem;
    border-radius: 20px;
    background: rgba(0, 0, 0, 0.75);
    color: #fff;
  }
`;

const Papers = styled.ul`
  list-style: none;

  li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.7rem 0; border-bottom: 1px solid ${({ theme }) => theme.border}; }
  small { display: block; font: 12px ${mono}; color: ${({ theme }) => theme.accent}; }
  a { white-space: nowrap; }
`;

const sweep = keyframes`
  to { transform: translateX(186%); }
`;

// Cards framed like tracking boxes.
const Work = styled(Panel)`
  position: relative;
  transition: transform 0.25s, border-color 0.25s;
  ${reveal}

  &:hover {
    transform: translateY(-6px);
    border-color: ${({ theme }) => theme.accent};
  }

  &::before, &::after {
    content: '';
    position: absolute;
    width: 14px;
    height: 14px;
    border: 2px solid ${({ theme }) => theme.accent};
  }

  &::before { top: 8px; left: 8px; border-width: 2px 0 0 2px; }
  &::after { bottom: 8px; right: 8px; border-width: 0 2px 2px 0; }

  h3 { margin: 0.4rem 0; font-size: 1.1rem; }
  small { font: 12px ${mono}; color: ${({ theme }) => theme.accent}; }
`;

const Scan = styled.div`
  height: 3px;
  margin: 0.9rem 0 0.7rem;
  overflow: hidden;
  background: ${({ theme }) => theme.border};

  &::after {
    content: '';
    display: block;
    width: 35%;
    height: 100%;
    background: linear-gradient(90deg, ${({ theme }) => theme.accent}, ${({ theme }) => theme.accent2});
    animation: ${sweep} 2.8s ease-in-out infinite alternate;
  }

  @media (prefers-reduced-motion: reduce) {
    &::after { animation: none; }
  }
`;

const statusLines = [
  'detecting: 11 joints',
  'model: production',
  'training on synthetic data',
  'tracking hands, bodies, instruments',
  'building: Lull, a quiet reader'
];

// A line that keeps changing while the visitor stays.
const LiveStatus = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setIndex(i => (i + 1) % statusLines.length), 3000);
    return () => clearInterval(timer);
  }, []);

  return <Status>&gt; {statusLines[index]}</Status>;
};

const About = styled(Section)`
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 2.5rem;

  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
  }

  p {
    margin-bottom: 1rem;
  }

  ul {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 2rem;
  }

  li {
    padding: 0.35rem 0.9rem;
    border-radius: 20px;
    border: 1px solid ${({ theme }) => theme.border};
    background: ${({ theme }) => theme.card};
    font-size: 0.9rem;
  }
`;

// Only what a visitor can open and use; code-only projects are listed underneath.
const projects = openSource.featured;

const Home = () => {
  const { profile, skills, work, research } = homeContent;
  const { socialLinks, resumes } = profile;
  const skillList = useMemo(() => Object.values(skills).flat(), [skills]);
  const projectsRef = useRef(null);

  return (
    <PageShell>
      <Hero>
        <div>
          <img src={profile.images.front} alt={profile.name} />
          <h1>{profile.headline} <DripText text={profile.headlineDrip} /></h1>
          <p>{profile.name} · {profile.title}</p>
          <LiveStatus />
          <Row>
            <Pill as="button" type="button" $solid onClick={() => projectsRef.current.scrollIntoView({ behavior: 'smooth' })}>
              Try my projects
            </Pill>
            {Object.entries(resumes).map(([length, url]) => (
              <Pill key={length} href={url} target="_blank" rel="noopener noreferrer">
                {length} resume
              </Pill>
            ))}
            <Pill as={Link} to="/contact/">Contact</Pill>
          </Row>
          <Row>
            {['github', 'linkedin', 'instagram'].map(site => (
              <Icon key={site} href={socialLinks[site]} target="_blank" rel="noopener noreferrer" aria-label={site}>
                <i className={`fab fa-${site}`}></i>
              </Icon>
            ))}
          </Row>
        </div>
        <MotionCapture skills={skillList} />
      </Hero>

      <div ref={projectsRef}>
        <HangingProjects title="Try my projects" projects={projects} />
      </div>
      <Mentions>
        More open source:{' '}
        {openSource.more.map((project, i) => (
          <React.Fragment key={project.name}>
            {i > 0 && ' · '}
            <a href={project.codeUrl} target="_blank" rel="noopener noreferrer">{project.name}</a>
          </React.Fragment>
        ))}
      </Mentions>

      <Section>
        <h2>Work</h2>
        <Works>
          {work.map(item => (
            <Work key={item.title}>
              <h3>{item.title}</h3>
              {item.videoUrl ? (
                <Media href={item.videoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Watch the ${item.title} demo`}>
                  <img src={item.image} alt="" loading="lazy" />
                  <span>▶ Watch demo</span>
                </Media>
              ) : (
                <Media as="div">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </Media>
              )}
              <p>{item.description}</p>
              <Scan />
              <Tag>{item.status}</Tag>
            </Work>
          ))}
        </Works>
        <p><Link to="/timeline/">See the full timeline →</Link></p>
      </Section>

      <Section>
        <h2>Research</h2>
        <Papers>
          {research.map(paper => (
            <li key={paper.title}>
              <span>{paper.title}<small>{paper.venue}</small></span>
              <a href={paper.url} target="_blank" rel="noopener noreferrer">Read →</a>
            </li>
          ))}
        </Papers>
      </Section>

      <About>
        <div>
          <h2>About</h2>
          {profile.about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <div>
          <h2>Hobbies</h2>
          <ul>{profile.hobbies.map(hobby => <li key={hobby}>{hobby}</li>)}</ul>
        </div>
      </About>

      <Section>
        <h2>Skills, as a network</h2>
        <Panel>
          <SkillNetwork skills={skills} />
        </Panel>
      </Section>
    </PageShell>
  );
};

export default Home;
