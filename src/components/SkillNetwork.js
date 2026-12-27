import React, { useCallback } from 'react';
import styled, { useTheme } from 'styled-components';
import useCanvas, { line, dot } from './useCanvas';

const Canvas = styled.canvas`
  display: block;
  width: 100%;
  height: 460px;
  touch-action: pan-y;
`;

const HiddenList = styled.ul`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
`;

// Each skill category is one layer of the network.
const SkillNetwork = ({ skills }) => {
  const theme = useTheme();

  const draw = useCallback((g, width, height, seconds, pointer) => {
    const { accent, heading } = theme;
    const narrow = width < 600;
    const margin = narrow ? 40 : 80;
    const layers = Object.values(skills);
    const nodes = layers.map((layer, i) => layer.map((name, j) => ({
      name,
      at: [margin + i * (width - margin * 2) / (layers.length - 1), (j + 0.7) * height / (layer.length + 0.5)]
    })));
    const all = nodes.flat();
    const near = all.find(node => Math.hypot(node.at[0] - pointer.x, node.at[1] - pointer.y) < 30);

    nodes.slice(0, -1).forEach((layer, i) => layer.forEach((from, j) => nodes[i + 1].forEach((to, k) => {
      const lit = near && (near === from || near === to);
      line(g, from.at, to.at, lit ? accent : `${accent}2e`, lit ? 2 : 1);
      if ((i + j + k) % 3 === 0) {
        const raw = (seconds * 0.5 + j * 0.17 + k * 0.31 - i * 0.33) % 1;
        const along = raw < 0 ? raw + 1 : raw;
        dot(g, [from.at[0] + (to.at[0] - from.at[0]) * along, from.at[1] + (to.at[1] - from.at[1]) * along], 2.5, accent);
      }
    })));

    g.textAlign = 'center';
    g.font = `${narrow ? 11 : 13}px -apple-system, "Segoe UI", sans-serif`;
    all.forEach(node => {
      const [x, y] = node.at;
      dot(g, node.at, node === near ? 15 : 9 + Math.sin(seconds * 2 + y) * 2, node === near ? heading : accent);
      g.fillStyle = heading;
      // One word per line on narrow screens keeps the layers apart.
      (narrow ? node.name.split(' ') : [node.name]).forEach((part, i) => g.fillText(part, x, y + 26 + i * 12));
    });
    g.textAlign = 'left';
  }, [theme, skills]);

  const ref = useCanvas(draw);

  return (
    <>
      <Canvas ref={ref} aria-hidden="true" />
      <HiddenList>
        {Object.values(skills).flat().map(skill => <li key={skill}>{skill}</li>)}
      </HiddenList>
    </>
  );
};

export default SkillNetwork;
