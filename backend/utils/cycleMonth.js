const PILOT_YEAR = 2026;
const PILOT_MONTHS = ['JUIN', 'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE'];
const ALL_MONTHS = [
  'JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN',
  'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE',
];

const MONTHS_FULL = {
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

function getCycleYear(date = new Date()) {
  return date.getFullYear();
}

function getCycleMonths(year = getCycleYear()) {
  return year === PILOT_YEAR ? [...PILOT_MONTHS] : [...ALL_MONTHS];
}

function getCurrentCycleMonth(date = new Date()) {
  const month = ALL_MONTHS[date.getMonth()];
  return getCycleMonths(getCycleYear(date)).includes(month) ? month : null;
}

const MONTHS = getCycleMonths();

module.exports = {
  PILOT_YEAR,
  PILOT_MONTHS,
  ALL_MONTHS,
  MONTHS,
  MONTHS_FULL,
  getCycleYear,
  getCycleMonths,
  getCurrentCycleMonth,
};
