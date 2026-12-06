const {
  calculateOrderTotal,
  authenticateUser,
  generateOrderSummary,
} = require('../src/orderService');

describe('orderService refactored', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, ORDER_API_SECRET: 'test-env-secret-999' };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  test('should calculate total with shipping and tax for non-member', () => {
    const total = calculateOrderTotal(
      [{ price: 100000, quantity: 1 }],
      false,
      null,
      'regular'
    );
    expect(total).toBe(126000);
  });

  test('should apply tiered member discount, coupon, and express surcharge', () => {
    const total = calculateOrderTotal(
      [{ price: 500000, quantity: 1 }],
      true,
      'HEMAT20',
      'express'
    );
    // 500000 * 0.85 = 425000 - 20000 = 405000; tax 44550; ship 0; express 12000 => 461550
    expect(total).toBe(461550);
  });

  test('should return 0 when order items array is empty', () => {
    expect(calculateOrderTotal([])).toBe(0);
  });

  test('should authenticate user when password matches environment secret', () => {
    const res = authenticateUser('gabriel', 'test-env-secret-999', 'ADM');
    expect(res.ok).toBe(true);
    expect(res.role).toBe('admin');
  });

  test('should reject authentication when password is missing or invalid', () => {
    expect(authenticateUser('', 'x', 'ADM').ok).toBe(false);
    expect(authenticateUser('gabriel', 'wrong', 'USR').ok).toBe(false);
  });

  test('should summarize matching orders by status and userId', () => {
    const list = [
      { id: 'O1', status: 'PAID', userId: 1, total: 100000 },
      { id: 'O2', status: 'CANCEL', userId: 2, total: 50000 },
      { id: 'O3', status: 'PAID', userId: 1, total: 75000 },
    ];
    const summary = generateOrderSummary(list, 'PAID', 1);
    expect(summary).toEqual({
      count: 2,
      revenue: 175000,
      summaryText: 'O1:100000 | O3:75000',
    });
  });
});
