import { describe, expect, it } from 'vitest';
import { G, aberrate, doppler, firstLight, gamma, magnitude, moment, shortfall, speed, trip, visible } from './relativity';

describe('the one-g rocket', () => {
  it('reaches Proxima in about 3.5 ship years and 5.9 Earth years', () => {
    const t = trip(4.246);
    expect(t.shipYears).toBeCloseTo(3.54, 1);
    expect(t.earthYears).toBeCloseTo(5.87, 1);
  });
  it('crosses to Andromeda within a working life', () => {
    const t = trip(2.5e6);
    expect(t.shipYears).toBeGreaterThan(27); expect(t.shipYears).toBeLessThan(30);
    expect(t.earthYears).toBeGreaterThan(2.5e6);
  });
  it('starts and stops at rest, at the right places', () => {
    const t = trip(498);
    expect(moment(t, 0)).toMatchObject({ x: 0, earth: 0, rapidity: 0 });
    const end = moment(t, t.shipYears);
    expect(end.x).toBeCloseTo(498, 9); expect(end.earth).toBeCloseTo(t.earthYears, 9); expect(end.rapidity).toBeCloseTo(0, 9);
    const mid = moment(t, t.shipYears / 2);
    expect(mid.x).toBeCloseTo(249, 6); expect(gamma(mid.rapidity)).toBeCloseTo(t.peakGamma, 6);
  });
  it('never outruns light', () => {
    const t = trip(1344);
    let last = moment(t, 0);
    for (let i = 1; i <= 500; i++) {
      const m = moment(t, t.shipYears * i / 500);
      expect(m.x - last.x).toBeLessThan(m.earth - last.earth);
      expect(m.x).toBeGreaterThan(last.x);
      last = m;
    }
  });
  it('agrees with a brute force integration of the equations of motion', () => {
    const t = trip(20), N = 200000, dt = t.shipYears / 2 / N;
    let x = 0, e = 0;
    for (let i = 0; i < N; i++) { const n = G * (i + 0.5) * dt; x += Math.sinh(n) * dt; e += Math.cosh(n) * dt; }
    expect(x).toBeCloseTo(10, 5); expect(e).toBeCloseTo(t.earthYears / 2, 5);
  });
});

describe('light on board', () => {
  it('matches the textbook aberration formula', () => {
    for (const n of [0.1, 1, 3]) for (const a of [0.2, 1.2, 2.5]) {
      const b = speed(n);
      expect(Math.cos(aberrate(a, n))).toBeCloseTo((Math.cos(a) + b) / (1 + b * Math.cos(a)), 10);
    }
  });
  it('matches the textbook Doppler formula', () => {
    for (const n of [0, 0.5, 2]) for (const a of [0, 1, 3]) expect(doppler(a, n)).toBeCloseTo(gamma(n) * (1 + speed(n) * Math.cos(a)), 9);
  });
  it('conserves photons: solid angle shrinks as one over D squared', () => {
    const n = 1.4, a = 0.8, h = 1e-5;
    const ratio = (Math.cos(aberrate(a, n)) - Math.cos(aberrate(a + h, n))) / (Math.cos(a) - Math.cos(a + h));
    expect(ratio).toBeCloseTo(doppler(a, n) ** -2, 3);
  });
  it('keeps the digits of 1 - v/c', () => {
    expect(shortfall(1)).toBeCloseTo(1 - Math.tanh(1), 12);
    expect(shortfall(20)).toBeGreaterThan(0);
  });
});

describe('brightness', () => {
  it('puts the Sun at 26.7 magnitudes below zero from Earth', () => expect(magnitude(4.83, 1 / 206265)).toBeCloseTo(-26.7, 1));
  it('is one for a star like the Sun and rises with temperature', () => {
    expect(visible(5772)).toBeCloseTo(1, 9); expect(visible(9000)).toBeGreaterThan(visible(4000));
  });
  it('keeps the first light invisible until the ship is very fast', () => {
    expect(firstLight(2).magnitude).toBeGreaterThan(30);
    expect(firstLight(trip(1344).peakRapidity).T).toBeGreaterThan(3000);
    expect(firstLight(trip(1344).peakRapidity).magnitude).toBeLessThan(-10);
  });
});
