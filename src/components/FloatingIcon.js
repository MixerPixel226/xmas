// Full 10-segment closed snowdrift path [c1x, c1y, c2x, c2y, x, y] starting at M (x0, y0)
const SNOW_SEED = {
  start: [38, 20.5],
  segments: [
    // Top edge (4 segments): soft, even snow layer resting directly on the top rim (y ~ 17..20.5)
    [42, 18.5, 48, 17.5, 56, 17.5],
    [64, 17, 70, 17.5, 78, 17],
    [86, 17.5, 92, 17, 100, 17.5],
    [108, 17.5, 114, 18.5, 118, 20.5],
    // Bottom edge (6 segments): sits flush along the top edge (y ~ 20.5), not on the front face
    [116, 21, 112, 20.8, 106, 20.6],
    [98, 20.5, 92, 20.4, 86, 20.5],
    [82, 20.5, 80, 20.6, 78, 20.5],
    [74, 20.5, 68, 20.4, 62, 20.5],
    [54, 20.5, 46, 20.8, 42, 20.8],
    [40, 20.8, 38, 20.8, 38, 20.5],
  ],
};

const SNOW_FULL = {
  start: [14, 33],
  segments: [
    // Top edge (4 segments): lush 3-mound snowdrift
    [11, 26, 18, 17, 30, 16],
    [39, 7, 56, 6, 68, 13],
    [79, 4, 101, 4, 113, 14],
    [127, 13, 141, 20, 143, 30],
    // Bottom edge (6 segments): cozy overhang wrapping the squircle's top edge
    [145, 38, 137, 43, 130, 39],
    [124, 35, 118, 33, 108, 35],
    [97, 37, 89, 41, 79, 38],
    [69, 35, 60, 39, 49, 38],
    [39, 37, 33, 33, 25, 38],
    [19, 42, 16, 38, 14, 33],
  ],
};

// Back mound tucked completely behind SNOW_SEED, emerging organically at 100% opacity
const BACK_SEED = {
  start: [46, 20],
  segments: [
    [56, 17.5, 68, 17.5, 78, 18.5],
    [88, 17.5, 100, 17.5, 110, 20],
    [102, 20.5, 90, 20.5, 78, 20.5],
    [66, 20.5, 54, 20.5, 46, 20],
  ],
};

const BACK_FULL = {
  start: [28, 24],
  segments: [
    [38, 7, 61, 5, 76, 15],
    [91, 4, 117, 6, 129, 23],
    [135, 31, 122, 36, 102, 34],
    [82, 32, 46, 33, 28, 24],
  ],
};

function lerp(a, b, t) {
  return (a + (b - a) * t).toFixed(1);
}

function buildMorphedPath(fromShape, toShape, level) {
  const sx = lerp(fromShape.start[0], toShape.start[0], level);
  const sy = lerp(fromShape.start[1], toShape.start[1], level);

  const cmds = fromShape.segments.map((fromSeg, idx) => {
    const toSeg = toShape.segments[idx];
    const p = fromSeg.map((val, j) => lerp(val, toSeg[j], level));
    return `C ${p[0]} ${p[1]}, ${p[2]} ${p[3]}, ${p[4]} ${p[5]}`;
  });

  return `M ${sx} ${sy} ${cmds.join(' ')} Z`;
}

/**
 * Renders the floating squircle app icon with 8-petal SVG logo,
 * 100%-opaque morphing snowdrift cap, and pulsing floor shadow.
 * @param {HTMLElement} container
 * @param {{ onShake?: () => void }} [options]
 */
