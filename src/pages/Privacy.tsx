import { Link } from 'react-router-dom';
import { Eyebrow } from '../components/ui';
import { usePageMeta } from '../hooks/usePageMeta';

export function Privacy() {
  usePageMeta(
    'Privacy Policy - LogicForge',
    'The LogicForge privacy policy: no accounts, no analytics, no advertising. Progress is stored locally in your browser.',
    '/privacy',
  );

  return (
    <div className="page">
      <section className="page-hero page-hero--legal">
        <div className="container">
          <Eyebrow icon="shield">Privacy Policy</Eyebrow>
          <h1>Your progress stays yours.</h1>
          <p>Last updated: 13 December 2026</p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container prose">
          <h2>Short version</h2>
          <p>
            LogicForge does not have accounts, sign-up forms, analytics, advertising or tracking
            scripts. The questions you answer and your statistics are saved in your own browser. The
            site does not send your practice data to a server.
          </p>

          <h2>What is stored, and where</h2>
          <p>
            Your quiz answers, correct and incorrect counts, streaks, scores, session history and
            daily challenge results are stored in your browser's <code>localStorage</code> under the
            key <code>logicforge.db.v1</code>. Your theme, sound and motion preferences are stored in
            the same place. This data never leaves your device through any feature of the site.
          </p>
          <p>
            You can remove this data at any time from{' '}
            <Link to="/settings">Settings</Link>, using “Reset statistics” or “Clear all local data”.
            Clearing your browser's site data also removes it. There is no cloud backup.
          </p>

          <h2>No accounts and no personal details</h2>
          <p>
            You do not create an account, provide an email address or enter a password. The site does
            not ask for your name, location or any other personal information.
          </p>

          <h2>No analytics, cookies or advertising</h2>
          <p>
            LogicForge does not use analytics tools, advertising networks, tracking pixels, social
            embeds, third-party fonts or external scripts. There are no cookies set by the site. The
            only browser storage used is the local progress record described above.
          </p>

          <h2>Hosting logs</h2>
          <p>
            LogicForge is served as a static website by a hosting provider. Like most web servers, the
            provider may record standard technical request logs such as your IP address, browser user
            agent and request time. This is controlled by the hosting provider, not by LogicForge
            features, and is used for security and reliability. We do not combine these logs with quiz
            activity.
          </p>

          <h2>Daily challenge</h2>
          <p>
            The daily challenge is generated in your browser from the date. No result is uploaded or
            shared. Your completion state is stored only on your device.
          </p>

          <h2>Children</h2>
          <p>
            The site is suitable for general audiences and does not knowingly collect information from
            anyone, including children, because it does not collect personal information at all.
          </p>

          <h2>Changes</h2>
          <p>
            If the privacy practices change, this page will update before the change takes effect. The
            date at the top shows the latest revision.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about this policy can be sent through our{' '}
            <a
              href="https://github.com/GITUser123-bit/LogicForge/issues"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub feedback page
            </a>
            . You need a free GitHub account to post. See also our{' '}
            <Link to="/terms">Terms of Use</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}
