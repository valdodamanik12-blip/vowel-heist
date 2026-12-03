// game.js — the rules of Vowel Heist, no DOM in here.
// A game is ten rounds. Each round shows one word with its vowels stolen
// (its skeleton) and the player types the full word back. A guess earns
// per-letter feedback: green = right letter, right spot; amber = right
// letter, wrong spot; grey = letter not in the word. Three guesses per
// word; a word unsolved after three guesses costs one of three lives.
// Score: 100 per solved word, plus a time bonus for fast solves, plus a
// streak bonus that grows with every word solved in a row.

import { dealWords, skeletonOf } from './words.js';

export const WORDS_PER_GAME = 10;
export const GUESSES_PER_WORD = 3;
export const LIVES_PER_GAME = 3;
export const SECONDS_PER_WORD = 45;
export const BASE_POINTS = 100;
export const STREAK_STEP = 10;

export function newGame(seed) {
  const words = dealWords(seed);
  return {
    words,
    round: 0,
    score: 0,
    lives: LIVES_PER_GAME,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    guesses: [],
    input: '',
    secondsLeft: SECONDS_PER_WORD,
    over: false,
    won: false,
    message: '',
  };
}

export function currentWord(state) {
  return state.words[state.round];
}

export function currentSkeleton(state) {
  return skeletonOf(currentWord(state));
}

// Score one letter of a guess against the answer, Wordle-style, with
// duplicate letters handled so a repeated letter is never double-counted.
export function feedbackFor(guess, answer) {
  const result = Array(answer.length).fill('grey');
  const remaining = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) {
      result[i] = 'green';
    } else {
      remaining[answer[i]] = (remaining[answer[i]] || 0) + 1;
    }
  }
  for (let i = 0; i < answer.length; i++) {
    if (result[i] === 'green') continue;
    const ch = guess[i];
    if (remaining[ch] > 0) {
      result[i] = 'amber';
      remaining[ch] -= 1;
    }
  }
  return result;
}

// Type one letter into the current guess. Returns false when the guess
// is already as long as the word.
export function typeLetter(state, letter) {
  const word = currentWord(state);
  if (state.over || state.input.length >= word.length) return false;
  state.input += letter;
  return true;
}

export function eraseLetter(state) {
  if (state.over || state.input.length === 0) return false;
  state.input = state.input.slice(0, -1);
  return true;
}

// Submit the current guess. Returns 'solved', 'wrong', 'failed' or null
// (null when the guess is too short to submit).
export function submitGuess(state) {
  const word = currentWord(state);
  const guess = state.input.toUpperCase();
  if (state.over || guess.length !== word.length) return null;
  const feedback = feedbackFor(guess, word);
  state.guesses.push({ guess, feedback });
  state.input = '';
  if (guess === word) {
    const timeBonus = Math.round((state.secondsLeft / SECONDS_PER_WORD) * 50);
    const streakBonus = state.streak * STREAK_STEP;
    state.score += BASE_POINTS + timeBonus + streakBonus;
    state.solved += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.message = `Solved! +${BASE_POINTS + timeBonus + streakBonus} points`;
    advance(state);
    return 'solved';
  }
  if (state.guesses.length >= GUESSES_PER_WORD) {
    state.lives -= 1;
    state.streak = 0;
    state.message = `The word was ${word}. A life slips away.`;
    advance(state);
    return 'failed';
  }
  state.message = `${GUESSES_PER_WORD - state.guesses.length} ${state.guesses.length === GUESSES_PER_WORD - 1 ? 'guess' : 'guesses'} left`;
  return 'wrong';
}

function advance(state) {
  state.guesses = [];
  state.secondsLeft = SECONDS_PER_WORD;
  if (state.lives <= 0 || state.round + 1 >= WORDS_PER_GAME) {
    state.over = true;
    state.won = state.lives > 0;
    return;
  }
  state.round += 1;
}

// One second of the word timer ticks away. When it hits zero the word
// counts as failed, exactly like three wrong guesses.
export function tick(state) {
  if (state.over) return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    state.lives -= 1;
    state.streak = 0;
    state.message = `Out of time! The word was ${currentWord(state)}.`;
    advance(state);
  }
}
