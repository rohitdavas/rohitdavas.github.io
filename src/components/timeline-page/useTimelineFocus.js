import { useCallback, useEffect, useRef, useState } from 'react';

// Follows the reader: which role is on the reading line, how far the signal has
// travelled down the spine, and which project card has the reader's attention.
export const useTimelineFocus = () => {
  const spine = useRef(null);
  const [position, setPosition] = useState({ role: 0, lit: 0 });
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    const touch = window.matchMedia('(hover: none)').matches;
    const update = () => {
      const node = spine.current;
      if (!node) return;
      const line = window.innerHeight * 0.55;
      const roles = [...node.querySelectorAll('[data-role]')];
      let lit = roles.filter(r => r.getBoundingClientRect().top < line).length;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) lit = roles.length;
      const role = Math.max(0, lit - 1);
      setPosition(p => (p.role === role && p.lit === lit ? p : { role, lit }));

      const box = node.getBoundingClientRect();
      node.style.setProperty('--signal', `${Math.max(0, Math.min(box.height, line - box.top))}px`);

      const cards = [...node.querySelectorAll('[data-title]')];
      if (touch) {
        // No hover on touch screens: the card on the reading line is in focus.
        const card = cards.find(c => {
          const r = c.getBoundingClientRect();
          return r.top <= line && r.bottom >= line;
        });
        setPicked(card ? card.dataset.title : null);
      } else {
        setPicked(title => {
          const card = cards.find(c => c.dataset.title === title);
          if (!card) return null;
          const r = card.getBoundingClientRect();
          return r.bottom < 0 || r.top > window.innerHeight ? null : title;
        });
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return { spine, ...position, picked, focus: setPicked };
};

const storageKey = 'timeline-seen';
const load = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(storageKey)) || []);
  } catch {
    return new Set();
  }
};

// Remembers, between visits, which projects the visitor has stopped to read.
export const useSeen = picked => {
  const [seen, setSeen] = useState(load);

  const mark = useCallback(title => {
    setSeen(previous => (previous.has(title) ? previous : new Set(previous).add(title)));
  }, []);

  useEffect(() => {
    if (!picked) return undefined;
    const dwell = setTimeout(() => mark(picked), 700);
    return () => clearTimeout(dwell);
  }, [picked, mark]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify([...seen]));
    } catch {
      // Storage can be unavailable; the meter then lasts for this visit only.
    }
  }, [seen]);

  return { seen, mark };
};
