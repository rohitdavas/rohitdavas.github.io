import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Link, useNavigate } from 'react-router-dom';
import { drawJourney } from '../components/zen/cosmos';

// Box breathing: four equal sides, four seconds each.
const SECONDS = 4;
const PHASES = ['Inhale', 'Hold', 'Exhale', 'Hold'];
// The Buddha's words, one line to each edge in the order the light travels:
// up the left, across the top, down the right and back along the bottom.
// Each is placed so that none reads upside down.
const VERSE = [
  { text: 'Given is the birth,', at: 'translate(-6 50) rotate(-90)' },
  { text: 'lived is a pure life,', at: 'translate(50 -6)' },
  { text: 'what is to be done is done,', at: 'translate(106 50) rotate(90)' },
  { text: 'there is nothing more to be done.', at: 'translate(50 106)' }
];
// A short sitting: five rounds of the box, 80 seconds.
const STEPS = 4 * 5;

// Covers the navbar and everything else. Its calm colours stay the same in every theme.
const Screen = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3.5vmin;
  background: radial-gradient(circle at 50% 42%, #1d3440 0%, #121f2b 55%, #0c141d 100%);
  color: #d8e7e4;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  user-select: none;
`;

const Box = styled.div`
  position: relative;
  width: min(68vmin, 48vh, 440px);
  margin: 2.5rem 0 3rem;
  aspect-ratio: 1;
  border: 1px solid #a9d6c933;
  border-radius: 12%;

  svg {
    position: absolute;
    inset: -1px;
    width: calc(100% + 2px);
    height: calc(100% + 2px);
    overflow: visible;
  }
`;

// The window onto the journey. It breathes: growing on the inhale, shrinking on the exhale.
const Orb = styled.canvas`
  position: absolute;
  top: 6%;
  left: 6%;
  width: 88%;
  height: 88%;
  border-radius: 50%;
  box-shadow: 0 0 40px #8fcbbd22;
  transform: scale(0.62);
`;

const Words = styled.div`
  text-align: center;
  min-height: 5rem;

  p {
    font-size: clamp(1.2rem, 3.5vmin, 1.6rem);
    font-weight: 300;
    letter-spacing: 0.18em;
  }

  span {
    display: block;
    margin-top: 0.4rem;
    font-size: 1.1rem;
    font-weight: 300;
    color: #8fa9ac;
  }
`;

const Again = styled.button`
  background: none;
  border: 1px solid #a9d6c955;
  border-radius: 50%;
  width: 3.4rem;
  height: 3.4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a9d6c9;
  cursor: pointer;
  visibility: ${({ $show }) => ($show ? 'visible' : 'hidden')};
  opacity: ${({ $show }) => ($show ? 1 : 0)};
  transition: opacity 2s 1s;

  &:hover,
  &:focus-visible {
    background: #a9d6c91a;
  }
`;

const Leave = styled(Link)`
  position: absolute;
  top: 1rem;
  right: 1.25rem;
  padding: 0.5rem;
  color: #d8e7e4;
  opacity: 0.25;
  font-size: 1.6rem;
  line-height: 1;
  text-decoration: none;

  &:hover,
  &:focus-visible {
    opacity: 1;
    color: #d8e7e4;
  }
`;

const ease = x => (1 - Math.cos(Math.PI * x)) / 2;

const size = scale => `scale(${scale})`;

const Zen = () => {
  const navigate = useNavigate();
  const orb = useRef(null);
  const trace = useRef(null);
  const verse = useRef([]);
  const author = useRef(null);
  const guide = useRef(null);
  const word = useRef(null);
  const count = useRef(null);
  const [round, setRound] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && navigate('/');
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Keep the screen awake while breathing, where the browser allows it.
    let lock;
    let left = false;
    const stayAwake = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock?.request('screen').then(l => (left ? l.release() : (lock = l))).catch(() => {});
    };
    stayAwake();
    document.addEventListener('visibilitychange', stayAwake);

    const canvas = orb.current;
    canvas.width = canvas.height = Math.round(canvas.clientWidth * (window.devicePixelRatio || 1));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = elapsed => drawJourney(canvas, elapsed, still);

    // Let the box and circle come to rest, then say well done.
    const finish = () => {
      left = true;
      lock?.release();
      lock = undefined;
      show(SECONDS * STEPS - 0.01);
      canvas.style.transition = 'transform 3s ease-in-out';
      canvas.style.transform = size(0.85);
      trace.current.style.strokeDashoffset = 0;
      guide.current.style.opacity = 0;
      verse.current.forEach(line => { line.style.opacity = 0.7; });
      author.current.style.opacity = 0.6;
      word.current.textContent = 'Well done';
      count.current.textContent = 'So small, and still part of it all.';
      setDone(true);
    };

    canvas.style.transition = 'none';
    author.current.style.opacity = 0;
    guide.current.style.opacity = 1;
    word.current.textContent = PHASES[0];
    count.current.textContent = '';
    let frame;
    let start;
    const tick = now => {
      start ??= now;
      const elapsed = (now - start) / 1000;
      if (elapsed >= SECONDS * STEPS) {
        finish();
        return;
      }
      const t = elapsed % (SECONDS * 4);
      const side = Math.floor(t / SECONDS);
      const part = t / SECONDS - side;
      verse.current.forEach((line, i) => { line.style.opacity = i === side ? 0.85 : 0; });
      const breath = [ease(part), 1, 1 - ease(part), 0][side];
      canvas.style.transform = size(0.62 + breath * 0.38);
      show(elapsed);
      // A light goes once round the box, one side for each phase.
      const around = t / (SECONDS * 4);
      trace.current.style.strokeDashoffset = 1 - around;
      const at = trace.current.getPointAtLength(around * trace.current.getTotalLength());
      guide.current.setAttribute('cx', at.x);
      guide.current.setAttribute('cy', at.y);
      if (word.current.textContent !== PHASES[side]) word.current.textContent = PHASES[side];
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      left = true;
      cancelAnimationFrame(frame);
      lock?.release();
      document.removeEventListener('visibilitychange', stayAwake);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [navigate, round]);

  return (
    <Screen>
      <Leave to="/" aria-label="Leave Zen mode" title="Leave (Esc)">×</Leave>
      <Box>
        <Orb ref={orb} aria-hidden="true" />
        <svg viewBox="0 0 100 100">
          {/* starts at the lower left and goes up, so inhaling rises */}
          <path
            ref={trace}
            d="M0 88 V12 Q0 0 12 0 H88 Q100 0 100 12 V88 Q100 100 88 100 H12 Q0 100 0 88 Z"
            pathLength="1"
            fill="none"
            stroke="#a9d6c9"
            strokeWidth="0.6"
            strokeDasharray="1"
            strokeDashoffset="1"
          />
          <circle ref={guide} cx="0" cy="88" r="1.8" fill="#e6f4ee" />
          <g fill="#e6f4ee" fontSize="4.6" fontWeight="300" textAnchor="middle">
            {VERSE.map(({ text, at }, i) => (
              <text
                key={text}
                ref={line => { verse.current[i] = line; }}
                transform={at}
                dominantBaseline="middle"
                opacity="0"
                style={{ transition: 'opacity 1.2s' }}
              >
                {text}
              </text>
            ))}
            <text ref={author} x="50" y="115" fontSize="3.8" opacity="0" style={{ transition: 'opacity 2s' }}>— Buddha</text>
          </g>
        </svg>
      </Box>
      <Words>
        <p ref={word} aria-live="polite">Inhale</p>
        <span ref={count} />
      </Words>
      <Again
        type="button"
        aria-label="Start again"
        title="Start again"
        $show={done}
        onClick={() => {
          setDone(false);
          setRound(r => r + 1);
        }}
      >
        {/* a circling arrow: start again, without words */}
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
          <path d="M6.5 3v4h4" />
        </svg>
      </Again>
    </Screen>
  );
};

export default Zen;
