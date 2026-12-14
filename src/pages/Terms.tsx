import { Link } from 'react-router-dom';
import { Eyebrow } from '../components/ui';
import { usePageMeta } from '../hooks/usePageMeta';

export function Terms() {
  usePageMeta(
    'Terms of Use - LogicForge',
    'Terms of use for LogicForge: free educational practice, provided as-is, with progress stored locally in your browser.',
    '/terms',
  );

  return (
    <div className="page">
      <section className="page-hero page-hero--legal">
        <div className="container">
          <Eyebrow icon="book">Terms of Use</Eyebrow>
          <h1>Simple terms for a free tool.</h1>
          <p>Last updated: 13 December 2026</p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container prose">
          <h2>Using LogicForge</h2>
          <p>
            LogicForge is a free educational website for logical reasoning practice. By using the site
            you agree to these terms. If you do not agree, please do not use the site.
          </p>

          <h2>Educational purpose</h2>
          <p>
            Questions, explanations and scores are provided for learning and practice. They are not
            professional advice and should not be relied on for decisions outside their educational
            purpose. Puzzles can be solved in different ways; the site presents one clear, consistent
            solution.
          </p>

          <h2>No account, no cloud storage</h2>
          <p>
            Progress is stored only in your browser, as described in the{' '}
            <Link to="/privacy">Privacy Policy</Link>. We cannot recover lost progress, including
            progress lost by clearing browser data, changing browsers or using a private window.
          </p>

          <h2>Acceptable use</h2>
          <p>
            Use the site for personal learning. Do not attempt to disrupt the site, overload it with
            automated requests, or copy the question bank for a competing commercial product without
            permission.
          </p>

          <h2>Provided as is</h2>
          <p>
            The site is provided without warranties of any kind. We work to keep questions and
            explanations accurate, but errors are possible. We are not liable for losses arising from
            use of the site or from any inaccuracy in it, to the extent permitted by law.
          </p>

          <h2>Intellectual property</h2>
          <p>
            The LogicForge name, design, handcrafted questions and explanations belong to LogicForge.
            General knowledge and classic puzzle concepts are not claimed as exclusive property.
          </p>

          <h2>Changes</h2>
          <p>
            We may update the site, question bank and these terms. Continued use after a change means
            you accept the updated terms. The date at the top shows the latest revision.
          </p>

          <h2>Contact</h2>
          <p>
            Questions can be sent through our{' '}
            <a
              href="https://github.com/GITUser123-bit/LogicForge/issues"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub feedback page
            </a>
            . You need a free GitHub account to post.
          </p>
        </div>
      </section>
    </div>
  );
}
