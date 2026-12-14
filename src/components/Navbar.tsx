import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Icon } from './Icon';
import { useSettings } from '../hooks/useSettings';
import { classNames } from '../lib/utils';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/practice', label: 'Practice' },
  { to: '/challenges', label: 'Challenges' },
  { to: '/categories', label: 'Categories' },
  { to: '/statistics', label: 'Statistics' },
  { to: '/about', label: 'About' },
];

export function Navbar() {
  const { resolvedTheme, toggleTheme } = useSettings();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="logo" aria-label="LogicForge home">
          <span className="logo__mark">
            <Icon name="bolt" size={19} />
          </span>
          <span className="logo__text">
            Logic<span>Forge</span>
          </span>
        </Link>

        <nav className="navbar__links" aria-label="Main navigation">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => classNames('nav-link', isActive && 'is-active')}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar__actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
          >
            <Icon name={resolvedTheme === 'dark' ? 'sun' : 'moon'} size={19} />
          </button>
          <Link
            to="/settings"
            className="icon-btn navbar__settings"
            aria-label="Settings"
            title="Settings"
          >
            <Icon name="settings" size={19} />
          </Link>
          <Link to="/practice" className="btn btn--primary btn--sm navbar__cta">
            Start practising
            <Icon name="arrowRight" size={16} />
          </Link>
          <button
            type="button"
            className="icon-btn navbar__burger"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      {open ? (
        <div className="mobile-menu" id="mobile-menu">
          <nav className="mobile-menu__links" aria-label="Mobile navigation">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => classNames('mobile-link', isActive && 'is-active')}
              >
                {link.label}
                <Icon name="arrowRight" size={17} />
              </NavLink>
            ))}
            <NavLink
              to="/settings"
              className={({ isActive }) => classNames('mobile-link', isActive && 'is-active')}
            >
              Settings
              <Icon name="settings" size={17} />
            </NavLink>
          </nav>
          <Link to="/practice" className="btn btn--primary btn--md btn--block">
            Start practising
            <Icon name="arrowRight" size={16} />
          </Link>
        </div>
      ) : null}
    </header>
  );
}
