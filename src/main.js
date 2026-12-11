import { mountGarland } from './components/Garland.js';
import { mountFloatingIcon } from './components/FloatingIcon.js';
import { mountCountdown } from './components/Countdown.js';
import { mountControls } from './components/Controls.js';
import { Snowfall } from './components/Snowfall.js';
import { initParallax } from './utils/parallax.js';

function initApp() {
  const appRoot = document.getElementById('app');
  const snowCanvas = document.getElementById('snowCanvas');

  initParallax(appRoot);
  mountGarland(appRoot);

  const mainEl = document.createElement('main');
  mainEl.className = 'app-main';
  appRoot.appendChild(mainEl);

  const MIN_SNOW_LEVEL = 0.42;
  let targetSnowLevel = 0.5;
  let currentSnowLevel = targetSnowLevel;
  let snowfall = null;
  let driftRafId = null;
  let lastFrameTime = performance.now();

  const icon = mountFloatingIcon(mainEl, {
    onShake: () => {
      if (snowfall) {
        const excess = Math.max(0.15, currentSnowLevel - MIN_SNOW_LEVEL);
        const burstCount = Math.round(14 + excess * 36);
        snowfall.burstFrom(icon.getLandingRect(), burstCount);
      }
      targetSnowLevel = MIN_SNOW_LEVEL;
      wakeDriftSync();
    },
  });

  icon.setSnowLevel(currentSnowLevel);

  function syncSnowDrift(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (snowfall.enabled && targetSnowLevel < 1) {
      targetSnowLevel = Math.min(1, targetSnowLevel + 0.014 * dt);
    }

    const diff = targetSnowLevel - currentSnowLevel;
    if (Math.abs(diff) > 0.0003) {
      const rate = diff < 0 ? 0.16 : 0.028;
      currentSnowLevel += diff * rate;
      icon.setSnowLevel(currentSnowLevel);
    }

    const needsMoreUpdates = Math.abs(targetSnowLevel - currentSnowLevel) > 0.0003 ||
      (snowfall.enabled && targetSnowLevel < 1);

    if (needsMoreUpdates) {
      driftRafId = requestAnimationFrame(syncSnowDrift);
    } else {
      driftRafId = null;
    }
  }

  function wakeDriftSync() {
    if (driftRafId === null) {
      lastFrameTime = performance.now();
      driftRafId = requestAnimationFrame(syncSnowDrift);
    }
  }

  snowfall = new Snowfall(snowCanvas, {
    getLandingRect: () => (targetSnowLevel < 1 ? icon.getLandingRect() : null),
    onFlakeLand: () => {
      targetSnowLevel = Math.min(1, targetSnowLevel + 0.028);
      wakeDriftSync();
    },
    onToggle: (enabled) => {
      if (enabled) {
        wakeDriftSync();
      }
    },
  });
  snowfall.start();
  wakeDriftSync();

  mountCountdown(mainEl, {
    onNewYear: () => {
      snowfall.launchConfetti();
    },
  });
  mountControls(appRoot, snowfall);

  document.getElementById('githubPromptClose').addEventListener('click', () => {
    document.getElementById('githubPrompt').classList.add('is-hidden');
  });
}

initApp();
