import { pluralize } from '../utils/pluralize.js';

const UNIT_FORMS = {
  days: ['день', 'дня', 'дней'],
  hours: ['час', 'часа', 'часов'],
  minutes: ['минута', 'минуты', 'минут'],
};

/**
 * Returns the upcoming January 1st 00:00:00 target,
 * or a 5-second countdown when `?test=1` is present in the URL.
 */
function getNextNewYear(isTestMode) {
  const now = new Date();
  const year = now.getFullYear() + 1;
  return {
    year,
    date: isTestMode
      ? new Date(now.getTime() + 5200)
      : new Date(year, 0, 1, 0, 0, 0, 0),
  };
}

/**
 * Renders and drives the New Year countdown timer.
 * @param {HTMLElement} container
 * @param {{ onNewYear?: (year: number) => void }} [options]
 */
export function mountCountdown(container, options = {}) {
  const isTestMode = new URLSearchParams(window.location.search).get('test') === '1';
  const target = getNextNewYear(isTestMode);

  container.insertAdjacentHTML(
    'beforeend',
    `
    <div id="subtitleWrap" class="subtitle-wrap">
      <p class="subtitle-text">
        До Нового <span id="targetYear">${target.year}</span> года
      </p>
    </div>

    <div id="countdownGrid" class="countdown-grid">
      <div class="countdown-unit">
        <span id="days" class="countdown-value">00</span>
        <span id="daysLabel" class="countdown-label">дней</span>
      </div>

      <div class="countdown-unit">
        <span class="countdown-separator" aria-hidden="true">:</span>
        <span id="hours" class="countdown-value">00</span>
        <span id="hoursLabel" class="countdown-label">часов</span>
      </div>

      <div class="countdown-unit">
        <span class="countdown-separator" aria-hidden="true">:</span>
        <span id="minutes" class="countdown-value">00</span>
        <span id="minutesLabel" class="countdown-label">минут</span>
      </div>

      <div class="countdown-unit">
        <span class="countdown-separator" aria-hidden="true">:</span>
        <span id="seconds" class="countdown-value">00</span>
        <span class="countdown-label">секунд</span>
      </div>
    </div>

    <div id="celebrationMessage" class="celebration is-hidden">
      <h1 class="celebration-title">
        С Новым <span id="celebrationYear">${target.year}</span> годом!
      </h1>
      <p class="celebration-subtitle">
        Пусть этот год принесет свет, тепло и вдохновение
      </p>
    </div>
    `,
  );

  const subtitleWrapEl = container.querySelector('#subtitleWrap');
  const countdownGridEl = container.querySelector('#countdownGrid');
  const celebrationEl = container.querySelector('#celebrationMessage');
  const celebrationYearEl = container.querySelector('#celebrationYear');

  const els = {
    days: container.querySelector('#days'),
    hours: container.querySelector('#hours'),
    minutes: container.querySelector('#minutes'),
    seconds: container.querySelector('#seconds'),
    daysLabel: container.querySelector('#daysLabel'),
    hoursLabel: container.querySelector('#hoursLabel'),
    minutesLabel: container.querySelector('#minutesLabel'),
  };

  let lastRenderedSecond = -1;
  let celebrated = false;

  function showCelebration(year) {
    if (celebrated) {
      return;
    }
    celebrated = true;
    celebrationYearEl.textContent = String(year);
    subtitleWrapEl.classList.add('is-hidden');
    countdownGridEl.classList.add('is-hidden');
    celebrationEl.classList.remove('is-hidden');

    if (options.onNewYear) {
      options.onNewYear(year);
    }
  }

  function tick() {
    const now = new Date();

    // Show celebration throughout January 1st (unless testing via ?test=1)
    if (!isTestMode && now.getMonth() === 0 && now.getDate() === 1) {
      showCelebration(now.getFullYear());
      return;
    }

    const diff = target.date.getTime() - now.getTime();
    if (diff <= 0) {
      showCelebration(target.year);
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    if (totalSeconds === lastRenderedSecond) {
      return;
    }
    lastRenderedSecond = totalSeconds;

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    els.days.textContent = String(days).padStart(2, '0');
    els.hours.textContent = String(hours).padStart(2, '0');
    els.minutes.textContent = String(minutes).padStart(2, '0');
    els.seconds.textContent = String(seconds).padStart(2, '0');

    els.daysLabel.textContent = pluralize(days, UNIT_FORMS.days);
    els.hoursLabel.textContent = pluralize(hours, UNIT_FORMS.hours);
    els.minutesLabel.textContent = pluralize(minutes, UNIT_FORMS.minutes);
  }

  tick();
  const intervalId = setInterval(tick, 250);

  return () => clearInterval(intervalId);
}
