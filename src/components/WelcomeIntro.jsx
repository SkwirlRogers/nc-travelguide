import React, { useEffect, useState } from 'react';

/* NC Travel Guide — welcome intro layer (homepage only).
 *
 * THE PICTURE IS THE WELCOME SCREEN. The exact generated welcome picture
 * (media-generation-nc-travel-guide-intro-preview-0-11a050b2-874f-4ce5-afe3-01aaa0ac1362.webp,
 * 1152x2048, SHA-256 8ed9d278a3b980ada494c504aeb406a23c78402b45bc747704f826af5bcf8bef)
 * is stored in the repo as public/welcome-intro.webp.b64 — base64 text of
 * those exact bytes. (The GitHub connector transports UTF-8 text only: a
 * binary .webp pushed through it comes back double-encoded, verified
 * 2026-11-30 with a test file. Base64 round-trips losslessly, so the bytes
 * the browser decodes here are identical to the picture file.)
 *
 * This component fetches that file, decodes it to the identical bytes, and
 * shows the picture whole. It does NOT redraw the welcome in HTML: no
 * silhouette SVG, no city labels, no highway shields — all of that is in
 * the picture itself.
 *
 * 2026-11-30 (corrected surgical patch): the picture is animated IN PLACE
 * only — the whole frame opens in 3D (see .nc-pic-frame in
 * welcome-patch.css). The picture is one flattened image, so the
 * silhouette and buildings cannot rotate separately; nothing here splits
 * it into layers. On top of it, as overlays only:
 * - "Travel Guide" in gold/cream serif, centred directly under
 *   "Welcome to North Carolina" on the picture (the picture itself has no
 *   "Travel Guide" line — it must not be left off).
 * - Gold "Ready to Travel" button dead centre of the brown silhouette
 *   (left 50%, top 37% of the picture frame), per Skwirl 2026-11-30 —
 *   she wants it in the centre of the silhouette, not below the picture.
 *   It is kept as compact as possible while staying readable/tappable,
 *   so it covers as little as possible — but it does sit over part of
 *   the Triad label / I-40 area at centre. That is her call, not a bug.
 *   (No autoFocus: focusing it would scroll the tall picture past its
 *   top on load.)
 * - County dots that pop up like little fish in a pond, disappear and
 *   reappear in a cycle, across the silhouette (overlay only).
 * - Little cars driving the S-curve highways I-40, I-95, I-85, US 1 and
 *   US 70 (SVG overlay only, animated with SMIL).
 * - A soft gold city sweep across the frame once on load (overlay only).
 * - The tiny Texas at the very tip bottom centre of the picture is a
 *   doorway: a small "Texas — a hidden history" pill sits over it and
 *   navigates to /history/texas (uses the navigate prop HomePage
 *   already passes; the welcome itself is dismissed by that navigation).
 * The frame is the full viewport width (see .nc-pic-frame in index.css):
 * no centred portrait box, no blue side margins, no scaleX stretch — the
 * picture keeps its true proportions and the whole picture is visible by
 * scrolling. "Travel Guide" sits at top 15.2%, in clean sky under the
 * picture's "Welcome to North Carolina" line.
 *
 * Dismissing the layer (Ready to Travel / Continue to the guide / Escape)
 * reveals the existing homepage underneath, untouched. The layer is an
 * ADD: nothing below it is changed, deleted or replaced.
 */

const B64_URL = '/welcome-intro.webp.b64';

/* County dots: positions (percent of the picture frame) spread across the
 * silhouette band, colours cycling the guide's palette. They are dots
 * only — no labels, no county shapes — the picture already has those. */
const COUNTY_DOTS = [
  { left: 12, top: 34, color: '#f59e0b', delay: '0s' },
  { left: 22, top: 44, color: '#3b82f6', delay: '0.4s' },
  { left: 30, top: 30, color: '#10b981', delay: '0.8s' },
  { left: 38, top: 52, color: '#f59e0b', delay: '1.2s' },
  { left: 46, top: 38, color: '#ef4444', delay: '1.6s' },
  { left: 54, top: 58, color: '#3b82f6', delay: '2s' },
  { left: 62, top: 34, color: '#10b981', delay: '2.4s' },
  { left: 70, top: 48, color: '#f59e0b', delay: '2.8s' },
  { left: 78, top: 36, color: '#ef4444', delay: '3.2s' },
  { left: 86, top: 52, color: '#3b82f6', delay: '3.6s' },
  { left: 18, top: 62, color: '#10b981', delay: '4s' },
  { left: 28, top: 70, color: '#f59e0b', delay: '4.4s' },
  { left: 42, top: 66, color: '#3b82f6', delay: '0.2s' },
  { left: 58, top: 70, color: '#ef4444', delay: '0.6s' },
  { left: 68, top: 64, color: '#10b981', delay: '1s' },
  { left: 82, top: 68, color: '#f59e0b', delay: '1.4s' },
  { left: 34, top: 42, color: '#ef4444', delay: '1.8s' },
  { left: 50, top: 46, color: '#3b82f6', delay: '2.2s' },
  { left: 66, top: 42, color: '#10b981', delay: '2.6s' },
  { left: 74, top: 58, color: '#f59e0b', delay: '3s' },
  { left: 26, top: 54, color: '#3b82f6', delay: '3.4s' },
  { left: 60, top: 28, color: '#ef4444', delay: '3.8s' },
  { left: 44, top: 30, color: '#10b981', delay: '4.2s' },
  { left: 88, top: 44, color: '#f59e0b', delay: '4.6s' },
];

