// main.js — wires the game to the page: keyboard, buttons, timer and
// the ?shot= start/play/end states the screenshots are taken from.
// Shot states are real states of the game itself: play shows round 3 in
// progress with one scored guess on the board, end shows a finished game.

import { newGame, typeLetter, eraseLetter, submitGuess, tick, feedbackFor, currentWord } from './game.js';
import { renderTitle, renderPlay, renderEnd } from './ui.js';

const BEST_KEY = 'vowel-heist-best';
let state = null;
let timer = null;

function bestScore() {
  return Number(window.localStorage.getItem(BEST_KEY) || 0);
}

function saveBest(score) {
  if (score > bestScore()) window.localStorage.setItem(BEST_KEY, String(score));
}

function startGame() {
  state = newGame();
  window.clearInterval(timer);
  timer = window.setInterval(() => {
    tick(state);
    if (state.over) {
      window.clearInterval(timer);
      saveBest(state.score);
      renderEnd(state);
    } else {
      renderPlay(state);
    }
  }, 1000);
  renderPlay(state);
}

function onKey(event) {
  if (!state || state.over) return;
  if (/^[a-zA-Z]$/.test(event.key)) {
    if (typeLetter(state, event.key.toUpperCase())) renderPlay(state);
  } else if (event.key === 'Backspace') {
    if (eraseLetter(state)) renderPlay(state);
  } else if (event.key === 'Enter') {
    const result = submitGuess(state);
    if (result) {
      if (state.over) {
        window.clearInterval(timer);
        saveBest(state.score);
        renderEnd(state);
      } else {
        renderPlay(state);
      }
    }
  }
}

// Fixed demo states, so the screenshots show the game as it is played.
function shotState(shot) {
  if (shot === 'play') {
    state = newGame();
    state.round = 2;
    state.score = 245;
    state.streak = 2;
    state.solved = 2;
    state.secondsLeft = 31;
    state.guesses = [{ guess: 'PRICE', feedback: feedbackFor('PRICE', currentWord(state)) }];
    state.input = 'GR';
    state.message = '2 guesses left';
    renderPlay(state);
    return;
  }
  if (shot === 'end') {
    state = newGame();
    state.round = 9;
    state.score = 1185;
    state.solved = 9;
    state.bestStreak = 4;
    state.lives = 1;
    state.over = true;
    state.won = true;
    renderEnd(state);
    return;
  }
  renderTitle(bestScore());
}

function boot() {
  document.getElementById('start-button').addEventListener('click', startGame);
  document.getElementById('again-button').addEventListener('click', startGame);
  document.getElementById('how-button').addEventListener('click', () => {
    const panel = document.getElementById('howto');
    const hidden = panel.classList.toggle('hidden');
    document.getElementById('how-button').textContent = hidden ? 'Show the rules' : 'Hide the rules';
  });
  document.addEventListener('keydown', onKey);
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'play' || shot === 'end') shotState(shot);
  else renderTitle(bestScore());
}

boot();
