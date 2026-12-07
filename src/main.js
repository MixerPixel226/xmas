import './styles/main.css';
import { mountGarland } from './components/Garland.js';
import { mountFloatingIcon } from './components/FloatingIcon.js';
import { mountCountdown } from './components/Countdown.js';
import { mountControls } from './components/Controls.js';
import { Snowfall } from './components/Snowfall.js';

function initApp() {
  const appRoot = document.getElementById('app');
  const snowCanvas = document.getElementById('snowCanvas');

  mountGarland(appRoot);

  const mainEl = document.createElement('main');
  mainEl.className = 'app-main';
  appRoot.appendChild(mainEl);

  mountFloatingIcon(mainEl);
  mountCountdown(mainEl);

  const snowfall = new Snowfall(snowCanvas);
  snowfall.start();

  mountControls(appRoot, snowfall);
}

initApp();
