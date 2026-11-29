// Soft sound, generated, never a file: a low ambient hum that quiets as the
// night dims, and one gentle chime each time a firefly settles. WebAudio only
// starts after the player's first gesture, so the hum begins on first touch.

import { humLevel } from './dimmer.js';

/** The hum's base notes: two low sines a perfect fifth apart, barely there. */
const HUM_FREQUENCIES = [110, 164.81];
const HUM_GAIN = 0.045;
/** The settle chime walks up a soft pentatonic ladder, one note per firefly. */
const CHIME_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5];

/**
 * Build the sound board. Nothing sounds until `unlock()` runs from a user
 * gesture; `setMuted` silences it, and `settle` plays the next chime.
 */
export function createAudio() {
  let context = null;
  let humGain = null;
  let muted = false;
  let chimeIndex = 0;

  function unlock() {
    if (context !== null) {
      if (context.state === 'suspended') void context.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return;
      context = new AudioContext();
      humGain = context.createGain();
      humGain.gain.value = muted ? 0 : HUM_GAIN;
      humGain.connect(context.destination);
      for (const frequency of HUM_FREQUENCIES) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        voice.connect(humGain);
        voice.start();
      }
      // A slow swell, so the hum breathes rather than drones.
      const lfo = context.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.07;
      const lfoGain = context.createGain();
      lfoGain.gain.value = HUM_GAIN * 0.4;
      lfo.connect(lfoGain);
      lfoGain.connect(humGain.gain);
      lfo.start();
    } catch {
      context = null;
    }
  }

  /** Quieten the hum to match the night's dim level. */
  function setDim(settledCount) {
    if (context === null || humGain === null) return;
    const target = muted ? 0 : HUM_GAIN * humLevel(settledCount);
    humGain.gain.setTargetAtTime(target, context.currentTime, 1.2);
  }

  /** One soft chime, the next note up the ladder, fading over three seconds. */
  function settle() {
    if (context === null || muted) return;
    const frequency = CHIME_NOTES[chimeIndex % CHIME_NOTES.length];
    chimeIndex += 1;
    const now = context.currentTime;
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3);
    voice.connect(gain);
    gain.connect(context.destination);
    voice.start(now);
    voice.stop(now + 3.2);
    // A faint octave shimmer above the note.
    const shimmer = context.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.value = frequency * 2;
    const shimmerGain = context.createGain();
    shimmerGain.gain.setValueAtTime(0, now);
    shimmerGain.gain.linearRampToValueAtTime(0.025, now + 0.1);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 2);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(context.destination);
    shimmer.start(now);
    shimmer.stop(now + 2.2);
  }

  function setMuted(value) {
    muted = value;
    if (context !== null && humGain !== null) {
      humGain.gain.setTargetAtTime(muted ? 0 : HUM_GAIN, context.currentTime, 0.4);
    }
  }

  return { unlock, setDim, settle, setMuted, get muted() { return muted; } };
}
