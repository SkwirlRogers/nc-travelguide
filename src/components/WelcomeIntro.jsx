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
 * Overlays added on top of the picture, per Skwirl:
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

export default function WelcomeIntro({ onEnter }) {
  const [imgSrc, setImgSrc] = useState(null);
  const [failed, setFailed] = useState(false);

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
