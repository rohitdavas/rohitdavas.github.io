import React, { useState } from 'react';
import styled, { useTheme } from 'styled-components';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faTimes } from '@fortawesome/free-solid-svg-icons';

const NavbarContainer = styled.nav`
  background-color: ${({ theme }) => theme.primary};
  padding: 0.9rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  font-family: var(--mono);
  font-size: 0.9rem;
  position: sticky;
  top: 0;
  z-index: 1000;
  transition: all 0.3s ease;
`;

const NavContent = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
`;

const Logo = styled(Link)`
  font-size: 1.1rem;
  font-weight: bold;
  color: ${({ theme }) => theme.heading};
  text-decoration: none;
  transition: color 0.3s ease;

  &:hover {
    color: ${({ theme }) => theme.link};
  }
`;

const NavLinks = styled.div`
  display: flex;
  gap: 2rem;
  align-items: center;

  @media (max-width: 768px) {
    position: fixed;
    top: 0;
    right: ${({ isOpen }) => (isOpen ? '0' : '-100%')};
    height: 100vh;
    width: 250px;
    background-color: ${({ theme }) => theme.primary};
    flex-direction: column;
    padding: 2rem;
    transition: right 0.3s ease;
    box-shadow: -2px 0 4px ${({ theme }) => theme.shadow};
  }
`;

const NavLink = styled(Link)`
  color: ${({ theme, active }) => (active ? theme.link : theme.text)};
  text-decoration: none;
  font-weight: ${({ active }) => (active ? '600' : '400')};
  transition: all 0.3s ease;
  position: relative;

  &:after {
    content: '';
    position: absolute;
    width: ${({ active }) => (active ? '100%' : '0')};
    height: 2px;
    bottom: -4px;
    left: 0;
    background-color: ${({ theme }) => theme.link};
    transition: width 0.3s ease;
  }

  &:hover {
    color: ${({ theme }) => theme.link};
    &:after {
      width: 100%;
    }
  }
`;

// A swatch of the current theme; one press steps to the next.
const ThemeToggle = styled.button`
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 2px solid ${({ theme }) => theme.textSecondary};
  background: ${({ theme }) => theme.swatch};
  cursor: pointer;
  transition: transform 0.3s, border-color 0.3s;

  &:hover {
    transform: rotate(180deg);
    border-color: ${({ theme }) => theme.accent};
  }
`;

const MenuButton = styled.button`
  display: none;
  background: none;
  border: none;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  font-size: 1.5rem;
  transition: color 0.3s ease;

  @media (max-width: 768px) {
    display: block;
  }

  &:hover {
    color: ${({ theme }) => theme.link};
  }
`;

const Navbar = ({ toggleTheme, nextTheme }) => {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const path = location.pathname.replace(/\/*$/, '/');

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  return (
    <NavbarContainer>
      <NavContent>
        <Logo to="/" onClick={closeMenu}>
          Rohit Kumar
        </Logo>
        <MenuButton onClick={toggleMenu}>
          <FontAwesomeIcon icon={isOpen ? faTimes : faBars} />
        </MenuButton>
        <NavLinks isOpen={isOpen}>
          <NavLink 
            to="/" 
            active={path === '/'} 
            onClick={closeMenu}
          >
            Home
          </NavLink>
          <NavLink 
            to="/timeline/" 
            active={path === '/timeline/'} 
            onClick={closeMenu}
          >
            Timeline
          </NavLink>
          <NavLink 
            to="/projects/" 
            active={path === '/projects/'} 
            onClick={closeMenu}
          >
            Projects
          </NavLink>
          <NavLink 
            to="/books/" 
            active={path === '/books/'} 
            onClick={closeMenu}
          >
            Books
          </NavLink>
          <NavLink 
            to="/contact/" 
            active={path === '/contact/'} 
            onClick={closeMenu}
          >
            Contact
          </NavLink>
          <NavLink to="/zen/" onClick={closeMenu}>
            Zen
          </NavLink>
          {/* the blog is static pages made by the build, so a full page load */}
          <NavLink as="a" href="/blog/" onClick={closeMenu}>
            Blog
          </NavLink>
          <ThemeToggle
            type="button"
            onClick={toggleTheme}
            title={`Theme: ${theme.name}. Switch to ${nextTheme.name}`}
            aria-label={`Theme: ${theme.name}. Switch to ${nextTheme.name}`}
          />
        </NavLinks>
      </NavContent>
    </NavbarContainer>
  );
};

export default Navbar;
