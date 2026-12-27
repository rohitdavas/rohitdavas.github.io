// A small looping illustration of what each project does.
import React, { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';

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
const flow = keyframes`
  from { transform: translateX(0); opacity: 0; }
  20%, 80% { opacity: 1; }
  to { transform: translateX(34px); opacity: 0; }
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

// Words in one language travel across and arrive as English, then are read out.
const words = [['本', 'Book'], ['Livre', 'Book'], ['किताब', 'Book'], ['Buch', 'Book'], ['책', 'Book']];
const Dot = styled.circle`
  fill: currentColor;
  ${moving} { animation: ${flow} 1.2s linear infinite; animation-delay: ${({ $i }) => $i * 0.4}s; animation-fill-mode: backwards; }
`;
const Translating = () => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setIndex(i => (i + 1) % words.length), 2200);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <rect className="paper" x="2" y="14" width="46" height="36" rx="6" />
      <text x="25" y="37">{words[index][0]}</text>
      {[0, 1, 2].map(i => <Dot key={i} $i={i} cx="54" cy="32" r="2.5" />)}
      <rect className="paper" x="96" y="14" width="46" height="36" rx="6" />
      <text x="119" y="37">{words[index][1]}</text>
    </>
  );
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

const scenes = {
  reading: [Reading, '0 0 120 64'],
  translating: [Translating, '0 0 144 64'],
  route: [Route, '0 0 144 64'],
  fitting: [Fitting, '0 0 144 64'],
  painting: [Painting, '0 0 144 64'],
  radar: [Radar, '0 0 144 64']
};

const ProjectArt = ({ art, color }) => {
  if (!scenes[art]) return null;
  const [Scene, box] = scenes[art];
  return (
    <Svg viewBox={box} $color={color} aria-hidden="true">
      <Scene />
    </Svg>
  );
};

export default ProjectArt;