export default function WelcomeIntro({ onEnter, navigate }) {
  const [imgSrc, setImgSrc] = useState(null);
  const [failed, setFailed] = useState(false);

  // Keep the page behind the welcome from scrolling. Restore the exact
  // previous inline value when the welcome closes or this component unmounts.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;
    fetch(B64_URL)
      .then((res) => {
        if (!res.ok) throw new Error('welcome image not found');
        return res.text();
      })
      .then((b64) => {
        const clean = b64.replace(/\s+/g, '');
        const bin = atob(clean);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        objectUrl = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
        if (!cancelled) setImgSrc(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onEnter();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onEnter]);

  const goTexas = () => {
    if (typeof navigate === 'function') {
      onEnter();
      navigate('/history/texas');
    }
  };

  return (
    <div className="nc-pic-welcome" role="dialog" aria-modal="true" aria-label="Welcome to North Carolina Travel Guide">
      {failed ? (
        <p className="nc-pic-loading">Welcome to North Carolina — tap below to enter the guide.</p>
      ) : !imgSrc ? (
        <p className="nc-pic-loading">Welcome to North Carolina…</p>
      ) : (
        <div className="nc-pic-frame">
          <img
            className="nc-pic-img"
            src={imgSrc}
            alt="Welcome to North Carolina — Travel Guide. Leading states of the South, with North Carolina highlighted. A warm brown North Carolina silhouette with the S-curve highway and cars, old log and wood homes becoming a modern skyline, and Southern states in the water below. You're Coming Home and we're going to keep it that way."
          />
          <div className="nc-pic-guide" aria-hidden="true">Travel Guide</div>
          <button type="button" className="nc-pic-ready" onClick={onEnter}>
            Ready to Travel ↗
          </button>
          {/* Animation overlays only — the picture itself is untouched.
              County dots pop like fish in a pond; cars drive the S-curve;
              a gold sweep crosses the frame once on load. */}
          <div className="nc-pic-overlay" aria-hidden="true">
            {COUNTY_DOTS.map((dot, i) => (
              <span
                key={i}
                className="nc-pic-county-dot"
                style={{ left: `${dot.left}%`, top: `${dot.top}%`, background: dot.color, animationDelay: dot.delay }}
              />
            ))}
            <svg className="nc-pic-cars" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path id="nc-pic-s-curve" d="M 6 82 C 28 62, 24 48, 48 44 C 72 40, 68 24, 94 16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.7" strokeDasharray="2.5 2" />
              <circle r="1.7" fill="#fbbf24" stroke="#78350f" strokeWidth="0.4">
                <animateMotion dur="11s" repeatCount="indefinite">
                  <mpath href="#nc-pic-s-curve" />
                </animateMotion>
              </circle>
              <circle r="1.7" fill="#60a5fa" stroke="#1e3a5f" strokeWidth="0.4">
                <animateMotion dur="14s" begin="3s" repeatCount="indefinite">
                  <mpath href="#nc-pic-s-curve" />
                </animateMotion>
              </circle>
              <circle r="1.7" fill="#34d399" stroke="#064e3b" strokeWidth="0.4">
                <animateMotion dur="17s" begin="6s" repeatCount="indefinite">
                  <mpath href="#nc-pic-s-curve" />
                </animateMotion>
              </circle>
            </svg>
            <div className="nc-pic-sweep" />
          </div>
          {/* Tiny Texas at the very tip bottom centre of the picture:
              a doorway into the hidden-history section on Texas. */}
          <button type="button" className="nc-pic-texas" onClick={goTexas} aria-label="Texas — a hidden history. Open the Texas hidden-history page.">
            Texas — a hidden history ↗
          </button>
        </div>
      )}
      <div className="nc-pic-actions">
        <button type="button" className="nc-pic-skip" onClick={onEnter}>
          Continue to the guide ↓
        </button>
      </div>
    </div>
  );
}
