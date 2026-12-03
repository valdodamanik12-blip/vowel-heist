// ui.js — everything the player sees, built from the game state.
// Three screens: the title screen (rules, controls and the twist), the
// play screen (skeleton, typed guess, feedback rows, score, lives and
// timer) and the end screen (final score and the words solved).

import { currentSkeleton, currentWord, GUESSES_PER_WORD } from './game.js';

const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showScreen(name) {
  for (const screen of document.querySelectorAll('.screen')) {
    screen.classList.toggle('active', screen.id === `screen-${name}`);
  }
}

function tileRow(letters, classes) {
  const row = el('div', 'tiles');
  letters.forEach((ch, i) => {
    row.appendChild(el('div', `tile ${classes ? classes[i] : ''}`, ch === ' ' ? '' : ch));
  });
  return row;
}

export function renderTitle(bestScore) {
  showScreen('title');
  $('best-score').textContent = bestScore > 0 ? `Best score: ${bestScore}` : '';
}

export function renderPlay(state) {
  showScreen('play');
  const word = currentWord(state);
  $('round-label').textContent = `Word ${state.round + 1} of ${state.words.length}`;
  $('score-label').textContent = `Score ${state.score}`;
  $('streak-label').textContent = state.streak > 1 ? `Streak x${state.streak}` : '';
  $('lives-label').textContent = '♥'.repeat(state.lives) + '♡'.repeat(3 - state.lives);
  $('timer-bar').style.width = `${(state.secondsLeft / 45) * 100}%`;
  $('timer-label').textContent = `${state.secondsLeft}s`;

  const skeleton = $('skeleton');
  skeleton.replaceChildren();
  skeleton.appendChild(tileRow(currentSkeleton(state).split(''), currentSkeleton(state).split('').map((ch) => (ch === '_' ? 'blank' : 'clue'))));

  const input = $('input-row');
  input.replaceChildren();
  const letters = state.input.padEnd(word.length, ' ').split('');
  input.appendChild(tileRow(letters, letters.map((ch) => (ch === ' ' ? 'empty' : 'typed'))));

  const history = $('guess-history');
  history.replaceChildren();
  for (const { guess, feedback } of state.guesses) {
    history.appendChild(tileRow(guess.split(''), feedback));
  }
  for (let i = state.guesses.length; i < GUESSES_PER_WORD; i++) {
    history.appendChild(tileRow(Array(word.length).fill(' '), Array(word.length).fill('empty')));
  }

  $('message').textContent = state.message;
  $('hint').textContent = `Type the full word — ${word.length} letters, vowels included. Enter to steal it back.`;
}

export function renderEnd(state) {
  showScreen('end');
  $('end-title').textContent = state.won ? 'HEIST FOILED!' : 'THE CREW ESCAPED…';
  $('end-line').textContent = state.won
    ? 'Every vowel is back where it belongs. The words are safe.'
    : 'The vowels got away this time. Run it back and take them home.';
  $('final-score').textContent = `${state.score}`;
  $('final-words').textContent = `${state.solved} of ${state.words.length} words rebuilt`;
  $('final-streak').textContent = `Best streak: ${state.bestStreak}`;
}
