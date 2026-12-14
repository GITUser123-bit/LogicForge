import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { CATEGORIES } from '../data/constants';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Link to="/" className="logo" aria-label="LogicForge home">
            <span className="logo__mark">
              <Icon name="bolt" size={19} />
            </span>
            <span className="logo__text">
              Logic<span>Forge</span>
            </span>
          </Link>
          <p>
            Sharpen your reasoning with logical puzzles, six difficulty levels and clear
            step-by-step explanations. Free, open, and no account needed.
          </p>
          <div className="footer__badges">
            <span className="mini-badge">
              <Icon name="lock" size={14} /> Progress stays on your device
            </span>
            <span className="mini-badge">
              <Icon name="bolt" size={14} /> No sign-up
            </span>
          </div>
        </div>

        <div className="footer__col">
          <h3>Explore</h3>
          <Link to="/practice">Practice</Link>
          <Link to="/challenges">Challenges</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/statistics">Statistics</Link>
        </div>

        <div className="footer__col">
          <h3>Categories</h3>
          {CATEGORIES.slice(0, 6).map((category) => (
            <Link key={category.id} to={`/practice?category=${category.id}`}>
              {category.label}
            </Link>
          ))}
        </div>

        <div className="footer__col">
          <h3>Learn</h3>
          <Link to="/about">About</Link>
          <Link to="/about#how">How it works</Link>
          <Link to="/statistics">Your progress</Link>
          <Link to="/settings">Settings</Link>
        </div>

        <div className="footer__col">
          <h3>Legal</h3>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Use</Link>
          <a
            href="https://github.com/GITUser123-bit/LogicForge/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            Send feedback on GitHub
          </a>
        </div>
      </div>

      <div className="container footer__bottom">
        <span>© {year} LogicForge. All rights reserved.</span>
        <span>Built for curious minds. Your progress is saved in this browser.</span>
      </div>
    </footer>
  );
}
