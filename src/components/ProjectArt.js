// A small looping illustration of what each project does.
import React, { useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { ReactComponent as TranslatorIcon } from '../assets/icon-translator.svg';

const Svg = styled.svg`
  display: block;
  width: 100%;
  height: 64px;
  color: ${({ $color }) => $color};

  .paper { fill: currentColor; opacity: 0.12; }
  .ink { stroke: currentColor; stroke-width: 2.5; fill: none; stroke-linecap: round; }
  .faint { opacity: 0.35; }
  text { fill: currentColor; font: 600 15px -apple-system, "Segoe UI", sans-serif; text-anchor: middle; }
`;

const read = keyframes`
  0% { stroke-dashoffset: 40; }
  25%, 90% { stroke-dashoffset: 0; }
  100% { stroke-dashoffset: 40; opacity: 0; }
`;
const turn = keyframes`
  0%, 70% { transform: scaleX(1); opacity: 0; }
  72% { opacity: 0.5; }
  100% { transform: scaleX(-1); opacity: 0; }
`;
const drive = keyframes`
  from { offset-distance: 0%; }
  to { offset-distance: 100%; }
`;
const draw = keyframes`
  0% { stroke-dashoffset: 240; }
  60%, 100% { stroke-dashoffset: 0; }
`;
const paint = keyframes`
  to { filter: hue-rotate(360deg); }
`;
const scan = keyframes`
  to { transform: rotate(360deg); }
`;

const bow = keyframes`
  from { transform: translateX(-16px); }
  to { transform: translateX(16px); }
`;

const moving = `@media (prefers-reduced-motion: no-preference)`;

// Lines of an open book light up one after another, then the page turns.
const Line = styled.path`
  stroke-dasharray: 40;
  ${moving} { animation: ${read} 6s linear infinite; animation-delay: ${({ $i }) => $i * 0.7}s; animation-fill-mode: backwards; }
`;
const Page = styled.path`
  transform-origin: 60px 0;
  opacity: 0;
  ${moving} { animation: ${turn} 6s ease-in infinite; }
`;
const Reading = () => (
  <>
    <path className="paper" d="M60 12 Q40 4 14 10 V56 Q40 50 60 58 Q80 50 106 56 V10 Q80 4 60 12Z" />
    <path className="ink" d="M60 12 V58" />
    {[22, 32, 42, 22, 32, 42].map((y, i) => (
      <React.Fragment key={i}>
        <path className="ink faint" d={`M${i < 3 ? 20 : 68} ${y} h32`} />
        <Line className="ink" $i={i} d={`M${i < 3 ? 20 : 68} ${y} h32`} />
      </React.Fragment>
    ))}
    <Page className="paper" d="M60 12 Q80 4 106 10 V56 Q80 50 60 58Z" />
  </>
);

// Pages in many languages become English and then sound. It is its own drawing,
// so the colours and fonts of the other scenes do not apply to it.
const TranslatorSvg = styled(TranslatorIcon)`
  display: block;
  width: 100%;
  height: 64px;
`;
const Translating = () => {
  const svg = useRef(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) svg.current.pauseAnimations();
  }, []);
  return <TranslatorSvg ref={svg} aria-hidden="true" />;
};

const Truck = styled.circle`
  fill: currentColor;
  offset-path: path('M10 50 C35 5 55 60 75 30 S120 5 135 40');
  ${moving} { animation: ${drive} 3.5s ease-in-out infinite alternate; }
`;
const Route = () => (
  <>
    <path className="ink faint" strokeDasharray="4 6" d="M10 50 C35 5 55 60 75 30 S120 5 135 40" />
    {[[10, 50], [75, 30], [135, 40]].map(([x, y]) => <circle key={x} className="ink" cx={x} cy={y} r="4" />)}
    <Truck r="6" />
  </>
);

const Curve = styled.path`
  stroke-dasharray: 240;
  ${moving} { animation: ${draw} 4s ease-out infinite; }
`;
const Fitting = () => (
  <>
    {[[14, 46], [30, 26], [48, 20], [66, 34], [84, 46], [102, 36], [122, 16]].map(([x, y]) => <circle key={x} className="paper" style={{ opacity: 0.7 }} cx={x} cy={y} r="3" />)}
    <Curve className="ink" d="M10 52 C30 10 55 8 72 36 S105 55 132 8" />
  </>
);

const Strokes = styled.g`
  ${moving} { animation: ${paint} 6s linear infinite; }
`;
const Painting = () => (
  <Strokes>
    {['M10 44 Q35 6 60 34 T116 24', 'M20 54 Q48 26 76 48 T134 38', 'M16 26 Q50 -2 84 20 T138 16'].map((d, i) => (
      <Curve key={d} className="ink" style={{ strokeWidth: 7, opacity: 0.85 - i * 0.25, animationDelay: `${i * 0.5}s` }} d={d} />
    ))}
  </Strokes>
);

