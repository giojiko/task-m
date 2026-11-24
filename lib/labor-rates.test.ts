import { describe, it, expect } from 'vitest';
import { splitAmount, calcLines, LABOR_RATES, RATE_BY_ID } from './labor-rates';

describe('splitAmount', () => {
  it('gives the employee exactly 60% after the 1% tax', () => {
    const s = splitAmount(100);
    expect(s.employeeNet).toBe(60);
    expect(s.employeeGross).toBe(60.61);
    expect(s.tax).toBe(0.61);
    expect(s.company).toBe(39.39);
    expect(s.employeeGross - s.tax).toBeCloseTo(60, 2);
  });
  it('handles zero and bad input', () => {
    expect(splitAmount(0).company).toBe(0);
    expect(splitAmount('abc').client).toBe(0);
  });
});

describe('calcLines', () => {
  it('multiplies price by quantity and sums lines', () => {
    const { rows, totals } = calcLines([{ id: 'el_point', qty: 10 }, { id: 'el_chase_soft', qty: 5 }]);
    expect(rows).toHaveLength(2);
    expect(totals.client).toBe(290);
    expect(totals.employeeNet).toBe(174);
  });
  it('uses the entered price for individually priced work and skips it when empty', () => {
    expect(calcLines([{ id: 'sm_knx_loxone', qty: 1 }]).rows).toHaveLength(0);
    expect(calcLines([{ id: 'sm_knx_loxone', qty: 1, price: 2000 }]).totals.employeeNet).toBe(1200);
  });
  it('ignores unknown ids and zero quantities', () => {
    expect(calcLines([{ id: 'nope', qty: 3 }, { id: 'el_point', qty: 0 }]).rows).toHaveLength(0);
  });
  it('has unique ids and the agreed prices', () => {
    const ids = LABOR_RATES.flatMap(g => g.items.map(i => i.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(RATE_BY_ID.el_callout.price).toBe(100);
    expect(RATE_BY_ID.el_chase_concrete.price).toBe(12);
    expect(RATE_BY_ID.net_patch_port.price).toBe(20);
    expect(RATE_BY_ID.fire_module.price).toBe(300);
    expect(RATE_BY_ID.ac_lock.price).toBe(250);
    expect(RATE_BY_ID.sm_panel.price).toBe(150);
  });
});
