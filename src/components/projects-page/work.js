// What hangs under Try My Work, built from the same data as the network.
import openSource from '../../data/open-source.json';
import { projects } from './data';

const captury = 'https://captury.com/';
const inCluster = key => projects.filter(p => p.cluster === key);

const labelFor = url => {
  if (/youtube|drive\.google/.test(url)) return 'Demo';
  if (/doc\./.test(url)) return 'Docs';
  if (/springer|ieee/.test(url)) return 'Read';
  return null;
};

// One line in a list: a name, a short note and where it leads.
export const rowFor = p => {
  if (p.cluster === 'research') {
    return { id: p.id, name: p.description, note: p.name.replace('Published in ', ''), links: p.links.map(l => ({ url: l.url, text: 'Read' })) };
  }
  const own = p.links.filter(l => labelFor(l.url));
  const links = own.length
    ? own.map((l, i) => ({ url: l.url, text: own.length > 1 ? `${labelFor(l.url)} ${i + 1}` : labelFor(l.url) }))
    : [{ url: captury, text: 'Captury' }];
  return { id: p.id, name: p.name, note: p.status || p.date, links };
};

export const cards = [
  {
    key: 'captury',
    title: 'Captury',
    art: 'walker',
    kicker: 'AI Engineer · 2021 to now',
    blurb: 'Markerless motion tracking, built from scratch and in daily use by clients.',
    url: captury,
    cta: 'captury.com',
    items: inCluster('captury'),
    preview: inCluster('captury').filter(p => p.type === 'AI' && p.status === 'In Production'),
    all: `all ${inCluster('captury').length} pieces`
  },
  {
    key: 'research',
    title: 'Research papers',
    art: 'privacy',
    color: '#a86fd0',
    kicker: 'With NII, Japan and IIT Jammu',
    blurb: 'Publications on location privacy with smart data agents.',
    items: inCluster('research'),
    preview: inCluster('research'),
    all: 'paper titles'
  },
  ...openSource.featured.map(p => ({
    key: p.name,
    title: p.name,
    art: p.art,
    color: p.color,
    kicker: p.kicker || 'Open source',
    live: true, // the card itself gets a button to open it
    blurb: p.description,
    short: p.blurb,
    url: p.tryUrl || p.codeUrl,
    cta: p.tryText || 'View code',
    code: p.codeUrl,
    videos: p.videosUrl,
    items: inCluster(p.name),
    preview: [],
    all: 'more'
  }))
];

export const experiments = inCluster('more');
