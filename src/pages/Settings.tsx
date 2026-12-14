import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { ThemeChoice, TimerChoice } from '../types';
import { TIMER_SECONDS } from '../data/constants';
import { useSettings } from '../hooks/useSettings';
import { useStoredState } from '../hooks/useStoredState';
import { usePageMeta } from '../hooks/usePageMeta';
import { clearAllData, createInitialState, resetProgress } from '../lib/storage';
import { Button, ConfirmDialog, Eyebrow, Toggle } from '../components/ui';
import { Icon } from '../components/Icon';
import { classNames } from '../lib/utils';

const THEMES: Array<{ id: ThemeChoice; label: string; icon: 'sun' | 'moon' | 'monitor' }> = [
  { id: 'light', label: 'Light', icon: 'sun' },
  { id: 'dark', label: 'Dark', icon: 'moon' },
  { id: 'system', label: 'System', icon: 'monitor' },
];

const TIMERS: Array<{ id: TimerChoice; label: string; description: string }> = [
  { id: 'off', label: 'Off', description: 'No time limit. Best for learning.' },
  { id: 'relaxed', label: 'Relaxed', description: `${TIMER_SECONDS.relaxed} seconds per question.` },
  { id: 'standard', label: 'Standard', description: `${TIMER_SECONDS.standard} seconds per question.` },
  { id: 'fast', label: 'Fast', description: `${TIMER_SECONDS.fast} seconds per question.` },
];

