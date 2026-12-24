import { useCallback, useEffect, useState } from 'react';
import {
  fetchCacheStats,
  fetchLeaderboard,
  fetchMyResults,
  submitRoundResult,
} from '../api/resultsApi.js';
import { GoogleSignInButton } from '../components/GoogleSignInButton.jsx';
import { UserRow } from '../components/UserRow.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { TOTAL_ATTEMPTS, useReactionGame } from '../hooks/useReactionGame.js';
import '../styles/reflex.css';

function formatRelativeTime(isoDate) {
  if (!isoDate) return '';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

export function HomePage() {
  const { user, loading, error, loginWithGoogle, logout } = useAuth();
  const [authError, setAuthError] = useState(null);
  const [recentRounds, setRecentRounds] = useState([]);
  const [personalBest, setPersonalBest] = useState(null);
  const [saveStatus, setSaveStatus] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [cacheStatus, setCacheStatus] = useState('');
  const [cacheStats, setCacheStats] = useState({ hit: 0, miss: 0 });

  const loadLeaderboard = useCallback(async () => {
    try {
      const [{ entries, cacheStatus: status }, stats] = await Promise.all([
        fetchLeaderboard(),
        fetchCacheStats(),
      ]);
      setLeaderboard(entries);
      setCacheStatus(status);
      setCacheStats(stats);
    } catch {
      // Ignore if backend is unavailable
    }
  }, []);

  const handleLogout = async () => {
    setAuthError(null);
    try {
      await logout();
      setRecentRounds([]);
      setPersonalBest(null);
    } catch (err) {
      setAuthError(err.message || 'Log out failed');
    }
  };

  const loadMyResults = useCallback(async () => {
    try {
      const data = await fetchMyResults();
      const rounds = Array.isArray(data) ? data : data?.rounds ?? [];
      setRecentRounds(rounds);
      const best =
        data?.personalBest ??
        (rounds.length > 0 ? Math.min(...rounds.map((r) => r.bestMs)) : null);
      setPersonalBest(best);
    } catch {
      // User may not be logged in yet or backend route not wired
      setRecentRounds([]);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadMyResults();
    } else {
      setRecentRounds([]);
      setPersonalBest(null);
    }
  }, [user, loadMyResults]);

  const handleRoundComplete = useCallback(
    async (completedTimes) => {
      setSaveStatus('Saving round...');
      try {
        await submitRoundResult(completedTimes);
        setSaveStatus('Round saved!');
        await loadMyResults();
      } catch (err) {
        if (err?.status === 401) {
          setSaveStatus('Sign in to save your rounds.');
        } else {
          setSaveStatus('Could not save round.');
        }
      }
    },
    [loadMyResults]
  );

  const {
    phase,
    times,
    lastTime,
    falseStart,
    averageMs,
    bestMs,
    handleAction,
  } = useReactionGame({ onRoundComplete: handleRoundComplete });

  const padClass = [
    'game-pad',
    phase === 'waiting' ? 'game-pad--waiting' : '',
    phase === 'go' ? 'game-pad--go' : '',
    falseStart && phase === 'idle' ? 'game-pad--false-start' : '',
  ]
    .filter(Boolean)
    .join(' ');

  let padTitle = 'TAP TO START';
  let padSubtitle = 'Click anywhere on the pad, wait for green, and react as fast as you can. (Or press Space)';

  if (falseStart && phase === 'idle') {
    padTitle = 'TOO SOON!';
    padSubtitle = 'False start — that attempt did not count. Tap or press Space to retry.';
  } else if (phase === 'idle' && lastTime !== null) {
    padTitle = `${lastTime} ms`;
    padSubtitle = `Attempt ${times.length} of ${TOTAL_ATTEMPTS} recorded. Tap or press Space for the next one.`;
  } else if (phase === 'waiting') {
    padTitle = 'WAIT FOR GREEN...';
    padSubtitle = 'Do not click yet.';
  } else if (phase === 'go') {
    padTitle = 'CLICK!';
    padSubtitle = 'React now!';
  } else if (phase === 'result') {
    padTitle = `${averageMs} ms AVG`;
    padSubtitle = 'Round complete! Tap or press Space to play another round.';
  }

  return (
    <div className="reflex-shell">
      <header className="reflex-header">
        <div className="reflex-brand">
          <span className="reflex-logo" aria-hidden="true">
            ⚡
          </span>
          <span>REFLEX</span>
        </div>

        <div className="reflex-auth">
          {loading ? (
            <span>Checking session...</span>
          ) : user ? (
            <UserRow user={user} onLogout={handleLogout} />
          ) : (
            <GoogleSignInButton
              onCredential={loginWithGoogle}
              onError={setAuthError}
            />
          )}
        </div>
      </header>

      {(authError || error) && (
        <div className="status-banner status-banner--error" role="alert">
          {authError || error}
        </div>
      )}

      <main className="reflex-main">
        <div
          className={padClass}
          role="button"
          tabIndex={0}
          aria-label="Reaction speed pad"
          onPointerDown={(e) => {
            e.preventDefault();
            handleAction();
          }}
        >
          <div className="game-pad-icon" aria-hidden="true">
            ⚡
          </div>
          <h1 className="game-pad-title">{padTitle}</h1>
          <p className="game-pad-subtitle">{padSubtitle}</p>

          {phase === 'result' && (
            <div className="round-stats">
              <div className="round-stat-pill">Average: {averageMs} ms</div>
              <div className="round-stat-pill">Best: {bestMs} ms</div>
            </div>
          )}
        </div>

        {saveStatus && (
          <div
            className={`status-banner ${
              saveStatus.includes('Could not') ? 'status-banner--error' : ''
            }`}
          >
            {saveStatus}
          </div>
        )}

        <section aria-label="Current round">
          <div className="section-header">
            <h2 className="section-title">Current Round</h2>
            <span className="section-meta">
              {times.length} / {TOTAL_ATTEMPTS} ATTEMPTS
            </span>
          </div>

          <div className="attempts-grid">
            {Array.from({ length: TOTAL_ATTEMPTS }, (_, idx) => {
              const recorded = times[idx];
              const isActive = phase !== 'result' && idx === times.length;
              const isPending = recorded === undefined && !isActive;

              return (
                <div
                  key={idx}
                  className={[
                    'attempt-card',
                    isActive ? 'attempt-card--active' : '',
                    isPending ? 'attempt-card--pending' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="attempt-label">Attempt {idx + 1}</div>
                  <div className="attempt-value">
                    {recorded !== undefined ? `${recorded} ms` : '— ms'}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="cards-grid">
          <div className="panel-card">
            <div className="panel-header">
              <h2 className="panel-title">Leaderboard</h2>
              <div className="leaderboard-controls">
                {cacheStatus && (
                  <span
                    className={`badge-pill ${
                      cacheStatus === 'MISS' ? 'badge-pill--miss' : ''
                    }`}
                  >
                    {cacheStatus}
                  </span>
                )}
                <button
                  type="button"
                  className="refresh-btn"
                  onClick={loadLeaderboard}
                >
                  Refresh
                </button>
              </div>
            </div>

            <div className="cache-stats-row">
              <span>Hits: {cacheStats.hit}</span>
              <span>Misses: {cacheStats.miss}</span>
            </div>

            {leaderboard.length === 0 ? (
              <p className="empty-state">No leaderboard entries yet.</p>
            ) : (
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Player</th>
                    <th>Avg Time</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((entry, idx) => (
                    <tr key={`${entry.name}-${idx}`}>
                      <td>#{idx + 1}</td>
                      <td>
                        <div className="player-cell">
                          {entry.picture && (
                            <img
                              className="player-avatar"
                              src={entry.picture}
                              alt=""
                            />
                          )}
                          <span>{entry.name}</span>
                        </div>
                      </td>
                      <td>{entry.averageMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="panel-card">
            <div className="panel-header">
              <h2 className="panel-title">My Recent Rounds</h2>
              <span className="section-meta">
                {personalBest !== null ? `PB: ${personalBest} ms` : 'LAST 10'}
              </span>
            </div>

            {recentRounds.length === 0 ? (
              <p className="empty-state">
                No rounds yet. Complete a 5-attempt round while signed in to see your history.
              </p>
            ) : (
              <div className="rounds-list">
                {recentRounds.slice(0, 10).map((round, index) => (
                  <div key={round.id ?? index} className="round-row">
                    <div>
                      <div className="round-name">Round #{recentRounds.length - index}</div>
                      <div className="round-date">{formatRelativeTime(round.createdAt)}</div>
                    </div>
                    <div className="round-metrics">
                      <div>
                        <div className="metric-label">AVG</div>
                        <div className="metric-value">{round.averageMs} ms</div>
                      </div>
                      <div>
                        <div className="metric-label">BEST</div>
                        <div className="metric-value metric-value--best">
                          {round.bestMs} ms
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
