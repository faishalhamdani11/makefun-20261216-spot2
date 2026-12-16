// The hunt engine: scene state, clicking, scoring, streaks, timer, grades.
// Pure logic with no drawing, so the rules can be tested headlessly.

import { SCENES, differencesForScene } from './scenes-atlas.js';

export const HINT_COST = 30;
export const FLICKER_COST = 10;
export const WRONG_TIME_PENALTY = 5;
export const WRONG_COIN_PENALTY = 5;
export const SCENE_TIME = 150; // seconds per market, shrinking as the tour goes on

export function sceneTimeLimit(sceneIndex) {
  return Math.max(75, SCENE_TIME - sceneIndex * 6);
}

export function createTour() {
  return {
    sceneIndex: 0,
    coins: 120,
    score: 0,
    streak: 0,
    bestStreak: 0,
    stamps: SCENES.map(() => null), // grade letter per finished market
    unlocked: 1,
    totalFound: 0,
    totalWrong: 0,
  };
}

export function startScene(tour, sceneIndex) {
  return {
    sceneIndex,
    differences: differencesForScene(sceneIndex),
    foundCount: 0,
    wrongCount: 0,
    hintsUsed: 0,
    timeLeft: sceneTimeLimit(sceneIndex),
    startedAt: 0,
    finished: false,
    grade: null,
    coinsEarned: 0,
    hintTarget: null,
    hintUntil: 0,
    message: '',
    messageUntil: 0,
    lastMark: null, // {x, y, ok, at} for the satisfying ring animation
  };
}

export function remainingCount(hunt) {
  return hunt.differences.length - hunt.foundCount;
}

// A click in picture coordinates (either picture). Returns 'found',
// 'wrong', 'already' or 'done'.
export function clickPicture(tour, hunt, x, y, now) {
  if (hunt.finished) return 'done';
  let nearest = null, nearestDist = Infinity;
  for (const d of hunt.differences) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < nearestDist) { nearestDist = dist; nearest = d; }
  }
  if (nearest && nearestDist <= Math.max(nearest.r, 34)) {
    if (nearest.found) return 'already';
    nearest.found = true;
    hunt.foundCount++;
    tour.totalFound++;
    tour.streak++;
    tour.bestStreak = Math.max(tour.bestStreak, tour.streak);
    const multiplier = 1 + Math.min(4, Math.floor(tour.streak / 3));
    const points = 100 * multiplier;
    const coins = 12 + multiplier * 3;
    tour.score += points;
    tour.coins += coins;
    hunt.coinsEarned += coins;
    hunt.lastMark = { x: nearest.x, y: nearest.y, ok: true, at: now, points };
    hunt.message = `Found: ${nearest.label}! +${points}`;
    hunt.messageUntil = now + 1.6;
    if (hunt.hintTarget === nearest) hunt.hintTarget = null;
    if (hunt.foundCount === hunt.differences.length) finishScene(tour, hunt, now);
    return 'found';
  }
  // wrong click: costs time and coins, breaks the streak
  hunt.wrongCount++;
  tour.totalWrong++;
  tour.streak = 0;
  hunt.timeLeft = Math.max(0, hunt.timeLeft - WRONG_TIME_PENALTY);
  tour.coins = Math.max(0, tour.coins - WRONG_COIN_PENALTY);
  hunt.lastMark = { x, y, ok: false, at: now, points: 0 };
  hunt.message = `Not there! -${WRONG_TIME_PENALTY}s, -${WRONG_COIN_PENALTY} coins`;
  hunt.messageUntil = now + 1.6;
  return 'wrong';
}

// Spend coins on a hint ring around one unfound difference.
export function buyHint(tour, hunt, now) {
  if (hunt.finished) return false;
  const unfound = hunt.differences.filter(d => !d.found);
  if (!unfound.length || tour.coins < HINT_COST) {
    hunt.message = tour.coins < HINT_COST ? `Hint needs ${HINT_COST} coins` : '';
    hunt.messageUntil = now + 1.6;
    return false;
  }
  tour.coins -= HINT_COST;
  hunt.hintsUsed++;
  hunt.hintTarget = unfound[Math.floor(Math.random() * unfound.length)];
  hunt.hintUntil = now + 2.6;
  hunt.message = `Hint: look near ${hunt.hintTarget.label}`;
  hunt.messageUntil = now + 2.2;
  return true;
}

// Flicker-compare: blink the changed picture over the original. Each
// press costs coins so it stays a tool, not a solution.
export function buyFlicker(tour, hunt, now) {
  if (hunt.finished) return false;
  if (tour.coins < FLICKER_COST) {
    hunt.message = `Flicker needs ${FLICKER_COST} coins`;
    hunt.messageUntil = now + 1.6;
    return false;
  }
  tour.coins -= FLICKER_COST;
  return true;
}

export function gradeFor(hunt) {
  if (hunt.foundCount < hunt.differences.length) return hunt.foundCount >= 6 ? 'C' : '—';
  const timeBonus = hunt.timeLeft / sceneTimeLimit(hunt.sceneIndex);
  if (hunt.wrongCount === 0 && hunt.hintsUsed === 0 && timeBonus > 0.35) return 'S';
  if (hunt.wrongCount <= 2 && hunt.hintsUsed <= 1) return 'A';
  if (hunt.wrongCount <= 5) return 'B';
  return 'C';
}

export function finishScene(tour, hunt, now) {
  hunt.finished = true;
  hunt.grade = gradeFor(hunt);
  const timeCoins = Math.round(hunt.timeLeft / 3);
  const gradeCoins = { S: 80, A: 55, B: 35, C: 20, '—': 0 }[hunt.grade] || 0;
  tour.coins += timeCoins + gradeCoins;
  hunt.coinsEarned += timeCoins + gradeCoins;
  tour.score += timeCoins * 10;
  const prev = tour.stamps[hunt.sceneIndex];
  const rank = g => ({ S: 4, A: 3, B: 2, C: 1, '—': 0 }[g] || 0);
  if (!prev || rank(hunt.grade) > rank(prev)) tour.stamps[hunt.sceneIndex] = hunt.grade;
  tour.unlocked = Math.max(tour.unlocked, Math.min(SCENES.length, hunt.sceneIndex + 2));
  hunt.message = `Passport stamped: ${SCENES[hunt.sceneIndex].city} — Grade ${hunt.grade}!`;
  hunt.messageUntil = now + 4;
  return hunt.grade;
}

export function tickTimer(tour, hunt, dt, now) {
  if (hunt.finished) return;
  hunt.timeLeft -= dt;
  if (hunt.timeLeft <= 0) {
    hunt.timeLeft = 0;
    finishScene(tour, hunt, now);
    hunt.message = `Time up in ${SCENES[hunt.sceneIndex].city} — ${remainingCount(hunt)} still hiding`;
    hunt.messageUntil = now + 4;
  }
}
