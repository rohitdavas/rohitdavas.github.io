import React, { useState } from 'react';
import { Pill, Tag } from '../ui';
import { Card, Reveal, Media, Play, Caption, Meta, Type, Status, When, Tags, Actions } from '../../styles/TimelineStyles';
import { poses, typeOf } from './content';

const external = { target: '_blank', rel: 'noopener noreferrer' };
const youtubeId = url => url.match(/youtube\.com\/watch\?v=([\w-]+)/)?.[1];
const asset = path => `${process.env.PUBLIC_URL}/${path}`;

// Timeline images have small "tl-" copies; fall back to the original if one is missing.
const Picture = ({ path, alt }) => {
  const small = path.replace(/([^/]+)\.\w+$/, 'tl-$1.jpg');
  return (
    <Media>
      <img
        src={asset(small)}
        alt={alt}
        loading="lazy"
        onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = asset(path); }}
      />
    </Media>
  );
};

const Video = ({ video, id }) => {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <Media>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={video.description || 'YouTube video'}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        />
      </Media>
    );
  }

  const play = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    setPlaying(true);
  };

  return (
    <Media as="a" href={video.url} onClick={play} {...external}>
      <img src={video.thumbnail} alt={video.description || 'Video thumbnail'} loading="lazy" />
      <Play aria-hidden="true">▶</Play>
      {video.description && <Caption>{video.description}</Caption>}
    </Media>
  );
};

const ProjectCard = ({ item, active, dimmed, seen, skill, onSkill, onFocus, onRead }) => {
  const videos = item.video ? [].concat(item.video) : [];
  const embeds = videos.filter(v => youtubeId(v.url));
  const demos = videos.filter(v => !youtubeId(v.url));
  const links = item.links || [];

  return (
    <Reveal>
      <Card
        data-title={item.title}
        data-type={typeOf(item)}
        data-pose={poses[item.title] || 'walk'}
        $active={active}
        $dimmed={dimmed}
        onPointerEnter={() => onFocus(item.title)}
        onPointerLeave={() => onFocus(null)}
        onFocus={() => onFocus(item.title)}
        onClick={() => { onFocus(item.title); onRead(item.title); }}
      >
        {embeds.map(v => <Video key={v.url} video={v} id={youtubeId(v.url)} />)}
        {item.image && <Picture path={item.image} alt={item.title} />}
        <header>
          <Meta>
            {item.type && <Type>{item.type}</Type>}
            {item.status && <Status $wip={item.status === 'In Progress'}>Status: {item.status}</Status>}
          </Meta>
          <h4>{item.title}</h4>
          {item.date && <When>{item.date}</When>}
        </header>
        <p>{item.description}</p>
        {item.achievements && <ul>{item.achievements.map(a => <li key={a}>{a}</li>)}</ul>}
        {item.tags && (
          <Tags>
            {item.tags.map(tag => (
              <Tag
                as="button"
                type="button"
                key={tag}
                aria-pressed={skill === tag.toLowerCase()}
                onClick={() => onSkill(tag.toLowerCase())}
              >
                {tag}
              </Tag>
            ))}
          </Tags>
        )}
        {demos.length + links.length > 0 && (
          <Actions>
            {demos.map(v => <Pill key={v.url} href={v.url} {...external}>▶ {v.description || 'Watch video'}</Pill>)}
            {links.map(l => <Pill key={l.url} href={l.url} {...external}>{l.text} ↗</Pill>)}
          </Actions>
        )}
        {seen && <small>✓ tracked</small>}
      </Card>
    </Reveal>
  );
};

export default ProjectCard;
