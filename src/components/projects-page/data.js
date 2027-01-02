// Turns the two data sources into one list of projects, grouped for display.
import openSource from '../../data/open-source.json';
import { timelineData } from '../../constants/timelineData';

const spelling = {
  vision: 'Computer Vision',
  'computer vision': 'Computer Vision',
  'deep learning': 'Deep learning',
  python: 'Python',
  pytorch: 'PyTorch',
  blender: 'Blender',
  research: 'Research',
  'reinforcement learning': 'Reinforcement learning'
};

export const projects = [];
export const groups = [];

const add = (group, project) => {
  const tags = [...new Set((project.tags || []).map(t => spelling[t.toLowerCase()] || t))];
  const item = { ...project, tags, id: projects.length };
  projects.push(item);
  group.items.push(item);
};

const open = { title: 'Open source', meta: 'on GitHub', text: '', links: [], items: [] };
// `cluster` says where a project lives on the page: a hanging card, the small experiments, or neither.
[...openSource.featured, ...openSource.more].forEach(p => add(open, {
  ...p,
  cluster: openSource.featured.includes(p) ? p.name : 'more',
  category: p.category || 'Open source',
  links: [...(p.tryUrl ? [{ url: p.tryUrl, text: p.tryText }] : []), ...(p.videosUrl ? [{ url: p.videosUrl, text: '▶ Watch the videos' }] : []), ...(p.codeUrl ? [{ url: p.codeUrl, text: 'View code' }] : [])]
}));
groups.push(open);

// Every role except the degree; a role without sub-projects counts as one project.
timelineData.filter(role => !role.title.startsWith('BTech')).forEach(role => {
  const research = /Research/.test(role.title);
  const group = {
    title: role.title,
    meta: [role.date, role.location].filter(Boolean).join(' · '),
    text: role.subtimeline ? role.description : '',
    links: role.links || [],
    items: []
  };
  const items = role.subtimeline || [{ title: role.title, description: role.description, type: 'AI Research' }];
  items.forEach(item => {
    const videos = [].concat(item.video || []);
    let cluster = /Captury/.test(role.title) ? 'captury' : 'other';
    if (item.title.startsWith('Published')) cluster = 'research';
    add(group, {
      cluster,
      name: item.title,
      description: item.description,
      category: research ? 'Research' : 'Work',
      type: item.type,
      status: item.status,
      date: item.date || role.date,
      tags: item.tags,
      image: item.image || null,
      thumbnail: videos[0]?.thumbnail,
      links: [...videos.map(v => ({ url: v.url, text: `▶ ${v.description}` })), ...(item.links || [])]
    });
  });
  groups.push(group);
});

const tally = {};
projects.forEach(p => p.tags.forEach(t => { tally[t] = (tally[t] || 0) + 1; }));
export const tagCounts = tally;
export const tagNames = Object.keys(tally).sort((a, b) => tally[b] - tally[a] || a.localeCompare(b));
