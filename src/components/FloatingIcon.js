/**
 * Renders the floating squircle app icon with 8-petal SVG logo,
 * snowdrift cap, and pulsing floor shadow.
 * @param {HTMLElement} container
 */
export function mountFloatingIcon(container) {
  container.insertAdjacentHTML(
    'beforeend',
    `
    <div class="icon-stage">
      <div class="icon-float-wrapper">
        <div class="app-icon-squircle">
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
          </defs>

          <!-- Задний холмик сугроба для глубины -->
          <path
            d="M 28 24 C 38 7, 61 5, 76 15 C 91 4, 117 6, 129 23 C 135 31, 122 36, 102 34 C 82 32, 46 33, 28 24 Z"
            fill="url(#snowBack)"
          />

          <!-- Основной гладкий объёмный сугроб -->
          <path
            d="
              M 14 33
              C 11 26, 18 17, 30 16
              C 39 7, 56 6, 68 13
              C 79 4, 101 4, 113 14
              C 127 13, 141 20, 143 30
              C 145 38, 137 43, 130 39
              C 124 35, 118 33, 108 35
              C 97 37, 89 41, 79 38
              C 69 35, 60 39, 49 38
              C 39 37, 33 33, 25 38
              C 19 42, 16 38, 14 33
              Z"
            fill="url(#snowMain)"
          />

          <!-- Плавная полутень по нижней кромке -->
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
          />

          <!-- Мягкие блики на верхушках -->
          <path d="M 41 13.5 C 48 9.5, 58 9.5, 64 13.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.95" />
          <path d="M 83 10.5 C 92 7.5, 102 8.5, 108 12.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.95" />
          <circle cx="123" cy="19" r="1.4" fill="#FFFFFF" opacity="0.9" />
        </svg>
      </div>

      <div class="icon-shadow" aria-hidden="true"></div>
    </div>
    `,
  );
}
