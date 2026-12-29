// Special relativity for one ship on a straight line. Units: light years, years, c = 1.
// Everything is written in terms of rapidity (eta), because 1 - v/c runs out of digits long before the trip ends.

export const G = 1.03229;               // 9.80665 m/s² in ly/yr²
export const LY_PER_PC = 3.261564;

export interface Trip { distance: number; accel: number; shipYears: number; earthYears: number; peakRapidity: number; peakGamma: number }
export interface Moment { x: number; earth: number; rapidity: number; braking: boolean }

/** Speed up for half the way, turn round, slow down for the other half. */
export function trip(distance: number, accel = G): Trip {
  const half = distance / 2, peakGamma = 1 + accel * half, peakRapidity = Math.acosh(peakGamma);
  return { distance, accel, peakGamma, peakRapidity, shipYears: 2 * peakRapidity / accel, earthYears: 2 * Math.sqrt(half * half + 2 * half / accel) };
}

/** Where the ship is after `tau` years on its own clock. */
export function moment(t: Trip, tau: number): Moment {
  const k = Math.min(Math.max(tau, 0), t.shipYears), braking = k > t.shipYears / 2;
  const s = braking ? t.shipYears - k : k, rapidity = t.accel * s;
  // cosh(n) - 1 written so that small n keeps its digits
  const x = 2 * Math.sinh(rapidity / 2) ** 2 / t.accel, earth = Math.sinh(rapidity) / t.accel;
  return braking ? { x: t.distance - x, earth: t.earthYears - earth, rapidity, braking } : { x, earth, rapidity, braking };
}

export const speed = (rapidity: number) => Math.tanh(rapidity);
export const gamma = (rapidity: number) => Math.cosh(rapidity);
/** 1 - v/c, exact even when v/c rounds to one. */
export const shortfall = (rapidity: number) => 2 / (Math.exp(2 * rapidity) + 1);

/** Angle from the direction of travel: at rest -> as seen on board. */
export const aberrate = (theta: number, rapidity: number) => 2 * Math.atan(Math.exp(-rapidity) * Math.tan(theta / 2));
/** Frequency on board / frequency at rest, for light arriving from rest-frame angle theta. */
export const doppler = (theta: number, rapidity: number) =>
  Math.exp(rapidity) * Math.cos(theta / 2) ** 2 + Math.exp(-rapidity) * Math.sin(theta / 2) ** 2;

const HC_K = 14387.77;                  // µm·K
export const WAVES = [0.61, 0.55, 0.465] as const;
const planck = (um: number, T: number) => 1 / (um ** 5 * Math.expm1(Math.min(700, HC_K / (um * T))));
/** Visible brightness of a black body, relative to one at 5772 K. */
export function visible(T: number) {
  const y = (q: number) => 0.27 * planck(WAVES[0], q) + 0.66 * planck(WAVES[1], q) + 0.07 * planck(WAVES[2], q);
  return y(T) / y(5772);
}

export const CMB = 2.7255;
/**
 * The oldest light there is, piled up dead ahead. Its temperature at the centre, and how bright
 * the whole spot looks, as a magnitude (the Sun from Earth is -26.7).
 */
export function firstLight(rapidity: number) {
  const g = gamma(rapidity), T = CMB * Math.exp(rapidity);
  let sum = 0;
  const N = 60, out = 3;
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N * out, D = 2 * g / (1 + u * u);
    sum += visible(CMB * D) * 2 * Math.PI * u * (out / N);
  }
  const area = sum / (g * g);
  return { T, magnitude: area > 0 ? -26.74 - 2.5 * Math.log10(area / 6.794e-5) : 99 };
}
export const magnitude = (absolute: number, parsecs: number) => absolute + 5 * Math.log10(Math.max(parsecs, 1e-9) / 10);
