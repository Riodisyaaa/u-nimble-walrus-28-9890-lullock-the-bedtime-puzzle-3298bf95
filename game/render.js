// The painter: everything Lullock shows is drawn here on one canvas — the
// starfield, the moon, the ring with its hollows and fireflies, and the words
// that guide the player. The night dims with the dim level, and the palette
// never drops below a floor, so the scene stays readable even at its darkest.

import { PALETTE, RING_RADIUS_FRACTION } from './config.js';
import { dimColourCss, dimLevel } from './dimmer.js';
import { breathPhase, breathProgress, breathRadius, BREATH_PHASE_IN } from './breathing.js';
import { fireflyWorldAngle } from './puzzle.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';
export const SCREEN_GOODNIGHT = 'goodnight';

/** Soft radial glow: a circle that fades from a colour to nothing. */
function glow(ctx, x, y, radius, colour) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** Build the renderer for a canvas: the starfield is laid out once, seeded. */
export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');
  const stars = [];
  for (let index = 0; index < 130; index += 1) {
    stars.push({
      x: random(),
      y: random() * 0.85,
      radius: 0.5 + random() * 1.3,
      twinkle: random() * Math.PI * 2,
      speed: 0.2 + random() * 0.5,
    });
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function drawSky(width, height, level, time) {
    const top = dimColourCss(PALETTE.skyTop, level, 0.35);
    const bottom = dimColourCss(PALETTE.skyBottom, level, 0.35);
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    const starAlpha = 0.9 - level * 0.55;
    for (const star of stars) {
      const twinkle = 0.7 + 0.3 * Math.sin(time * star.speed + star.twinkle);
      ctx.globalAlpha = starAlpha * twinkle;
      ctx.fillStyle = '#e9e6f5';
      ctx.beginPath();
      ctx.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMoon(width, height, level) {
    const x = width * 0.87;
    const y = height * 0.12;
    const radius = Math.min(width, height) * 0.05;
    ctx.globalAlpha = 1 - level * 0.45;
    glow(ctx, x, y, radius * 4, PALETTE.moonGlow);
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    // Two quiet craters, drawn in the sky's shadow tone.
    ctx.fillStyle = 'rgba(120, 118, 150, 0.5)';
    ctx.beginPath();
    ctx.arc(x - radius * 0.3, y - radius * 0.15, radius * 0.18, 0, Math.PI * 2);
    ctx.arc(x + radius * 0.25, y + radius * 0.3, radius * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawRing(cx, cy, radius, puzzle, level, time) {
    // The ring itself, a soft band rather than a hard line.
    ctx.strokeStyle = PALETTE.ringSoft;
    ctx.lineWidth = Math.max(3, radius * 0.045);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ring;
    ctx.globalAlpha = 0.55 - level * 0.2;
    ctx.lineWidth = Math.max(1.5, radius * 0.012);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // The hollows: open crescents waiting on the ring.
    for (const hollow of puzzle.hollows) {
      const x = cx + Math.cos(hollow.angle) * radius;
      const y = cy + Math.sin(hollow.angle) * radius;
      const size = radius * 0.085;
      if (!hollow.filled) {
        glow(ctx, x, y, size * 2.2, PALETTE.hollowGlow);
        ctx.strokeStyle = PALETTE.hollow;
        ctx.lineWidth = Math.max(2, radius * 0.012);
        ctx.beginPath();
        ctx.arc(x, y, size, hollow.angle + 0.6, hollow.angle + Math.PI * 2 - 0.6);
        ctx.stroke();
      }
    }

    // The fireflies: a warm glow, a bright core, and a slow drift of light.
    for (let index = 0; index < puzzle.fireflies.length; index += 1) {
      const firefly = puzzle.fireflies[index];
      const angle = fireflyWorldAngle(puzzle, index);
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      const pulse = 0.85 + 0.15 * Math.sin(time * 1.4 + index * 1.7);
      const core = radius * (firefly.settled ? 0.052 : 0.062) * pulse;
      const glowColour = firefly.settled ? PALETTE.settledGlow : PALETTE.fireflyGlow;
      glow(ctx, x, y, core * 5, glowColour);
      ctx.fillStyle = firefly.settled ? PALETTE.settledCore : PALETTE.fireflyCore;
      ctx.beginPath();
      ctx.arc(x, y, core, 0, Math.PI * 2);
      ctx.fill();
      // Two tiny wings, so the light reads as a firefly, not a bulb.
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      ctx.ellipse(x - core * 1.1, y - core * 0.4, core * 0.7, core * 0.35, -0.6, 0, Math.PI * 2);
      ctx.ellipse(x + core * 1.1, y - core * 0.4, core * 0.7, core * 0.35, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawWords(width, height, lines) {
    const cx = width / 2;
    let y = height * 0.075;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const line of lines) {
      ctx.font = `${line.weight} ${line.size}px Georgia, 'Times New Roman', serif`;
      ctx.fillStyle = line.colour;
      ctx.fillText(line.text, cx, y);
      y += line.size * 1.7;
    }
  }

  /** Paint one frame of the session. `screen` is one of the SCREEN_* names. */
  function draw(state, screen, time) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * (window.devicePixelRatio || 1))) resize();
    const level = screen === SCREEN_BREATHE || screen === SCREEN_GOODNIGHT
      ? 1
      : dimLevel(state.puzzle.settledCount);
    drawSky(width, height, level, time);
    drawMoon(width, height, level);

    const cx = width / 2;
    const cy = height * 0.58;
    const radius = Math.min(width, height) * RING_RADIUS_FRACTION;

    if (screen === SCREEN_TITLE) {
      drawRing(cx, cy, radius, state.puzzle, level, time);
      drawWords(width, height, [
        { text: 'Lullock', size: Math.round(height * 0.055), weight: '600', colour: PALETTE.text },
        { text: 'a bedtime puzzle that dims you to sleep', size: Math.round(height * 0.024), weight: '400', colour: PALETTE.textSoft },
        { text: 'drag the ring, or use the arrow keys', size: Math.round(height * 0.021), weight: '400', colour: PALETTE.textFaint },
        { text: 'settle each firefly into its hollow — click or press any key to begin', size: Math.round(height * 0.021), weight: '400', colour: PALETTE.textSoft },
      ]);
      return;
    }

    if (screen === SCREEN_PLAY) {
      drawRing(cx, cy, radius, state.puzzle, level, time);
      const settled = state.puzzle.settledCount;
      const total = state.puzzle.fireflies.length;
      const hint = settled === 0
        ? 'turn the ring slowly — each firefly finds its hollow'
        : settled === total - 1
          ? 'one more firefly, drifting home'
          : 'the night grows darker and quieter with each one';
      drawWords(width, height, [
        { text: 'Lullock', size: Math.round(height * 0.032), weight: '600', colour: PALETTE.textSoft },
        { text: hint, size: Math.round(height * 0.021), weight: '400', colour: PALETTE.textFaint },
      ]);
      // A row of small lights at the foot, one per settled firefly.
      const dotY = height * 0.94;
      const spacing = Math.min(34, width * 0.035);
      const startX = cx - ((total - 1) * spacing) / 2;
      for (let index = 0; index < total; index += 1) {
        ctx.fillStyle = index < settled ? PALETTE.settledCore : 'rgba(232, 228, 242, 0.25)';
        ctx.beginPath();
        ctx.arc(startX + index * spacing, dotY, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (screen === SCREEN_BREATHE) {
      const progress = breathProgress(state.breathing);
      const phase = breathPhase(state.breathing);
      const radiusNow = breathRadius(state.breathing) * Math.min(width, height) * 0.2;
      glow(ctx, cx, cy, radiusNow * 1.6, PALETTE.breathFill);
      ctx.strokeStyle = PALETTE.breathRing;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radiusNow, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      drawWords(width, height, [
        { text: phase === BREATH_PHASE_IN ? 'breathe in…' : 'breathe out…', size: Math.round(height * 0.04), weight: '400', colour: PALETTE.text },
        { text: `breath ${progress.breath} of ${3}`, size: Math.round(height * 0.02), weight: '400', colour: PALETTE.textSoft },
      ]);
      return;
    }

    // SCREEN_GOODNIGHT
    drawMoon(width, height, 1);
    drawWords(width, height, [
      { text: 'goodnight', size: Math.round(height * 0.055), weight: '600', colour: PALETTE.text },
      { text: 'the fireflies are home — sleep well', size: Math.round(height * 0.022), weight: '400', colour: PALETTE.textSoft },
      { text: 'click or press any key for another slow night', size: Math.round(height * 0.02), weight: '400', colour: PALETTE.textFaint },
    ]);
  }

  resize();
  return { draw, resize };
}
