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
 * 2026-12-03 — the welcome VIDEO sandwich (LIVE 2026-12-03, pushed to main):
 * the welcome is a three-layer sandwich, all from the picture and the
 * approved 10-second Gemini Veo v2 welcome animation — clip
 * gemini_generated_video_d2622a66.mp4 (1280x720, 10.0 sec, h264/aac, Nov 30;
 * NOT 1920x1080, no such file exists; NOT a video generated today — see
 * note at the bottom). The clip is the same scene animated: willow
 * branches swaying, clouds drifting, water rippling, cars rolling down
 * the S-curve road, city lights. BUT the clip as generated is not clean
 * enough to show whole, so it is cropped to just its animated map/road
 * band and the picture supplies the clean top and bottom:
 *   - TOP: the picture's own top slice, y 0-330 of 1152x2048
 *     (public/welcome-intro-top.webp.b64) — "LEADING STATES OF THE SOUTH",
 *     the GA NC TN AL MS pills, "Welcome to North Carolina". The
 *     picture has no "Travel Guide" line baked in; the site's existing
 *     HTML "Travel Guide" overlay supplies it (see below).
 *   - MIDDLE: the video cropped to its animated map/road band only,
 *     y 282-540 of 1280x720 (public/welcome-band.mp4.b64, 1280x258,
 *     2,734,845 bytes, md5 2c66e8565e28ab01ca54cbf9231893a2). Cropped OUT:
 *     the video's own "LEADING STATES" header, its own pills, its own
 *     "Welcome to North Carolina" heading and its own "Travel Guide"
 *     line (above y 282), and its doubled states rows (two rows of
 *     LA/MS/AL/NC/SC/TN/FL, with SC twice) plus its baked-in gold
 *     "Ready to Travel" pill (below y 540). The band shows only the
 *     animated NC map with its labels, the S-curve road with its own
 *     moving cars, the homes and skyline at the edges, and water with
 *     confetti at its bottom edge. No baked-in button anywhere in it —
 *     the HTML gold button (now with the coast-to-coast gradient) is
 *     the only button, on top.
 *   - BOTTOM: the picture's own bottom slice, y 1500-2048 of 1152x2048
 *     (public/welcome-intro-bottom.webp.b64) — water with confetti, the
 *     SINGLE states row LA MS AL NC SC TN FL (one SC), "You're Coming
 *     Home and we're going to keep it that way.", and the tiny Texas
 *     with "TX • quiet hidden-history niche".
 * The three layers stack full-width with their true proportions — width
 * 100%, height auto, no cover scaling anywhere — so the video band fits
 * the frame at phone width with NO side-cropping (the live check found
 * the cropping was in the welcome dialog itself: the illustration was
 * scaled cover-style to viewport height with overflow hidden, so on a
 * narrow phone only the centre strip showed; this sandwich does not do
 * that). Frame height is the stack's own height (see
 * .nc-pic-frame--sandwich in welcome-patch.css). All three layers are
 * base64 like the picture (same GitHub-connector reason); the band b64
 * is 3,646,460 bytes, the top slice 50,356, the bottom slice 202,720.
 *
 * Overlays in sandwich mode (per Skwirl 2026-12-03, as refined):
 * - "Travel Guide" in gold/cream serif, HTML overlay, just under the
 *   picture's "Welcome to North Carolina" line — in the sandwich that is
 *   28.2% down the frame (see .nc-pic-frame--sandwich .nc-pic-guide),
 *   not the 15.2% it was on the tall portrait picture.
 * - Gold "Ready to Travel" button dead centre (left 50%, top 37% of the
 *   frame — unchanged), over the animated map band, with the dark-brown
 *   coast-to-coast gradient (Mountains → Piedmont → Coast).
 * - County dots that pop up like little fish, REMAPPED onto the video
 *   band: on the portrait picture they spanned top 28-70% of the frame;
 *   in the sandwich the map band is 29.7-50.6% of the frame height, so
 *   each dot's top is remapped linearly into that band (see
 *   BAND_TOP_PCT / BAND_BOTTOM_PCT below). Left positions unchanged.
 * - Gold sweep across the frame once on load (unchanged).
 * - Texas pill (top 94.5%, unchanged) over the tiny Texas in the
 *   bottom slice; navigates to /history/texas.
 * - CARS OVERLAY REMOVED in sandwich mode: the HTML S-curve cars SVG
 *   would double the video's own moving cars on the same road, and its
 *   path spans the whole frame (top slice, band and bottom slice) while
 *   the road only exists in the band. The video's own cars are the
 *   animation now. The SVG cars stay in picture-fallback mode, where
 *   the static picture needs them.
 *
 * Fallback: if the band video (or either picture slice) cannot be
 * fetched, decoded, or played, the welcome falls back to the exact
 * portrait picture with ALL its original overlays (original dot
 * positions, cars SVG included), unchanged.
 *
 * NOTE on the clips: this preview is built from the Nov 30 clips on
 * disk here (gemini_generated_video_d2622a66.mp4, Dec 1 02:32). Skwirl
 * generated a welcome video TODAY (Dec 3) in a ChatGPT session — that
 * video was NOT fetched and is NOT in this build, per her correction
 * ("do NOT fetch or grab any video from ChatGPT"). If she is not
 * satisfied with this preview, she will tell us whether to go get
 * today's video; the fallback she named is handing the work to that
 * ChatGPT session, which she says is already prepped and ready.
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
const BAND_B64_URL = '/welcome-band.mp4.b64';
const TOP_B64_URL = '/welcome-intro-top.webp.b64';
const BOTTOM_B64_URL = '/welcome-intro-bottom.webp.b64';