const Sweep = styled.path`
  transform-origin: 72px 32px;
  ${moving} { animation: ${scan} 3s linear infinite; }
`;
const Radar = () => (
  <>
    {[10, 20, 29].map(r => <circle key={r} className="ink faint" cx="72" cy="32" r={r} />)}
    <Sweep className="paper" style={{ opacity: 0.45 }} d="M72 32 L72 3 A29 29 0 0 1 97 18Z" />
    <circle className="paper" style={{ opacity: 1 }} cx="88" cy="24" r="3" />
  </>
);

// A tracked figure walking on the spot.
const Walker = () => {
  const bones = useRef(null);
  const joints = useRef(null);
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame;
    const pose = (ms) => {
      const t = still ? 1 : ms / 420;
      const hip = [72, 34 + Math.abs(Math.cos(t)) * 2];
      const neck = [hip[0] + 1, hip[1] - 18];
      const head = [neck[0] + 1, neck[1] - 6];
      const limb = (from, a, b, l) => {
        const mid = [from[0] + Math.sin(a) * l, from[1] + Math.cos(a) * l];
        return [from, mid, [mid[0] + Math.sin(a + b) * l, mid[1] + Math.cos(a + b) * l]];
      };
      const limbs = [0, Math.PI].flatMap(p => [
        limb(hip, Math.sin(t + p) * 0.55, -0.35 - Math.max(0, Math.cos(t + p)) * 0.7, 13),
        limb(neck, -Math.sin(t + p) * 0.6, 0.5, 10)
      ]);
      bones.current.setAttribute('d', [[hip, neck, head], ...limbs].map(l => `M${l.map(p => p.join(' ')).join('L')}`).join(''));
      [hip, neck, head, ...limbs.flatMap(l => l.slice(1))].forEach(([x, y], i) => {
        joints.current.children[i].setAttribute('cx', x);
        joints.current.children[i].setAttribute('cy', y);
      });
      if (!still) frame = requestAnimationFrame(pose);
    };
    pose(0);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <>
      <path className="ink faint" d="M14 60h116" />
      <path className="ink" ref={bones} />
      <g ref={joints}>{Array.from({ length: 11 }, (_, i) => <circle key={i} fill="currentColor" r="2.4" />)}</g>
    </>
  );
};

// A real location among decoys that come and go.
const hide = keyframes`
  0%, 100% { opacity: 0; }
  50% { opacity: 0.5; }
`;
const ping = keyframes`
  from { transform: scale(0.4); opacity: 1; }
  to { transform: scale(1.8); opacity: 0; }
`;
const Decoy = styled.circle`
  fill: currentColor;
  opacity: 0.4;
  ${moving} { animation: ${hide} 2.4s ease-in-out infinite backwards; animation-delay: ${({ $i }) => $i * 0.8}s; }
`;
const Ping = styled.circle`
  transform-origin: 72px 32px;
  ${moving} { animation: ${ping} 2.4s ease-out infinite; }
`;
const Privacy = () => (
  <>
    {[16, 32, 48].map(y => <path key={y} className="ink faint" d={`M6 ${y}h132`} />)}
    {[36, 72, 108].map(x => <path key={x} className="ink faint" d={`M${x} 4v56`} />)}
    <Ping className="ink" cx="72" cy="32" r="14" />
    <circle fill="currentColor" cx="72" cy="32" r="5" />
    {[[48, 20], [100, 42], [92, 16]].map(([x, y], i) => <Decoy key={x} $i={i} cx={x} cy={y} r="4" />)}
  </>
);

// A bow drawn back and forth across the strings.
const Bow = styled.path`
  ${moving} { animation: ${bow} 1.8s ease-in-out infinite alternate; }
`;
const Violin = () => (
  <>
    <path className="paper" d="M20 32 C20 12 42 14 50 22 C56 26 60 22 66 20 C84 14 92 22 92 32 C92 42 84 50 66 44 C60 42 56 38 50 42 C42 50 20 52 20 32Z" />
    <path className="ink" d="M20 32 C20 12 42 14 50 22 C56 26 60 22 66 20 C84 14 92 22 92 32 C92 42 84 50 66 44 C60 42 56 38 50 42 C42 50 20 52 20 32Z" />
    <path className="ink" d="M92 32 H126 a5 5 0 1 0 -5 -5" />
    {[29, 32, 35].map(y => <path key={y} className="ink faint" style={{ strokeWidth: 1 }} d={`M32 ${y} H122`} />)}
    <Bow className="ink" d="M62 4 L78 60" />
  </>
);

const scenes = {
  violin: [Violin, '0 0 144 64'],
  walker: [Walker, '0 0 144 64'],
  privacy: [Privacy, '0 0 144 64'],
  reading: [Reading, '0 0 120 64'],
  route: [Route, '0 0 144 64'],
  fitting: [Fitting, '0 0 144 64'],
  painting: [Painting, '0 0 144 64'],
  radar: [Radar, '0 0 144 64']
};

const ProjectArt = ({ art, color }) => {
  if (art === 'translating') return <Translating />;
  if (!scenes[art]) return null;
  const [Scene, box] = scenes[art];
  return (
    <Svg viewBox={box} $color={color} aria-hidden="true">
      <Scene />
    </Svg>
  );
};

export default ProjectArt;
