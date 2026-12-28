import React from 'react';
import styled, { keyframes } from 'styled-components';

const red = '#e0101c';

const ooze = keyframes`
  0%, 100% { transform: scaleY(0.45); }
  60% { transform: scaleY(1); }
  70% { transform: scaleY(0.8); }
`;

const fall = keyframes`
  0%, 60% { opacity: 0; transform: translateY(0); }
  65% { opacity: 1; }
  100% { opacity: 0; transform: translateY(0.45em); }
`;

const Red = styled.span`
  color: ${red};
`;

const Word = styled.span`
  position: relative;
  display: inline-block;
`;

// A streak that hangs from the foot of a letter, with a bead at its end.
const Drip = styled.span`
  position: absolute;
  top: 0.82em;
  left: ${({ $at }) => $at};
  width: 0.07em;
  height: ${({ $length }) => $length}em;
  border-radius: 0 0 1em 1em;
  background: ${red};
  transform-origin: top;
  animation: ${ooze} ${({ $time }) => $time}s ease-in-out infinite;

  &::after {
    content: '';
    position: absolute;
    bottom: -0.04em;
    left: -0.025em;
    width: 0.12em;
    height: 0.12em;
    border-radius: 50%;
    background: ${red};
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Drop = styled.span`
  position: absolute;
  top: ${({ $length }) => 0.82 + $length}em;
  left: ${({ $at }) => $at};
  width: 0.09em;
  height: 0.09em;
  border-radius: 50%;
  background: ${red};
  opacity: 0;
  animation: ${fall} ${({ $time }) => $time}s ease-in infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

// Where each word drips: [position across the word, length in em, seconds per cycle].
const drips = [
  [['5%', 0.3, 3.2], ['46%', 0.16, 2.6], ['80%', 0.4, 3.8]],
  [['12%', 0.2, 2.9]],
  [['8%', 0.34, 3.4], ['80%', 0.24, 3]]
];

const DripText = ({ text }) => (
  <Red>
    {text.split(' ').map((word, i) => (
      <React.Fragment key={i}>
        {i > 0 && ' '}
        <Word>
          {word}
          {drips[i % drips.length].map(([at, length, time]) => (
            <React.Fragment key={at}>
              <Drip aria-hidden="true" $at={at} $length={length} $time={time} />
              <Drop aria-hidden="true" $at={at} $length={length} $time={time} />
            </React.Fragment>
          ))}
        </Word>
      </React.Fragment>
    ))}
  </Red>
);

export default DripText;
