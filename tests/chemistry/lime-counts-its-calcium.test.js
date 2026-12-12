// Pickling lime adds calcium as well as alkalinity, and calcium lowers residual
// alkalinity (Kolbach, RA = Alk − Ca/1.4 − Mg/1.7, ra.js). The lime is sized so
// the predicted RA reaches the style's target with its own calcium counted;
// calcium may finish above its target. Same case and hand working as Brew
// Design's engine (docs/items/lime-counts-its-calcium.md there, 2026-12-12).
import { describe, it, expect } from 'vitest';
import { solveAdditions, predictFinalProfile } from '../../src/chemistry/solver.js';

// RO water to the stout target, 5 gal, lime.
const source = { Ca: 1, Mg: 1, Na: 1, SO4: 0, Cl: 1, Alkalinity: 5, pH: 6.5 };
const target = { Ca: 100, Mg: 20, Na: 50, SO4: 75, Cl: 100, Alk: 173, RA: 90 };
const ra = (w) => w.Alk - w.Ca / 1.4 - w.Mg / 1.7;

describe('lime counts its own calcium', () => {
  it('brings the residual alkalinity to the target (stout, RO water, 5 gal)', () => {
    // By hand. Lime per g/gal: Ca 142.9, alkalinity 357.5 (salts.js).
    //   Net RA per g/gal = 357.5 − 142.9/1.4 = 255.4286.
    // Water before the lime (CaCl2 and Epsom as the solver adds them): Ca 56.9498,
    //   Mg 20, alkalinity 5. RA = 5 − 56.9498/1.4 − 20/1.7 = −47.4431.
    //   Shortfall 90 − (−47.4431) = 137.4431.
    // Lime 137.4431 / 255.4286 = 0.538088 g/gal × 5 gal = 2.69044 g.
    // After: Ca 56.9498 + 142.9 × 0.538088 = 133.8426;
    //   alkalinity 5 + 357.5 × 0.538088 = 197.3665; RA 90.
    const r = solveAdditions({ source, target, volumeGallons: 5, raiseAlkSource: 'pickling_lime' });
    const lime = r.additions.find((a) => a.salt === 'pickling_lime');
    expect(lime.grams).toBeCloseTo(2.69044, 4);
    expect(r.finalIons.Ca).toBeCloseTo(133.8426, 3);
    expect(r.finalIons.Alk).toBeCloseTo(197.3665, 3);
    expect(ra(r.finalIons)).toBeCloseTo(90, 3);
  });

  it('predicts the same profile as working it out again from the additions', () => {
    const r = solveAdditions({ source, target, volumeGallons: 5, raiseAlkSource: 'pickling_lime' });
    const grams = {};
    for (const a of r.additions) grams[a.salt] = (grams[a.salt] || 0) + a.grams;
    const again = predictFinalProfile({ source, additions: grams, acids: r.acids, volumeGallons: 5 });
    for (const ion of ['Ca', 'Mg', 'Na', 'SO4', 'Cl', 'Alk']) expect(again[ion]).toBeCloseTo(r.finalIons[ion], 6);
  });

  it('leaves baking soda as it was', () => {
    // Recorded from the unchanged solver: 4.3716 g baking soda, RA 90.
    const r = solveAdditions({ source, target, volumeGallons: 5, raiseAlkSource: 'baking_soda' });
    expect(r.additions.find((a) => a.salt === 'baking_soda').grams).toBeCloseTo(4.3716, 3);
    expect(ra(r.finalIons)).toBeCloseTo(90, 3);
  });
});
