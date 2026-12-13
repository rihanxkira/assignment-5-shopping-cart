export const COUPONS = {
  SAVE10: 10,
  GOOD15: 15,
  WELCOME20: 20,
};

export const GST_RATE = 0.18;

export const initialCartState = {
  items: [],
  coupon: null,
  couponError: '',
};

export function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const existing = state.items.find((item) => item.id === action.product.id);
      const items = existing
        ? state.items.map((item) =>
            item.id === action.product.id ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [...state.items, { ...action.product, quantity: 1 }];
      return { ...state, items, couponError: '' };
    }
    case 'remove': {
      const items = state.items.filter((item) => item.id !== action.id);
      return { ...state, items, coupon: items.length ? state.coupon : null, couponError: '' };
    }
    case 'set-quantity':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.id
            ? { ...item, quantity: Math.max(1, Math.floor(action.quantity)) }
            : item,
        ),
      };
    case 'apply-coupon': {
      const code = action.code.trim().toUpperCase();
      const discount = Object.prototype.hasOwnProperty.call(COUPONS, code) ? COUPONS[code] : null;
      return discount
        ? { ...state, coupon: { code, discount }, couponError: '' }
        : { ...state, couponError: 'That code didn’t work. Try one of the codes below.' };
    }
    case 'remove-coupon':
      return { ...state, coupon: null, couponError: '' };
    default:
      return state;
  }
}

export function calculateTotals(items, coupon) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = coupon ? (subtotal * coupon.discount) / 100 : 0;
  const taxableAmount = subtotal - discount;
  const gst = taxableAmount * GST_RATE;

  return {
    subtotal,
    discount,
    gst,
    total: taxableAmount + gst,
  };
}
