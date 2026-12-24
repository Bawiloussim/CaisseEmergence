export class ContributionModel {
  constructor(data) {
    this.id = data.id || Date.now();
    this.memberId = data.memberId;
    this.month = data.month;
    this.year = Number(data.year) || new Date().getFullYear();
    this.amount = Number(data.amount) || 2000;
    this.fees = Number(data.fees) || 300;
    this.status = data.status || 'pending';
    this.paymentDate = data.paymentDate || new Date().toISOString().split('T')[0];
    this.paymentMethod = data.paymentMethod || 'Mobile Money';
    this.reference = data.reference || '';
    this.proofImage = data.proofImage || '';
  }

  validate() {
    const errors = [];
    if (!this.memberId) errors.push('Membre requis');
    if (!this.month) errors.push('Mois requis');
    if (!this.amount || this.amount <= 0) errors.push('Le montant doit être supérieur à 0');
    return errors;
  }
}

export { CYCLE_MONTHS as MONTHS, CYCLE_MONTHS_FULL as MONTHS_FULL } from '../utils/cycleMonth';
