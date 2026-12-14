import { ButtonLink } from '../components/ui';
import { usePageMeta } from '../hooks/usePageMeta';

export function NotFound() {
  usePageMeta('Page not found - LogicForge', 'This LogicForge page does not exist.', '/404');
  return (
    <div className="page">
      <section className="section">
        <div className="container">
          <div className="completed-panel">
            <span className="notfound-code">404</span>
            <h1>This page took a wrong turn.</h1>
            <p>The page you asked for is not here. The reasoning practice still is.</p>
            <div className="completed-panel__actions">
              <ButtonLink to="/" iconRight="arrowRight">
                Go home
              </ButtonLink>
              <ButtonLink to="/practice" variant="secondary">
                Start practising
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
