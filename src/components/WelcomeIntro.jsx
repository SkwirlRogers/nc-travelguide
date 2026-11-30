import React, { useEffect, useMemo, useState } from 'react';

/* NC Travel Guide — welcome intro layer (homepage only).
 *
 * This is an ADDITIVE layer: it sits on top of the existing homepage and
 * dismissing it reveals the guide underneath untouched. It does not replace
 * the hero, sections, routes or data.
 *
 * Design (from Skwirl's welcome screen, store preview v37):
 * Carolina Blue throughout, warm brown NC silhouette, leading Southern
 * states on top with NC highlighted, "Welcome to North Carolina" /
 * "Travel Guide", gold "Ready to Travel" in the centre of the silhouette,
 * cities labelled on the silhouette at researched lat/lon positions,
 * highways I-40 / I-85 / I-95 / US 1 / US 70 with a gold S line, the 100
 * counties as coloured specks, a water splash of Southern states at the
 * bottom, a tiny Texas doorway, and the slogan
 * "You're Coming Home and we're going to keep it that way."
 *
 * City positions are x%/y% computed from latitude/longitude against NC
 * bounds lat 33.84-36.59, lon -84.32 to -75.41 (see
 * nc-regions-cities-research-2026-11-30.md). Charlotte is its own metro,
 * NOT in the Triad; Raleigh is the Triangle anchor, NOT in the Triad.
 * No city name or shield is ever hidden on phones — they shrink, they
 * do not disappear.
 */

const CITIES = [
  // Research Triangle (central Piedmont, east of the Triad)
  { name: 'Durham', x: 60.7, y: 21.8 },
  { name: 'Chapel Hill', x: 59.0, y: 24.7 },
  { name: 'Morrisville', x: 61.6, y: 28.0, small: true },
  { name: 'Raleigh', x: 63.9, y: 29.8 },
  { name: 'Cary', x: 62.0, y: 29.5, small: true },
  { name: 'Apex', x: 61.4, y: 31.3, small: true },
  // Piedmont Triad (north-central Piedmont, west of the Triangle)
  { name: 'Winston-Salem', x: 45.6, y: 17.8 },
  { name: 'Greensboro', x: 50.5, y: 18.5 },
  { name: 'Burlington', x: 54.8, y: 18.2 },
  { name: 'High Point', x: 48.5, y: 22.5 },
  // Charlotte Metro — separate from the Triad
  { name: 'Hickory', x: 33.4, y: 31.3 },
  { name: 'Concord', x: 42.0, y: 42.9 },
  { name: 'Gastonia', x: 35.1, y: 48.4 },
  { name: 'Charlotte', x: 39.1, y: 49.5 },
  // Mountains / Western NC
  { name: 'Boone', x: 29.7, y: 13.5 },
  { name: 'Asheville', x: 19.9, y: 36.0 },
  // Sandhills
  { name: 'Sanford', x: 57.7, y: 40.4, small: true },
  // Coastal Plain / Coast
  { name: 'Rocky Mount', x: 73.3, y: 23.6 },
  { name: 'Greenville', x: 78.0, y: 35.6 },
  { name: 'Goldsboro', x: 71.0, y: 44.0 },
  { name: 'New Bern', x: 81.7, y: 53.8 },
  { name: 'Fayetteville', x: 61.1, y: 56.0 },
  { name: 'Jacksonville', x: 77.7, y: 66.9 },
  { name: 'Wilmington', x: 71.6, y: 85.8 },
  { name: 'Elizabeth City', x: 90.9, y: 10.5 },
  { name: 'Kitty Hawk', x: 96.6, y: 18.9 },
];

const SHIELDS = [
  { label: 'I-40', x: 50, y: 32 },
  { label: 'I-85', x: 43, y: 40 },
  { label: 'I-95', x: 69, y: 32 },
  { label: 'US 1', x: 58, y: 47 },
  { label: 'US 70', x: 67, y: 40 },
];

const TOP_STATES = [
  'Virginia', 'North Carolina', 'South Carolina', 'Georgia', 'Florida',
  'Alabama', 'Mississippi', 'Tennessee', 'Kentucky', 'Arkansas', 'Louisiana', 'Texas',
];

const SPLASH_STATES = [
  'VA · Virginia', 'SC · South Carolina', 'GA · Georgia', 'FL · Florida',
  'AL · Alabama', 'MS · Mississippi', 'TN · Tennessee', 'KY · Kentucky',
  'AR · Arkansas', 'LA · Louisiana', 'WV · West Virginia', 'OK · Oklahoma',
];

const SPECK_COLORS = ['#fde68a', '#86efac', '#f9a8d4', '#93c5fd', '#fca5a5'];

/* Stylised NC outline, viewBox 1000x430 (same frame as the preview tab).
 * Rough state shape traced from the real border: flat Virginia line across
 * the top, the Outer Banks down the northeast, the coast to Wilmington,
 * then the South Carolina / Georgia line west and the Tennessee line back up. */
