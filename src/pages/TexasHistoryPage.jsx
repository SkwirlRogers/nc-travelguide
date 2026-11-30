import React from 'react';

/* Texas — the hidden history behind the tiny Texas on the NC welcome.
 *
 * The welcome picture tucks a tiny, petite Texas at the very tip bottom
 * centre, where it says "leading states of the South" — a hidden niche
 * meant to make people stop and ask "what is that?" This page is the
 * doorway it opens into: Texas as pre-American territory history, and
 * Texas as one of the leading states of the South.
 *
 * Everything here is established history, kept general on purpose:
 * Indigenous peoples, Spanish and Mexican rule, the Republic, statehood,
 * and the Civil War era. No prices, no bookings — this is a history
 * doorway, not a travel product.
 */

export default function TexasHistoryPage({ navigate }) {
  const go = (path) => () => {
    if (typeof navigate === 'function') navigate(path);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '3rem 0' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="badge badge-amber" style={{ marginBottom: '0.75rem' }}>Hidden History · A Doorway from the Welcome Screen</div>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', marginBottom: '0.75rem' }}>
            Texas: The Tiny Star at the Bottom of the Map
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.6 }}>
            You found it — the little Texas tucked at the very tip of the
            welcome picture, under the leading states of the South. It is
            there because Texas history starts long before America, and
            because Texas belongs in the story of the South.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '0.75rem' }}>Before America: Indigenous Texas</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            For thousands of years before any European flag flew over it,
            Texas was home to Indigenous peoples — among them the Caddo in
            the east, the Comanche and Apache across the plains, the
            Karankawa along the Gulf Coast, and the Tonkawa and Wichita
            peoples. Their towns, trails, and trade routes shaped the land
            long before borders were drawn on it.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '0.75rem' }}>Spanish Missions, Then Mexico</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            In the 1700s Spain built missions and presidios across Texas,
            and the land became part of New Spain. When Mexico won its
            independence in 1821, Texas became Mexican territory — a
            northern frontier of a new nation, settled by Tejanos and by
            newcomers arriving from the United States.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '0.75rem' }}>A Republic, Then a State of the South</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Texas won independence in 1836 and stood as its own republic —
            the Republic of Texas — until it joined the United States as a
            state in 1845. When the Civil War came, Texas stood with the
            South. Cotton, cattle, and later oil built its economy, and its
            rivers — the Rio Grande, the Brazos, the Colorado — carried its
            history the way North Carolina&apos;s rivers carry ours.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem', borderLeft: '4px solid var(--accent-amber)' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '0.75rem' }}>Water Holds the History</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            North Carolina is a river and water state: its history lives in
            its rivers, its Indigenous and Aboriginal heritage, and its
            man-made lakes — where whole towns were flooded over and still
            rest below the surface. Texas is the same kind of story. The
            tiny Texas on the welcome screen is an invitation to look for
            the history underneath the water, and underneath the map.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button type="button" onClick={go('/')} className="btn btn-primary" style={{ padding: '0.8rem 1.5rem' }}>
            ← Back to North Carolina
          </button>
          <button type="button" onClick={go('/history')} className="btn btn-secondary" style={{ padding: '0.8rem 1.5rem' }}>
            Explore NC History &amp; Heritage
          </button>
        </div>
      </div>
    </div>
  );
}
