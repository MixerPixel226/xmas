const ENTER_FULLSCREEN_PATH =
  'M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3';
const EXIT_FULLSCREEN_PATH =
  'M9 4v3a2 2 0 0 1-2 2H4M20 9h-3a2 2 0 0 1-2-2V4M15 20v-3a2 2 0 0 1 2-2h3M4 15h3a2 2 0 0 1 2 2v3';

const MOON_MARKUP =
  '<path d="M20.35 14.35A8.5 8.5 0 0 1 9.65 3.65a8.5 8.5 0 1 0 10.7 10.7Z" />';
const SUN_MARKUP =
  '<circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />';

const THEME_STORAGE_KEY = 'new-year-theme';

/**
 * Renders the bottom minimalistic icon-only control bar
 * (snow toggle, dark/light background toggle, fullscreen).
 * @param {HTMLElement} container
 * @param {import('./Snowfall.js').Snowfall} snowfall
 */
export function mountControls(container, snowfall) {
  container.insertAdjacentHTML(
    'beforeend',
    `
    <footer class="controls-footer">
      <button
        id="snowToggleBtn"
        type="button"
        title="Выключить снег"
        aria-label="Выключить снег"
        aria-pressed="true"
        class="icon-btn"
      >
        <svg
          class="control-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2.5v19" />
          <path d="M3.77 7.25l16.46 9.5" />
          <path d="M20.23 7.25l-16.46 9.5" />
          <path d="M9.75 4.75L12 7l2.25-2.25" />
          <path d="M9.75 19.25L12 17l2.25 2.25" />
          <path d="M4.6 10.35L7.65 9.5L6.85 6.45" />
          <path d="M19.4 13.65l-3.05.85l.8 3.05" />
          <path d="M17.15 6.45L16.35 9.5l3.05.85" />
          <path d="M6.85 17.55l.8-3.05l-3.05-.85" />
        </svg>
      </button>

      <button
        id="themeToggleBtn"
        type="button"
        title="Тёмный фон"
        aria-label="Тёмный фон"
        aria-pressed="false"
        class="icon-btn"
      >
        <svg
          id="themeIconSvg"
          class="control-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          ${MOON_MARKUP}
        </svg>
      </button>

      <button
        id="fullscreenBtn"
        type="button"
        title="На весь экран"
        aria-label="На весь экран"
        class="icon-btn"
      >
        <svg
          class="control-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path id="fullscreenIconPath" d="${ENTER_FULLSCREEN_PATH}" />
        </svg>
      </button>
    </footer>
    `,
  );

  const snowToggleBtn = container.querySelector('#snowToggleBtn');
  const themeToggleBtn = container.querySelector('#themeToggleBtn');
  const themeIconSvg = container.querySelector('#themeIconSvg');
  const fullscreenBtn = container.querySelector('#fullscreenBtn');
  const fullscreenIconPath = container.querySelector('#fullscreenIconPath');

  snowToggleBtn.addEventListener('click', () => {
    const enabled = snowfall.toggle();
    const label = enabled ? 'Выключить снег' : 'Включить снег';
    snowToggleBtn.title = label;
    snowToggleBtn.setAttribute('aria-label', label);
    snowToggleBtn.setAttribute('aria-pressed', String(enabled));
    snowToggleBtn.classList.toggle('is-off', !enabled);
  });

  function applyTheme(isDark) {
    document.body.classList.toggle('is-dark', isDark);
    const label = isDark ? 'Светлый фон' : 'Тёмный фон';
    themeToggleBtn.title = label;
    themeToggleBtn.setAttribute('aria-label', label);
    themeToggleBtn.setAttribute('aria-pressed', String(isDark));
    themeIconSvg.innerHTML = isDark ? SUN_MARKUP : MOON_MARKUP;
  }

  let savedDark = false;
  try {
    savedDark = localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    savedDark = false;
  }
  if (savedDark) {
    applyTheme(true);
  }

  themeToggleBtn.addEventListener('click', () => {
    const isDark = !document.body.classList.contains('is-dark');
    applyTheme(isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  });

  function syncFullscreenButton() {
    const isFs = Boolean(document.fullscreenElement);
    const label = isFs ? 'Выйти из полноэкранного режима' : 'На весь экран';
    fullscreenBtn.title = label;
    fullscreenBtn.setAttribute('aria-label', label);
    fullscreenIconPath.setAttribute('d', isFs ? EXIT_FULLSCREEN_PATH : ENTER_FULLSCREEN_PATH);
  }

  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  document.addEventListener('fullscreenchange', syncFullscreenButton);
}