/* Decode a fetched base64 text file to a blob URL of the given MIME type.
 * Same helper for the picture, the slices and the video band: the bytes
 * the browser gets are identical to the source files. */
function b64ToObjectUrl(b64, mimeType) {
  const clean = b64.replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}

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

/* Sandwich geometry, in percent of the frame height. The stack's heights
 * in units of the frame width: top slice 330/1152 = 0.28646, video band
 * 258/1280 = 0.20156, bottom slice 548/1152 = 0.47569; total 0.96371.
 * So the video band runs from 29.7% to 50.6% down the frame. The county
 * dots were placed for the portrait picture (top 28-70% of the frame);
 * in sandwich mode each dot's top is remapped linearly into the band. */
const BAND_TOP_PCT = 29.7;
const BAND_BOTTOM_PCT = 50.6;
const DOTS_ORIG_TOP_MIN = 28;
const DOTS_ORIG_TOP_MAX = 70;
function remapDotsForBand(dots) {
  const span = BAND_BOTTOM_PCT - BAND_TOP_PCT;
  const origSpan = DOTS_ORIG_TOP_MAX - DOTS_ORIG_TOP_MIN;
  return dots.map((dot) => ({
    ...dot,
    top: +(BAND_TOP_PCT + ((dot.top - DOTS_ORIG_TOP_MIN) * span) / origSpan).toFixed(1),
  }));
}

