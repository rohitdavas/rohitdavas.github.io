import React, { useCallback } from 'react';
import styled, { useTheme } from 'styled-components';
import useCanvas, { line, dot } from './useCanvas';

const Canvas = styled.canvas`
  display: block;
  width: 100%;
  height: 440px;
  touch-action: pan-y;
  border: 1px solid ${({ theme }) => theme.accent}55;
  border-radius: 18px;
  background: linear-gradient(${({ theme }) => theme.accent}14 1px, transparent 1px) 0 0 / 100% 32px;
`;

// A walking skeleton whose tracked joints call out skills.
const MotionCapture = ({ skills }) => {
  const theme = useTheme();

  const draw = useCallback((g, width, height, seconds) => {
    const { accent, text, primary } = theme;
    const step = seconds * 3;
    const center = width / 2;
    const top = 70 - Math.abs(Math.sin(step)) * 10;
    const limb = (from, angle1, length1, angle2, length2) => {
      const middle = [from[0] + Math.sin(angle1) * length1, from[1] + Math.cos(angle1) * length1];
      return [middle, [middle[0] + Math.sin(angle2) * length2, middle[1] + Math.cos(angle2) * length2]];
    };

    const head = [center, top + 5];
    const neck = [center, top + 40];
    const hip = [center, top + 160];
    const swing = Math.sin(step) * 0.6;
    const [elbowL, handL] = limb(neck, -0.25 + swing, 70, swing * 1.4, 65);
    const [elbowR, handR] = limb(neck, 0.25 - swing, 70, -swing * 1.4, 65);
    const [kneeL, footL] = limb(hip, -swing, 90, -swing - 0.3, 85);
    const [kneeR, footR] = limb(hip, swing, 90, swing - 0.3, 85);

    [[head, neck], [neck, hip], [neck, elbowL], [elbowL, handL], [neck, elbowR], [elbowR, handR],
      [hip, kneeL], [kneeL, footL], [hip, kneeR], [kneeR, footR]]
      .forEach(([from, to]) => line(g, from, to, `${accent}99`, 3));

    const joints = [head, neck, hip, elbowL, handL, elbowR, handR, kneeL, footL, kneeR, footR];
    joints.forEach(joint => {
      dot(g, joint, 6, accent);
      dot(g, joint, 2, primary);
    });

    const tracked = [head, handL, handR, elbowL, elbowR, footL, footR, kneeL];
    const turn = Math.floor(seconds / 1.8);
    const boxWidth = Math.min(146, width * 0.34);
    g.font = `${width < 440 ? 11 : 13}px ui-monospace, monospace`;

    [0, 1, 2, 3].forEach(i => {
      const joint = tracked[(turn + i * 2) % tracked.length];
      const x = i % 2 === 0 ? 10 : width - boxWidth - 10;
      const y = 50 + i * 100;
      line(g, joint, [i % 2 === 0 ? x + boxWidth : x, y], `${accent}55`);
      g.strokeStyle = accent;
      g.lineWidth = 1;
      g.strokeRect(joint[0] - 14, joint[1] - 14, 28, 28);
      g.strokeRect(x, y - 16, boxWidth, 32);
      g.fillStyle = text;
      g.fillText(skills[(turn + i * 4) % skills.length], x + 7, y + 4, boxWidth - 12);
    });

    g.fillStyle = accent;
    g.font = '12px ui-monospace, monospace';
    g.fillText(`● TRACKING  joints: ${joints.length}`, 14, height - 14);
  }, [theme, skills]);

  const ref = useCanvas(draw);

  return <Canvas ref={ref} role="img" aria-label="Animation of a tracked walking skeleton" />;
};

export default MotionCapture;
