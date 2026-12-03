// words.js — the word vault for Vowel Heist.
// Sixty common English words, grouped by length. The game steals the vowels
// out of one word per round and the player rebuilds it. Words are picked
// deterministically (seeded shuffle) so every playthrough deals the same
// ten words in the same order: two 4-letter, three 5-letter, three 6-letter,
// one 7-letter and one 8-letter word, easiest first.

export const WORDS_BY_LENGTH = {
  4: [
    'LION', 'BEAR', 'FROG', 'WOLF', 'STAR', 'MOON',
    'FIRE', 'WIND', 'RAIN', 'BOOK', 'FISH', 'CAKE',
  ],
  5: [
    'APPLE', 'BREAD', 'CLOUD', 'DANCE', 'EAGLE', 'FLUTE',
    'GRAPE', 'HEART', 'LIGHT', 'MAGIC', 'MUSIC', 'NIGHT',
    'OCEAN', 'PIANO', 'RIVER', 'TIGER',
  ],
  6: [
    'BANANA', 'CASTLE', 'DRAGON', 'FOREST', 'GUITAR', 'HARBOR',
    'ISLAND', 'JUNGLE', 'LETTER', 'MARKET', 'NATURE', 'ORANGE',
    'PLANET', 'ROCKET', 'SILVER', 'WINTER',
  ],
  7: [
    'BALLOON', 'CAPTAIN', 'DIAMOND', 'FREEDOM',
    'HOLIDAY', 'JOURNEY', 'LANTERN', 'MYSTERY',
  ],
  8: [
    'ELEPHANT', 'HOSPITAL', 'KEYBOARD', 'MOUNTAIN',
    'SANDWICH', 'SUNSHINE', 'FOOTBALL', 'BACKPACK',
  ],
};

// How many words of each length a game deals, in play order.
export const ROUND_PLAN = [4, 4, 5, 5, 5, 6, 6, 6, 7, 8];

// Small deterministic PRNG (mulberry32) so the deal never changes.
export function seededShuffle(list, seed) {
  const out = list.slice();
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Deal the ten words of one game, easiest first.
export function dealWords(seed = 20261203) {
  const dealt = [];
  const pools = {};
  for (const length of [4, 5, 6, 7, 8]) {
    pools[length] = seededShuffle(WORDS_BY_LENGTH[length], seed + length);
  }
  const taken = { 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 };
  for (const length of ROUND_PLAN) {
    dealt.push(pools[length][taken[length]]);
    taken[length] += 1;
  }
  return dealt;
}

export const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

// The skeleton the player sees: consonants stay, vowels become blanks.
export function skeletonOf(word) {
  return word.split('').map((ch) => (VOWELS.has(ch) ? '_' : ch)).join('');
}
