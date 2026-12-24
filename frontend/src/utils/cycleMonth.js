export const PILOT_YEAR = 2026;

export const ALL_MONTHS = [
  'JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN',
  'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE',
];

export const PILOT_MONTHS = ['JUIN', 'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE'];

export const CYCLE_MONTHS_FULL = {
  JANVIER: 'Janvier',
  FÉVRIER: 'Février',
  MARS: 'Mars',
  AVRIL: 'Avril',
  MAI: 'Mai',
  JUIN: 'Juin',
  JUILLET: 'Juillet',
  AOÛT: 'Août',
  SEPTEMBRE: 'Septembre',
  OCTOBRE: 'Octobre',
  NOVEMBRE: 'Novembre',
  DÉCEMBRE: 'Décembre',
};

export function getCycleMonths(year = getCycleYear(new Date())) {
  return year === PILOT_YEAR ? [...PILOT_MONTHS] : [...ALL_MONTHS];
}

export function getCycleYear(date = new Date()) {
  return date.getFullYear();
}

export function getCurrentCycleMonth(date = new Date()) {
  const year = getCycleYear(date);
  const monthIndex = date.getMonth();
  const month = ALL_MONTHS[monthIndex];
  return getCycleMonths(year).includes(month) ? month : null;
}

export function getRecordYear(record, fallbackYear = PILOT_YEAR) {
  if (Number.isInteger(record?.year)) return record.year;
  return fallbackYear;
}

export function getCurrentCycle() {
  const now = new Date();
  const year = getCycleYear(now);
  return { year, months: getCycleMonths(year), isPilot: year === PILOT_YEAR };
}

export const CYCLE_MONTHS = getCycleMonths();
