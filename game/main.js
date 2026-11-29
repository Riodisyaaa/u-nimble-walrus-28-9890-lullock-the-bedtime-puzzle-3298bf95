// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The session moves through four screens: title, play,
// the breathing cue, and goodnight.
//
// ?seed=N fixes the starfield and the fireflies' starting angles.
// ?shot=start|dim|breathe (with &seed=N) stages that scene instead of running
// the loop, paints it twice and sets window.__shotReady for a screenshot.

import { STEP, WORLD_SEED } from './config.js';
import { createRandom } from './random.js';
import { createPuzzle, turnPuzzle, fadeSettleGlow, EVENT_ALL_SETTLED, EVENT_SETTLED } from './puzzle.js';
import { createAudio } from './audio.js';
import { createBreathing, startBreathing, stepBreathing, goodnightReady } from './breathing.js';
import { createInput, ACTION_BEGIN, ACTION_MUTE } from './input.js';
import { createRenderer, SCREEN_BREATHE, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : WORLD_SEED;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const state = {
  puzzle: createPuzzle(createRandom(seed)),
  breathing: createBreathing(),
};
const renderer = createRenderer(canvas, createRandom(seed));

function runShot(name) {
  const scene = stageShot(name, state, createRandom(seed));
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, 2.5);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let last = performance.now();
  let accumulator = 0;
  let time = 0;

  // Screen readers (and anyone watching the page's text) hear the screen changes and each settle.
  function announce(message) {
    status.textContent = message;
  }

  function beginSession() {
    audio.unlock();
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      announce('Playing. Turn the ring slowly to settle each firefly into its hollow.');
    } else if (screen === SCREEN_GOODNIGHT && goodnightReady(state.breathing)) {
      state.puzzle = createPuzzle(createRandom(seed));
      state.breathing = createBreathing();
      screen = SCREEN_PLAY;
      announce('A new night. Turn the ring slowly.');
    }
  }

  const input = createInput(canvas, (delta) => {
    if (screen !== SCREEN_PLAY) return;
    const events = turnPuzzle(state.puzzle, delta);
    if (events & EVENT_SETTLED) {
      audio.settle();
      audio.setDim(state.puzzle.settledCount);
      const left = state.puzzle.fireflies.length - state.puzzle.settledCount;
      announce(left === 0 ? 'The last firefly is home.' : `${left} fireflies still drifting.`);
    }
    if (events & EVENT_ALL_SETTLED) {
      startBreathing(state.breathing);
      screen = SCREEN_BREATHE;
      announce('All the fireflies are home. Breathe in… breathe out…');
    }
  });

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_BEGIN) beginSession();
    if (actions & ACTION_MUTE) {
      audio.setMuted(!audio.muted);
      announce(audio.muted ? 'Sound off.' : 'Sound on.');
    }
  }

  function step() {
    time += STEP;
    if (screen === SCREEN_PLAY) {
      const events = turnPuzzle(state.puzzle, input.keyTurn(STEP));
      if (events & EVENT_SETTLED) {
        audio.settle();
        audio.setDim(state.puzzle.settledCount);
      }
      if (events & EVENT_ALL_SETTLED) {
        startBreathing(state.breathing);
        screen = SCREEN_BREATHE;
        announce('All the fireflies are home. Breathe in… breathe out…');
      }
      fadeSettleGlow(state.puzzle, STEP);
    } else if (screen === SCREEN_BREATHE) {
      stepBreathing(state.breathing, STEP);
      if (state.breathing.goodnight) {
        screen = SCREEN_GOODNIGHT;
        announce('Goodnight. The fireflies are home.');
      }
    } else if (screen === SCREEN_GOODNIGHT) {
      stepBreathing(state.breathing, STEP);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw(state, screen, time);
  }

  // Leaving the tab rests the session rather than letting it run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  announce('Lullock. Click or press any key to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
