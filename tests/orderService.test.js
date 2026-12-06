const { calcOrder, authUser, genSummary } = require('../src/orderService');

describe('orderService baseline', () => {
  test('calculates order for non-member', () => {
    expect(calcOrder([{ p: 100000, q: 1 }], false, null, 'regular')).toBe(126000);
  });

  test('returns 0 on empty list', () => {
    expect(calcOrder([], false, null, 'regular')).toBe(0);
  });

  test('authenticates valid credential', () => {
    const res = authUser('gabriel', 'admin12345', 'ADM');
    expect(res.ok).toBe(true);
  });

  test('generates summary by status', () => {
    const list = [
      { id: 'O1', status: 'PAID', userId: 1, total: 100000 },
      { id: 'O2', status: 'CANCEL', userId: 2, total: 50000 },
    ];
    expect(genSummary(list, 'PAID', null).count).toBe(1);
  });
});
