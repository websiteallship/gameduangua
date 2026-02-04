/**
 * Horse Race Lucky Draw - Main Entry
 * Canvas 2D Game với State Machine pattern
 */

import './styles/main.css';
import { Game } from './core/Game';

// Initialize game when DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.init();
});
