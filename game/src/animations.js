// animations.js — timing for card slides, flips and combat flourishes.
// The motion itself is CSS keyframes in styles.css (deal-in, card-snap,
// fx-rise, intent-pulse, panel-in, table-shake); this module keeps the
// durations the logic must agree with in one place.

export const FX_LIFETIME_MS = 1650; // floating damage text, start to fade
export const DEAL_STAGGER_MS = 60; // delay between dealt cards landing
export const CARD_SNAP_MS = 300; // played card snapping to the middle
export const PANEL_IN_MS = 350; // title / victory / defeat panel arrival

export function dealDelayMs(handIndex) {
  return handIndex * DEAL_STAGGER_MS;
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