export default function WelcomeIntro({ onEnter, navigate }) {
  const [imgSrc, setImgSrc] = useState(null);
  const [bandSrc, setBandSrc] = useState(null);
  const [topSrc, setTopSrc] = useState(null);
  const [bottomSrc, setBottomSrc] = useState(null);
  const [bandFailed, setBandFailed] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reduceMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      !!window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // Keep the page behind the welcome from scrolling. Restore the exact
  // previous inline value when the welcome closes or this component unmounts.
  // (Live behaviour since the Nov 30 round-2 fix — kept in the sandwich build.)
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Fetch one base64 asset and decode it to a blob URL. Each asset has
  // its own effect so a failure in one does not block the others; any
  // failure in the band or a picture slice falls back to the full picture.
  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;
    fetch(B64_URL)
      .then((res) => {
        if (!res.ok) throw new Error('welcome image not found');
        return res.text();
      })
      .then((b64) => {
        objectUrl = b64ToObjectUrl(b64, 'image/webp');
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
    let cancelled = false;
    let objectUrl = null;
    fetch(BAND_B64_URL)
      .then((res) => {
        if (!res.ok) throw new Error('welcome video band not found');
        return res.text();
      })
      .then((b64) => {
        objectUrl = b64ToObjectUrl(b64, 'video/mp4');
        if (!cancelled) setBandSrc(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setBandFailed(true);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;
    fetch(TOP_B64_URL)
      .then((res) => {
        if (!res.ok) throw new Error('welcome top slice not found');
        return res.text();
      })
      .then((b64) => {
        objectUrl = b64ToObjectUrl(b64, 'image/webp');
        if (!cancelled) setTopSrc(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setBandFailed(true);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;
    fetch(BOTTOM_B64_URL)
      .then((res) => {
        if (!res.ok) throw new Error('welcome bottom slice not found');
        return res.text();
      })
      .then((b64) => {
        objectUrl = b64ToObjectUrl(b64, 'image/webp');
        if (!cancelled) setBottomSrc(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setBandFailed(true);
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

  // Sandwich needs the band video AND both picture slices. Any failure
  // there falls back to the full static picture with its original overlays.
  const showSandwich = !!bandSrc && !!topSrc && !!bottomSrc && !bandFailed;
  const showPicture = !showSandwich && !!imgSrc && !failed;
  // Wait for the sandwich before showing the frame, so the welcome does
  // not jump from the tall portrait picture to the sandwich once the
  // (larger) band file arrives. If the band fails, the picture shows.
  const ready = showSandwich || showPicture;
  const dots = showSandwich ? remapDotsForBand(COUNTY_DOTS) : COUNTY_DOTS;

  return (
    <div className="nc-pic-welcome" role="dialog" aria-modal="true" aria-label="Welcome to North Carolina Travel Guide">
      {failed && !showSandwich ? (
        <p className="nc-pic-loading">Welcome to North Carolina — tap below to enter the guide.</p>
      ) : !ready ? (
        <p className="nc-pic-loading">Welcome to North Carolina…</p>
      ) : (
        <div className={`nc-pic-frame${showSandwich ? ' nc-pic-frame--sandwich' : ''}`}>
          {showSandwich ? (
            <>
              <img
                className="nc-pic-sandwich-top"
                src={topSrc}
                alt=""
                aria-hidden="true"
              />
              <video
                className="nc-pic-video-band"
                src={bandSrc}
                poster={imgSrc || undefined}
                autoPlay={!reduceMotion}
                muted
                loop
                playsInline
                onError={() => setBandFailed(true)}
                aria-label="Welcome to North Carolina — Travel Guide. Animated North Carolina map with the S-curve highway and cars, old log and wood homes becoming a modern skyline. You're Coming Home and we're going to keep it that way."
              />
              <img
                className="nc-pic-sandwich-bottom"
                src={bottomSrc}
                alt=""
                aria-hidden="true"
              />
            </>
          ) : (
            <img
              className="nc-pic-img"
              src={imgSrc}
              alt="Welcome to North Carolina — Travel Guide. Leading states of the South, with North Carolina highlighted. A warm brown North Carolina silhouette with the S-curve highway and cars, old log and wood homes becoming a modern skyline, and Southern states in the water below. You're Coming Home and we're going to keep it that way."
            />
          )}
          {/* Overlays. In sandwich mode the county dots are remapped onto
              the video band (see remapDotsForBand) and the S-curve cars SVG
              is NOT rendered — the video has its own moving cars on the
              same road; the SVG would double them and its path spans the
              whole frame while the road only exists in the band. In
              picture-fallback mode the overlays are exactly as they were
              on the portrait picture, cars included. */}
          <div className="nc-pic-guide" aria-hidden="true">Travel Guide</div>
          <button type="button" className="nc-pic-ready" onClick={onEnter}>
            Ready to Travel ↗
          </button>
          <div className="nc-pic-overlay" aria-hidden="true">
            {dots.map((dot, i) => (
              <span
                key={i}
                className="nc-pic-county-dot"
                style={{ left: `${dot.left}%`, top: `${dot.top}%`, background: dot.color, animationDelay: dot.delay }}
              />
            ))}
            {!showSandwich && (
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
            )}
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