export function Settings() {
  usePageMeta(
    'Settings - LogicForge',
    'Choose your theme, sound and motion preferences, timer defaults and local data controls. All settings are saved in your browser.',
    '/settings',
  );

  const { settings, update } = useSettings();
  const state = useStoredState();
  const [dialog, setDialog] = useState<'reset' | 'clear' | null>(null);
  const [status, setStatus] = useState('');

  return (
    <div className="page">
      <section className="page-hero page-hero--settings">
        <div className="container">
          <Eyebrow icon="settings">Preferences</Eyebrow>
          <h1>Make it yours.</h1>
          <p>Theme, sound, motion and timer defaults. Every change is saved in this browser.</p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container settings-layout">
          <div className="settings-main">
            <section className="settings-panel">
              <div className="settings-panel__head">
                <span className="settings-panel__icon">
                  <Icon name="sun" size={20} />
                </span>
                <div>
                  <h2>Appearance</h2>
                  <p>Pick a theme or follow your operating system.</p>
                </div>
              </div>
              <div className="theme-options" role="radiogroup" aria-label="Theme">
                {THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    role="radio"
                    aria-checked={settings.theme === theme.id}
                    className={classNames('theme-option', settings.theme === theme.id && 'is-active')}
                    onClick={() => update({ theme: theme.id })}
                  >
                    <span className={classNames('theme-preview', `theme-preview--${theme.id}`)}>
                      <span />
                    </span>
                    <span className="theme-option__label">
                      <Icon name={theme.icon} size={16} />
                      {theme.label}
                    </span>
                    {settings.theme === theme.id ? (
                      <span className="theme-option__check">
                        <Icon name="check" size={14} />
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </section>

            <section className="settings-panel">
              <div className="settings-panel__head">
                <span className="settings-panel__icon">
                  <Icon name="soundOn" size={20} />
                </span>
                <div>
                  <h2>Feedback</h2>
                  <p>Small sounds and motion cues for correct and incorrect answers.</p>
                </div>
              </div>
              <div className="settings-toggles">
                <Toggle
                  checked={settings.sound}
                  onChange={(checked) => update({ sound: checked })}
                  label="Sound effects"
                  description="Short tones when you submit and finish."
                />
                <Toggle
                  checked={settings.animations}
                  onChange={(checked) => update({ animations: checked })}
                  label="Animations"
                  description="Page and card motion. Turn off for a calmer interface."
                />
                <Toggle
                  checked={settings.reduceMotion}
                  onChange={(checked) => update({ reduceMotion: checked })}
                  label="Reduced motion"
                  description="Overrides animations. Your system reduced-motion setting is also respected."
                />
              </div>
            </section>

            <section className="settings-panel">
              <div className="settings-panel__head">
                <span className="settings-panel__icon">
                  <Icon name="clock" size={20} />
                </span>
                <div>
                  <h2>Timer preference</h2>
                  <p>The default used by quizzes and challenges. Practice mode always has no timer.</p>
                </div>
              </div>
              <div className="timer-options" role="radiogroup" aria-label="Timer preference">
                {TIMERS.map((timer) => (
                  <button
                    key={timer.id}
                    type="button"
                    role="radio"
                    aria-checked={settings.timer === timer.id}
                    className={classNames('timer-option', settings.timer === timer.id && 'is-active')}
                    onClick={() => update({ timer: timer.id })}
                  >
                    <span className="timer-option__top">
                      <strong>{timer.label}</strong>
                      {settings.timer === timer.id ? <Icon name="check" size={15} /> : null}
                    </span>
                    <span>{timer.description}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="settings-panel">
              <div className="settings-panel__head">
                <span className="settings-panel__icon">
                  <Icon name="lock" size={20} />
                </span>
                <div>
                  <h2>Data and privacy</h2>
                  <p>
                    LogicForge stores progress in this browser only: {state.stats.total} answers,{' '}
                    {state.sessions.length} saved sessions and {Object.keys(state.daily).length} daily
                    results.
                  </p>
                </div>
              </div>
              <div className="data-actions">
                <div className="data-action">
                  <div>
                    <strong>Reset statistics</strong>
                    <p>Clears answers, streaks, sessions, daily results and scores. Settings stay.</p>
                  </div>
                  <Button variant="secondary" onClick={() => setDialog('reset')}>
                    Reset statistics
                  </Button>
                </div>
                <div className="data-action">
                  <div>
                    <strong>Clear all local data</strong>
                    <p>Removes every LogicForge item from this browser, including your settings.</p>
                  </div>
                  <Button variant="danger" onClick={() => setDialog('clear')} iconLeft="trash">
                    Clear all data
                  </Button>
                </div>
              </div>
              <p className="settings-footnote">
                <Icon name="info" size={15} /> There is no account and no cloud backup. Clearing browser
                data or using a different browser starts fresh.
              </p>
            </section>

            <section className="settings-panel">
              <div className="settings-panel__head">
                <span className="settings-panel__icon">
                  <Icon name="book" size={20} />
                </span>
                <div>
                  <h2>About and legal</h2>
                  <p>Understand how LogicForge works and how your data is handled.</p>
                </div>
              </div>
              <div className="settings-links">
                <Link to="/about">About LogicForge <Icon name="arrowRight" size={15} /></Link>
                <Link to="/privacy">Privacy Policy <Icon name="arrowRight" size={15} /></Link>
                <Link to="/terms">Terms of Use <Icon name="arrowRight" size={15} /></Link>
                <a
                  href="https://github.com/GITUser123-bit/LogicForge/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Send feedback on GitHub <Icon name="arrowRight" size={15} />
                </a>
              </div>
              <p className="settings-footnote">
                <Icon name="info" size={15} /> Feedback goes through GitHub and needs a free GitHub
                account.
              </p>
            </section>
          </div>

          <aside className="settings-side">
            <div className="summary-card">
              <span className="summary-card__label">At a glance</span>
              <div className="settings-glance">
                <div>
                  <span>Theme</span>
                  <strong>{THEMES.find((t) => t.id === settings.theme)?.label}</strong>
                </div>
                <div>
                  <span>Sound</span>
                  <strong>{settings.sound ? 'On' : 'Off'}</strong>
                </div>
                <div>
                  <span>Animations</span>
                  <strong>{settings.animations && !settings.reduceMotion ? 'On' : 'Off'}</strong>
                </div>
                <div>
                  <span>Timer</span>
                  <strong>{TIMERS.find((t) => t.id === settings.timer)?.label}</strong>
                </div>
                <div>
                  <span>Attempted</span>
                  <strong>{state.stats.total}</strong>
                </div>
                <div>
                  <span>Best streak</span>
                  <strong>{state.stats.bestStreak}</strong>
                </div>
              </div>
              <Link to="/practice" className="btn btn--primary btn--md btn--block">
                Start practising
                <Icon name="arrowRight" size={16} />
              </Link>
            </div>
            {status ? (
              <p className="settings-status" role="status">
                <Icon name="check" size={15} /> {status}
              </p>
            ) : null}
          </aside>
        </div>
      </section>

      <ConfirmDialog
        open={dialog === 'reset'}
        title="Reset your statistics?"
        description="This removes all answers, accuracy, streaks, session history and daily results. Your theme and other settings stay."
        confirmLabel="Reset statistics"
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          resetProgress();
          setDialog(null);
          setStatus('Your statistics have been reset.');
        }}
      />
      <ConfirmDialog
        open={dialog === 'clear'}
        title="Clear all local data?"
        description="This removes every LogicForge item from this browser, including your settings. This cannot be undone."
        confirmLabel="Clear everything"
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          clearAllData();
          update(createInitialState().settings);
          setDialog(null);
          setStatus('All local LogicForge data has been cleared.');
        }}
      />
    </div>
  );
}
