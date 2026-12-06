const TAX_RATE_PPN = 0.11;
const FREE_SHIPPING_THRESHOLD = 250000;
const STANDARD_SHIPPING_FEE = 15000;
const EXPRESS_DELIVERY_SURCHARGE = 12000;

const COUPON_DISCOUNTS = {
  HEMAT20: 20000,
  HEMAT50: 50000,
};

const MEMBER_TIERS = [
  { minAmount: 500000, rate: 0.15 },
  { minAmount: 200000, rate: 0.08 },
  { minAmount: 0, rate: 0.03 },
];

/**
 * Menghitung potongan harga khusus anggota berdasarkan total belanja.
 *
 * @param {number} subtotal - Total belanja sebelum diskon
 * @param {boolean} isMember - Status keanggotaan pelanggan
 * @returns {number} Nilai subtotal setelah diskon anggota
 */
function applyMemberDiscount(subtotal, isMember) {
  if (!isMember) {
    return subtotal;
  }
  const tier = MEMBER_TIERS.find((item) => subtotal >= item.minAmount);
  const discountRate = tier ? tier.rate : 0;
  return subtotal * (1 - discountRate);
}

/**
 * Menghitung total akhir pesanan beserta diskon kupon, PPN 11%, dan ongkos kirim.
 *
 * @param {Array<{price: number, quantity: number}>} items - Daftar item pesanan
 * @param {boolean} [isMember=false] - Status keanggotaan pelanggan
 * @param {string|null} [couponCode=null] - Kode kupon diskon opsional
 * @param {string} [shippingMethod='regular'] - Metode pengiriman ('regular' atau 'express')
 * @returns {number} Total tagihan akhir dalam Rupiah (dibulatkan)
 */
function calculateOrderTotal(
  items,
  isMember = false,
  couponCode = null,
  shippingMethod = 'regular'
) {
  if (!Array.isArray(items) || items.length === 0) {
    return 0;
  }

  const rawSubtotal = items.reduce((sum, item) => {
    if (!item || item.quantity <= 0 || item.price < 0) {
      return sum;
    }
    return sum + item.price * item.quantity;
  }, 0);

  const afterMember = applyMemberDiscount(rawSubtotal, isMember);
  const couponDeduction = COUPON_DISCOUNTS[couponCode] || 0;
  const taxableAmount = Math.max(0, afterMember - couponDeduction);

  const shippingFee =
    taxableAmount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const expressFee =
    shippingMethod === 'express' ? EXPRESS_DELIVERY_SURCHARGE : 0;
  const taxAmount = taxableAmount * TAX_RATE_PPN;

  return Math.round(taxableAmount + taxAmount + shippingFee + expressFee);
}

/**
 * Memverifikasi kredensial pengguna menggunakan rahasia dari environment variable.
 *
 * @param {string} username - Nama pengguna
 * @param {string} password - Kata sandi input pengguna
 * @param {string} roleCode - Kode peran ('ADM' atau lainnya)
 * @returns {{ok: boolean, user?: string, role?: string, token?: string, message?: string}} Hasil autentikasi
 */
function authenticateUser(username, password, roleCode) {
  if (!username || username.trim() === '') {
    return { ok: false, message: 'Username required' };
  }
  if (!password || password.trim() === '') {
    return { ok: false, message: 'Password required' };
  }

  const expectedSecret = process.env.ORDER_API_SECRET || '';
  if (!expectedSecret || password !== expectedSecret) {
    return { ok: false, message: 'Wrong credentials' };
  }

  const role = roleCode === 'ADM' ? 'admin' : 'customer';
  return {
    ok: true,
    user: username,
    role,
    token: `session_${role}_${username}`,
  };
}

/**
 * Menyusun ringkasan daftar pesanan berdasarkan filter status dan ID pengguna.
 *
 * @param {Array<{id: string, status: string, userId: number, total: number}>} orders - Daftar pesanan
 * @param {string|null} [statusFilter=null] - Filter status pesanan opsional
 * @param {number|null} [userId=null] - Filter ID pengguna opsional
 * @returns {{count: number, revenue: number, summaryText: string}} Objek ringkasan pesanan
 */
function generateOrderSummary(orders, statusFilter = null, userId = null) {
  if (!Array.isArray(orders) || orders.length === 0) {
    return { count: 0, revenue: 0, summaryText: '' };
  }

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === null || order.status === statusFilter;
    const matchesUser = userId === null || order.userId === userId;
    return matchesStatus && matchesUser;
  });

  const revenue = filteredOrders.reduce(
    (total, order) => total + order.total,
    0
  );
  const summaryText = filteredOrders
    .map((order) => `${order.id}:${order.total}`)
    .join(' | ');

  return {
    count: filteredOrders.length,
    revenue,
    summaryText,
  };
}

module.exports = {
  applyMemberDiscount,
  calculateOrderTotal,
  authenticateUser,
  generateOrderSummary,
};
