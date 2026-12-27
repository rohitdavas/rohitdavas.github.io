import React, { useEffect } from 'react';
import ReactGA from 'react-ga4';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import useTheme from './hooks/useTheme';
import GlobalStyles from './styles/GlobalStyles';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Timeline from './pages/Timeline';
import Projects from './pages/Projects';
import Contact from './pages/Contact';
import AiBackground from './components/AiBackground';
import Zen from './pages/Zen';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '@fontsource/fraunces/500.css';
import '@fontsource/fraunces/700.css';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';

// Zen mode is only the breathing: no navbar and no background skits.
const isZen = pathname => /^\/zen\/?$/.test(pathname);

const SiteNav = props => (isZen(useLocation().pathname) ? null : <Navbar {...props} />);

// Wrapper component to track page views
const RouteTracker = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    ReactGA.send({
      hitType: 'pageview', 
      page: location.pathname
    });
  }, [location]);

  return isZen(location.pathname) ? null : <AiBackground />;
};

function App() {
  useEffect(() => {
    // Initialize Google Analytics
    ReactGA.initialize('G-S0WE9752CD');
  }, []);

  const { theme, nextTheme, toggleTheme } = useTheme();

  return (
    <Router>
      <ThemeProvider theme={theme}>
        <RouteTracker /> {/* Page views and the AI background */}
        <GlobalStyles />
        <SiteNav toggleTheme={toggleTheme} nextTheme={nextTheme} />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/timeline" element={<Timeline />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/zen" element={<Zen />} />
          </Routes>
        </main>
      </ThemeProvider>
    </Router>
  );
}

export default App;