export function mountFloatingIcon(container, options = {}) {
  container.insertAdjacentHTML(
    'beforeend',
    `
    <div class="icon-stage">
      <div class="icon-float-wrapper">
        <div
          id="iconShakeBox"
          class="icon-shake-box"
          role="button"
          tabindex="0"
          title="Нажми или потряси, чтобы стряхнуть снег"
          aria-label="Стряхнуть снег с иконки"
        >
          <div id="iconSquircle" class="app-icon-squircle">
            <svg
              viewBox="0 0 120 120"
              class="icon-petals"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Логотип"
            >
              <defs>
                <radialGradient id="petalFade" cx="60" cy="60" r="53" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0" />
                  <stop offset="28%" stop-color="#E3F2FF" stop-opacity="0.06" />
                  <stop offset="46%" stop-color="#F2F8FF" stop-opacity="0.72" />
                  <stop offset="68%" stop-color="#FFFFFF" stop-opacity="0.98" />
                  <stop offset="100%" stop-color="#FFFFFF" stop-opacity="1" />
                </radialGradient>

                <linearGradient id="petalHighlight" x1="60" y1="7" x2="60" y2="44" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95" />
                  <stop offset="65%" stop-color="#FFFFFF" stop-opacity="0.35" />
                  <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
                </linearGradient>

                <g id="singlePetal">
                  <path
                    d="
                      M 60 7.5
                      C 66.2 7.5, 70.6 12.2, 69.8 18.4
                      L 66.3 36.8
                      C 65.6 40.5, 63.1 42.8, 60 42.8
                      C 56.9 42.8, 54.4 40.5, 53.7 36.8
                      L 50.2 18.4
                      C 49.4 12.2, 53.8 7.5, 60 7.5
                      Z"
                    fill="url(#petalFade)"
                  />
                  <path
                    d="
                      M 60 9
                      C 64.8 9, 68.4 12.8, 67.7 17.8
                      L 64.7 34.5
                      C 64.1 37.5, 62.2 39.2, 60 39.2
                      C 57.8 39.2, 55.9 37.5, 55.3 34.5
                      L 52.3 17.8
                      C 51.6 12.8, 55.2 9, 60 9
                      Z"
                    stroke="url(#petalHighlight)"
                    stroke-width="1.2"
                  />
                </g>
              </defs>

              <g>
                <use href="#singlePetal" transform="rotate(0 60 60)" />
                <use href="#singlePetal" transform="rotate(45 60 60)" />
                <use href="#singlePetal" transform="rotate(90 60 60)" />
                <use href="#singlePetal" transform="rotate(135 60 60)" />
                <use href="#singlePetal" transform="rotate(180 60 60)" />
                <use href="#singlePetal" transform="rotate(225 60 60)" />
                <use href="#singlePetal" transform="rotate(270 60 60)" />
                <use href="#singlePetal" transform="rotate(315 60 60)" />
              </g>
            </svg>
          </div>

          <svg
            viewBox="0 0 156 54"
            class="icon-snowdrift"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="snowBack" x1="78" y1="6" x2="78" y2="34" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#E7F3FF" />
                <stop offset="100%" stop-color="#B9DBFF" />
              </linearGradient>
              <linearGradient id="snowMain" x1="72" y1="4" x2="82" y2="42" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#FFFFFF" />
                <stop offset="45%" stop-color="#F6FAFF" />
                <stop offset="78%" stop-color="#DCEEFF" />
                <stop offset="100%" stop-color="#B9DBFF" />
              </linearGradient>
              <linearGradient id="snowEdgeShadow" x1="78" y1="26" x2="78" y2="42" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#9BC9FF" stop-opacity="0" />
                <stop offset="100%" stop-color="#87BEFF" stop-opacity="0.5" />
              </linearGradient>
              <clipPath id="snowMainClip">
                <use href="#snowMainPath" />
              </clipPath>
            </defs>

            <path
              id="snowBackPath"
              d="${buildMorphedPath(BACK_SEED, BACK_FULL, 1)}"
              fill="url(#snowBack)"
            />

            <path
              id="snowMainPath"
              d="${buildMorphedPath(SNOW_SEED, SNOW_FULL, 1)}"
              fill="url(#snowMain)"
            />

            <path
              d="
                M 15 33
                C 23 30, 31 29, 41 31
                C 54 33, 67 29, 80 31
                C 94 33, 109 28, 124 30
                C 132 31, 139 33, 142 30
                C 143 38, 136 43, 130 39
                C 124 35, 118 33, 108 35
                C 97 37, 89 41, 79 38
                C 69 35, 60 39, 49 38
                C 39 37, 33 33, 25 38
                C 19 42, 16 38, 15 33
                Z"
              fill="url(#snowEdgeShadow)"
              clip-path="url(#snowMainClip)"
            />

            <g clip-path="url(#snowMainClip)">
              <path d="M 41 13.5 C 48 9.5, 58 9.5, 64 13.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.95" />
              <path d="M 83 10.5 C 92 7.5, 102 8.5, 108 12.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.95" />
              <circle cx="123" cy="19" r="1.4" fill="#FFFFFF" opacity="0.9" />
            </g>
          </svg>
        </div>
      </div>

      <div class="icon-shadow" aria-hidden="true"></div>
    </div>
    `,
  );

  const shakeBox = container.querySelector('#iconShakeBox');
  const squircle = container.querySelector('#iconSquircle');
  const snowMainPath = container.querySelector('#snowMainPath');
  const snowBackPath = container.querySelector('#snowBackPath');

  let lastShakeAt = 0;

  function triggerShake() {
    const now = performance.now();
    if (now - lastShakeAt < 380) {
      return;
    }
    lastShakeAt = now;

    shakeBox.classList.remove('is-shaking');
    void shakeBox.offsetWidth;
    shakeBox.classList.add('is-shaking');

    if (options.onShake) {
      options.onShake();
    }
  }

  shakeBox.addEventListener('animationend', () => {
    shakeBox.classList.remove('is-shaking');
  });

  shakeBox.addEventListener('click', triggerShake);

  shakeBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerShake();
    }
  });

  // Detect rapid back-and-forth pointer movement across the icon ("shake")
  let lastX = null;
  let lastDir = 0;
  let reversals = 0;
  let shakeWindowStart = 0;

  shakeBox.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - shakeWindowStart > 420) {
      reversals = 0;
      shakeWindowStart = now;
    }

    if (lastX !== null) {
      const dx = e.clientX - lastX;
      if (Math.abs(dx) > 5) {
        const dir = dx > 0 ? 1 : -1;
        if (lastDir !== 0 && dir !== lastDir) {
          reversals += 1;
          if (reversals >= 2) {
            reversals = 0;
            triggerShake();
          }
        }
        lastDir = dir;
        lastX = e.clientX;
      }
    } else {
      lastX = e.clientX;
    }
  });

  shakeBox.addEventListener('pointerleave', () => {
    lastX = null;
    lastDir = 0;
    reversals = 0;
  });

  return {
    getLandingRect: () => squircle.getBoundingClientRect(),
    setSnowLevel: (level) => {
      const clamped = Math.max(0, Math.min(1, level));
      if (clamped <= 0.015) {
        shakeBox.style.setProperty('--snow-visibility', 'hidden');
        shakeBox.style.setProperty('--snow-opacity', '0');
        return;
      }

      // Always 100% opaque at every stage — zero translucent layers during growth
      shakeBox.style.setProperty('--snow-visibility', 'visible');
      shakeBox.style.setProperty('--snow-opacity', '1');
      snowMainPath.setAttribute('d', buildMorphedPath(SNOW_SEED, SNOW_FULL, clamped));
      snowBackPath.setAttribute('d', buildMorphedPath(BACK_SEED, BACK_FULL, clamped));
    },
  };
}
