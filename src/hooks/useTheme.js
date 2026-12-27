import { useState } from 'react';
import { themes } from '../styles/theme';

// Values saved by the earlier light/dark toggle.
const older = { dark: 'current', light: 'chrono' };

const useTheme = () => {
  const [id, setId] = useState(() => {
    const saved = localStorage.getItem('theme');
    return older[saved] || saved || 'current';
  });
  const index = Math.max(0, themes.findIndex(t => t.id === id));
  const nextTheme = themes[(index + 1) % themes.length];

  const toggleTheme = () => {
    setId(nextTheme.id);
    localStorage.setItem('theme', nextTheme.id);
  };

  return { theme: themes[index], nextTheme, toggleTheme };
};

export default useTheme;
