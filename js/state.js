// Everything that changes while the game runs lives in S, so every file sees the same values.
import { axes } from './puzzles.js';

export const LAST = 5; // the newest chapter
export const LIMIT = 900; // seconds on the timer

export const S = {
  // The game being played
  G: null,
  R: Math.random,
  secret: null,
  shards: [],
  phase: 'menu',
  stage: 0,
  left: LIMIT,
  easy: true,
  ch: 1,
  lens: false,
  fuse: 0,
  near: 0,
  hold: 0,
  opened: 0,
  warned: false,
  stuck: 0,
  hintN: 0,
  last: performance.now(),
  seed: 0,

  // Where the player is looking
  mode: 'idle',
  az: -0.5,
  el: 0.25,
  pose: axes(-0.5, 0.25),
  raw: null,
  yaw0: null,
  cam: false,

  // Screen size
  W: null,
  H: null,
  F: null,
  dpr: null,
  cyOff: 0,

  // Panels and typing
  entry: null,
  typed: '',
  actL: '',
  actR: 'k',
  sayT: null,
  ptr: null,
  moved: 0,

  // Animations and sound
  struck: [0, 0, 0, 0],
  flyT: 0,
  peepNow: 0,
  popT: 0, // when the current object appeared
  confetti: [],
  nextNote: 0,
  noteAt: 3,
  quiet: false, // sound switched off
  ac: null,
  tuneT: [],

  // Saved games
  saves: {},
  done: {},
  resume: false,
  savedAt: 0,

  // Two players and connecting
  duo: false,
  alone: false,
  net: null,
  mate: null,
  goneT: 0,
  connecting: false,
  tries: 0,
};