const NC_OUTLINE =
  '0,0 259,0 507,0 765,1 911,45 944,61 966,81 989,108 944,171 899,218 854,265 ' +
  '877,312 821,343 718,369 652,421 541,406 429,406 317,375 204,249 92,249 36,249 0,171 36,95';

export default function WelcomeIntro({ onEnter }) {
  const [showTexas, setShowTexas] = useState(false);

  // Deterministic "100 counties popping like fish in a pond" specks.
  const specks = useMemo(() => {
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: 100 }, (_, i) => ({
      x: 4 + rand() * 92,
      y: 8 + rand() * 84,
      color: SPECK_COLORS[i % SPECK_COLORS.length],
      delay: (i % 25) * 0.16,
    }));
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onEnter();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onEnter]);

  return (
    <div className="nc-welcome" role="dialog" aria-modal="true" aria-label="Welcome to North Carolina Travel Guide">
      <div className="nc-welcome-inner">
        <div className="nc-welcome-kicker">Leading states of the South</div>
        <div className="nc-welcome-states" aria-hidden="true">
          {TOP_STATES.map((s) => (
            <span key={s} className={s === 'North Carolina' ? 'nc-state' : ''}>
              {s === 'North Carolina' ? '● North Carolina' : s}
            </span>
          ))}
        </div>

        <h1 className="nc-welcome-title">Welcome to North Carolina</h1>
        <div className="nc-welcome-sub">Travel Guide</div>
        <p className="nc-welcome-byline">
          By Skwirl Rogers — all 100 counties, a river state of lakes, tributaries and home.
          The full live guide lives at nctravelguide.us.mw.
        </p>

        <div className="nc-welcome-captions">
          <span>Log, wood &amp; plaster — then, the modern skyline</span>
          <span>Trees &amp; structures, old roots to new growth</span>
        </div>

        <div className="nc-welcome-stage">
          <svg className="nc-silhouette" viewBox="0 0 1000 430" preserveAspectRatio="none" aria-hidden="true">
            <polygon points={NC_OUTLINE} fill="#8b5e3c" stroke="#f5e9d3" strokeWidth="4" strokeLinejoin="round" />
            <path
              d="M 90 250 C 220 190, 340 260, 470 205 C 600 150, 700 210, 820 160 C 880 135, 940 120, 975 100"
              fill="none" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" opacity="0.9"
            />
          </svg>

          {specks.map((s, i) => (
            <span
              key={i}
              className="nc-welcome-speck"
              style={{ left: `${s.x}%`, top: `${s.y}%`, background: s.color, animationDelay: `${s.delay}s` }}
            />
          ))}

          {CITIES.map((c) => (
            <span key={c.name} className={`nc-welcome-city${c.small ? ' small' : ''}`} style={{ left: `${c.x}%`, top: `${c.y}%` }}>
              <i />
              <em>{c.name}</em>
            </span>
          ))}

          {SHIELDS.map((s) => (
            <span key={s.label} className="nc-welcome-shield" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
              {s.label}
            </span>
          ))}

          <button type="button" className="nc-welcome-ready" onClick={onEnter} autoFocus>
            Ready to Travel ↗
          </button>
        </div>

        <p className="nc-welcome-caption">
          Highways: I-40 · I-85 · I-95 · US 1 · US 70 — the gold line traces a stylised S for the South
          across them. Coloured specks are the 100 counties, popping like fish in a pond.
        </p>

        <div className="nc-welcome-splash">
          <h3>🌊 The South, below the Mississippi line 🌊</h3>
          <div className="nc-welcome-splash-chips">
            {SPLASH_STATES.map((s) => (
              <span key={s}>{s}</span>
            ))}
            <button type="button" onClick={() => setShowTexas(true)} title="A quiet doorway into hidden history">
              TX · A QUIET DOORWAY ↓
            </button>
          </div>
          <p className="nc-welcome-slogan">You&rsquo;re Coming Home and we&rsquo;re going to keep it that way.</p>
          <p className="nc-welcome-leader">One of the leading states of the South.</p>
          <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem', margin: '0.4rem 0 0' }}>nctravelguide.us.mw</p>
        </div>

        {showTexas && (
          <div className="nc-welcome-hidden">
            <strong>Hidden history — that tiny Texas at the tip</strong>
            <p style={{ margin: '0.4rem 0 0' }}>
              Before Texas was a state it was its own republic — a Southern story that starts
              before America as we know it. That is why it sits small at the very tip, a quiet
              doorway for the curious. This doorway will open into a hidden-history Texas
              section of the guide.
            </p>
          </div>
        )}

        <div>
          <button type="button" className="nc-welcome-skip" onClick={onEnter}>
            Continue to the guide ↓
          </button>
        </div>
      </div>
    </div>
  );
}
