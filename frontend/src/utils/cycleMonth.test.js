import { describe, expect, it } from 'vitest';
import {
  getCycleMonths,
  getCurrentCycleMonth,
  getCycleYear,
} from './cycleMonth';

describe('cycle de cotisation', () => {
  it('utilise uniquement juin à novembre pendant la phase pilote 2026', () => {
    expect(getCycleMonths(2026)).toEqual([
      'JUIN', 'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE',
    ]);
  });

  it('passe automatiquement à janvier à novembre pour les années suivantes', () => {
    expect(getCycleMonths(2027)).toEqual([
      'JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN',
      'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE',
    ]);
  });

  it('calcule le mois courant et l’année sans modification du code', () => {
    expect(getCycleYear(new Date('2027-03-15T12:00:00'))).toBe(2027);
    expect(getCurrentCycleMonth(new Date('2027-03-15T12:00:00'))).toBe('MARS');
  });
});
