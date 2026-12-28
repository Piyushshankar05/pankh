const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const CART_KEY = 'pankh_cart_v1';
const FREE_SHIP_THRESHOLD = 499;
const SHIPPING_FEE = 49;

const PRODUCTS = {
  everyday: {
    id: 'everyday',
    name: 'Everyday',
    desc: '10 pads, regular, 240 mm',
    price: 199,
    mrp: 249,
    img: 'images/everyday-pack.webp',
    alt: 'Pankh regular pads box'
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    desc: '10 pads, matte black edition, 240 mm',
    price: 279,
    mrp: 349,
    img: 'images/midnight-pack.png',
    alt: 'Pankh Midnight matte black organic pads box'
  },
  luxury: {
    id: 'luxury',
    name: 'Luxury',
    desc: '10 pads, regular flow',
    price: 349,
    mrp: 429,
    img: 'images/luxury-pack.webp',
    alt: 'Pankh luxury pads box'
  }
};

const COUPONS = {
  PANKH10: { label: 'PANKH10 (10% off)', min: 0, calc: sub => Math.round(sub * 0.1) },
  FIRST50: { label: 'FIRST50 (₹50 off)', min: 300, calc: () => 50 }
};

let activeCoupon = null;
let selectedPayment = 'upi';
let orderPlaced = false;

function formatINR(val) {
  return '₹' + Number(val || 0).toLocaleString('en-IN');
}

function readCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    if (!raw || typeof raw !== 'object') return {};
    const clean = {};
    for (const id of Object.keys(PRODUCTS)) {
      const q = Math.floor(Number(raw[id]) || 0);
      if (q > 0) clean[id] = Math.min(q, 20);
    }
    return clean;
  } catch {
    return {};
  }
}

function writeCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage errors
  }
}

function computeTotals(cart) {
  let qty = 0;
  let subtotal = 0;
  let mrpTotal = 0;
  for (const [id, q] of Object.entries(cart)) {
    const prod = PRODUCTS[id];
    if (!prod || q <= 0) continue;
    qty += q;
    subtotal += prod.price * q;
    mrpTotal += prod.mrp * q;
  }
  const mrpSavings = Math.max(0, mrpTotal - subtotal);

  let discount = 0;
  if (activeCoupon && COUPONS[activeCoupon]) {
    const c = COUPONS[activeCoupon];
    if (subtotal >= c.min) {
      discount = Math.min(subtotal, c.calc(subtotal));
    } else {
      activeCoupon = null;
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = subtotal === 0 || afterDiscount >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = afterDiscount + shipping;
  return { qty, subtotal, mrpSavings, discount, shipping, total };
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function makeMiniPack(prod) {
  const wrap = document.createElement('div');
  wrap.className = 'mini-pack';
  wrap.innerHTML = `
    <a href="product.html?id=${prod.id}" class="mini-pack-link" aria-label="View ${escapeHtml(prod.name)} details">
      <img src="${prod.img}" alt="${escapeHtml(prod.alt)}" decoding="async">
    </a>
    <div class="mini-pack-info">
      <a href="product.html?id=${prod.id}" class="prod-title-link"><strong>${escapeHtml(prod.name)}</strong></a>
      <span>${formatINR(prod.price)}</span>
    </div>
    <button type="button" class="mini-add" data-add="${prod.id}">+ Add</button>
  `;
  return wrap;
}

function renderCart() {
  if (orderPlaced) return;

  const cart = readCart();
  const totals = computeTotals(cart);
  $('#navCount').textContent = totals.qty;

  const emptyState = $('#emptyState');
  const checkoutWrap = $('#checkoutWrap');
  const confirmState = $('#confirmState');
  confirmState.hidden = true;

  if (totals.qty === 0) {
    emptyState.hidden = false;
    checkoutWrap.hidden = true;
    const quick = $('#emptyQuickAdd');
    quick.innerHTML = '';
    Object.values(PRODUCTS).forEach(prod => quick.appendChild(makeMiniPack(prod)));
    return;
  }

  emptyState.hidden = true;
  checkoutWrap.hidden = false;

  // Shipping progress bar
  const shipBar = $('#shippingBar');
  const afterDiscount = Math.max(0, totals.subtotal - totals.discount);
  if (afterDiscount >= FREE_SHIP_THRESHOLD) {
    shipBar.classList.add('unlocked');
    shipBar.textContent = 'Yay! You unlocked free discreet delivery.';
  } else {
    shipBar.classList.remove('unlocked');
    shipBar.textContent = `Add ${formatINR(FREE_SHIP_THRESHOLD - afterDiscount)} more for free delivery.`;
  }

  // Cart item list
  const list = $('#cartList');
  list.innerHTML = '';
  for (const [id, qty] of Object.entries(cart)) {
    const prod = PRODUCTS[id];
    const li = document.createElement('li');
    li.className = 'cart-item';
    li.innerHTML = `
      <a href="product.html?id=${id}" class="thumb" aria-label="View ${escapeHtml(prod.name)} details"><img src="${prod.img}" alt="${escapeHtml(prod.alt)}" decoding="async"></a>
      <div class="item-info">
        <h3><a href="product.html?id=${id}" class="prod-title-link">${escapeHtml(prod.name)}</a></h3>
        <p class="item-desc">${escapeHtml(prod.desc)}</p>
        <p class="item-price">
          <span class="now">${formatINR(prod.price)}</span>
          <span class="mrp">${formatINR(prod.mrp)}</span>
        </p>
      </div>
      <div class="item-controls">
        <span class="line-total">${formatINR(prod.price * qty)}</span>
        <div class="qty-stepper" role="group" aria-label="Quantity for ${escapeHtml(prod.name)}">
          <button type="button" data-act="dec" data-id="${id}" aria-label="Decrease quantity">&minus;</button>
          <span>${qty}</span>
          <button type="button" data-act="inc" data-id="${id}" aria-label="Increase quantity">+</button>
        </div>
        <button type="button" class="text-btn" data-act="rm" data-id="${id}">Remove</button>
      </div>
    `;
    list.appendChild(li);
  }

  // Upsell for missing packs
  const missing = Object.values(PRODUCTS).filter(p => !cart[p.id]);
  const upsellWrap = $('#upsellWrap');
  const upsellRow = $('#upsellRow');
  if (missing.length) {
    upsellWrap.hidden = false;
    upsellRow.innerHTML = '';
    missing.forEach(prod => upsellRow.appendChild(makeMiniPack(prod)));
  } else {
    upsellWrap.hidden = true;
  }

  // Totals
  $('#sumQty').textContent = totals.qty;
  $('#sumSub').textContent = formatINR(totals.subtotal);
  $('#mrpSaveRow').hidden = totals.mrpSavings <= 0;
  $('#sumSave').textContent = '-' + formatINR(totals.mrpSavings);

  if (activeCoupon && totals.discount > 0) {
    $('#couponRow').hidden = false;
    $('#couponTag').textContent = activeCoupon;
    $('#sumDiscount').textContent = '-' + formatINR(totals.discount);
  } else {
    $('#couponRow').hidden = true;
  }

  $('#sumShip').textContent = totals.shipping === 0 ? 'Free' : formatINR(totals.shipping);
  $('#sumTotal').textContent = formatINR(totals.total);
  $('#placeOrderBtn').textContent = `Place order · ${formatINR(totals.total)}`;
}

// Quantity & Quick-add event delegation
document.addEventListener('click', e => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    const id = addBtn.dataset.add;
    const cart = readCart();
    cart[id] = Math.min(20, (cart[id] || 0) + 1);
    writeCart(cart);
    renderCart();
    return;
  }

  const actBtn = e.target.closest('[data-act]');
  if (actBtn) {
    const { act, id } = actBtn.dataset;
    const cart = readCart();
    if (act === 'inc') cart[id] = Math.min(20, (cart[id] || 0) + 1);
    if (act === 'dec') {
      const next = (cart[id] || 0) - 1;
      if (next <= 0) delete cart[id];
      else cart[id] = next;
    }
    if (act === 'rm') delete cart[id];
    writeCart(cart);
    renderCart();
  }
});

$('#clearCartBtn').addEventListener('click', () => {
  activeCoupon = null;
  $('#couponMsg').textContent = '';
  writeCart({});
  renderCart();
});

// Promo codes
$('#applyCouponBtn').addEventListener('click', () => {
  const code = $('#couponInput').value.trim().toUpperCase();
  const msg = $('#couponMsg');
  const cart = readCart();
  const { subtotal } = computeTotals(cart);

  if (!code) {
    msg.className = 'coupon-msg bad';
    msg.textContent = 'Enter a promo code (e.g. PANKH10).';
    return;
  }
  const coupon = COUPONS[code];
  if (!coupon) {
    msg.className = 'coupon-msg bad';
    msg.textContent = 'Invalid code. Try PANKH10 or FIRST50.';
    return;
  }
  if (subtotal < coupon.min) {
    msg.className = 'coupon-msg bad';
    msg.textContent = `Add ${formatINR(coupon.min - subtotal)} more to use ${code}.`;
    return;
  }
  activeCoupon = code;
  msg.className = 'coupon-msg ok';
  msg.textContent = `${coupon.label} applied!`;
  renderCart();
});

$('#removeCouponBtn').addEventListener('click', () => {
  activeCoupon = null;
  $('#couponInput').value = '';
  $('#couponMsg').textContent = '';
  renderCart();
});

// Payment method switcher
function updatePaymentUI(method) {
  selectedPayment = method;
  $$('.pay-option').forEach(opt => {
    const isSel = opt.dataset.pay === method;
    opt.classList.toggle('selected', isSel);
    const radio = opt.querySelector('input[type="radio"]');
    if (radio) radio.checked = isSel;
  });
  $$('.pay-panel').forEach(panel => {
    panel.hidden = panel.dataset.panel !== method;
  });
  // Clear payment field errors when switching
  ['upiId', 'cardNum', 'cardName', 'cardExp', 'cardCvv', 'bankSelect'].forEach(clearErr);
}

$$('.pay-option').forEach(opt => {
  opt.addEventListener('click', () => updatePaymentUI(opt.dataset.pay));
});
$$('input[name="payment"]').forEach(r => {
  r.addEventListener('change', () => updatePaymentUI(r.value));
});

// UPI quick-app handle chips
$$('.upi-apps .chip').forEach(chip => {
  chip.addEventListener('click', () => {
    $$('.upi-apps .chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const input = $('#upiId');
    const handle = chip.dataset.upi;
    const base = (input.value.split('@')[0] || 'name').trim();
    input.value = `${base}@${handle}`;
    clearErr('upiId');
  });
});

// Input formatting
$('#phone').addEventListener('input', e => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
});
$('#pincode').addEventListener('input', e => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
});
$('#cardNum').addEventListener('input', e => {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
  e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
});
$('#cardExp').addEventListener('input', e => {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
  e.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
});
$('#cardCvv').addEventListener('input', e => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
});

function setErr(field, text) {
  const errEl = $(`[data-err="${field}"]`);
  const input = $(`#${field}`);
  if (errEl) errEl.textContent = text;
  if (input) input.classList.add('invalid');
}

function clearErr(field) {
  const errEl = $(`[data-err="${field}"]`);
  const input = $(`#${field}`);
  if (errEl) errEl.textContent = '';
  if (input) input.classList.remove('invalid');
}

$$('#checkoutForm input, #checkoutForm select').forEach(el => {
  el.addEventListener('input', () => {
    if (el.id) clearErr(el.id);
  });
});

function validateCheckout() {
  let firstBad = null;
  const fail = (id, msg) => {
    setErr(id, msg);
    if (!firstBad) firstBad = $(`#${id}`);
  };

  ['fullName', 'phone', 'email', 'address', 'city', 'state', 'pincode', 'upiId', 'cardNum', 'cardName', 'cardExp', 'cardCvv', 'bankSelect'].forEach(clearErr);

  const fullName = $('#fullName').value.trim();
  const phone = $('#phone').value.trim();
  const email = $('#email').value.trim();
  const address = $('#address').value.trim();
  const city = $('#city').value.trim();
  const state = $('#state').value.trim();
  const pincode = $('#pincode').value.trim();

  if (fullName.length < 2) fail('fullName', 'Please enter your full name.');
  if (!/^[6-9]\d{9}$/.test(phone)) fail('phone', 'Enter a valid 10-digit Indian mobile number.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('email', 'Enter a valid email address.');
  if (address.length < 8) fail('address', 'Enter your complete street address.');
  if (city.length < 2) fail('city', 'Enter your city.');
  if (state.length < 2) fail('state', 'Enter your state.');
  if (!/^\d{6}$/.test(pincode)) fail('pincode', 'Enter a valid 6-digit PIN code.');

  let paymentSummary = 'Cash on Delivery (COD)';
  if (selectedPayment === 'upi') {
    const upiId = $('#upiId').value.trim();
    if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upiId)) {
      fail('upiId', 'Enter a valid UPI ID (e.g. name@okaxis).');
    } else {
      paymentSummary = `UPI (${upiId})`;
    }
  } else if (selectedPayment === 'card') {
    const num = $('#cardNum').value.replace(/\s+/g, '');
    const cardName = $('#cardName').value.trim();
    const exp = $('#cardExp').value.trim();
    const cvv = $('#cardCvv').value.trim();

    if (!/^\d{13,19}$/.test(num)) fail('cardNum', 'Enter a valid card number.');
    if (cardName.length < 2) fail('cardName', 'Enter the name printed on the card.');
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) {
      fail('cardExp', 'Use MM/YY format.');
    } else {
      const [mm, yy] = exp.split('/').map(Number);
      const now = new Date();
      const curYY = now.getFullYear() % 100;
      const curMM = now.getMonth() + 1;
      if (yy < curYY || (yy === curYY && mm < curMM)) {
        fail('cardExp', 'Card appears expired.');
      }
    }
    if (!/^\d{3,4}$/.test(cvv)) fail('cardCvv', 'Enter 3 or 4 digit CVV.');
    paymentSummary = `Card ending •••• ${num.slice(-4)}`;
  } else if (selectedPayment === 'netbanking') {
    const bank = $('#bankSelect').value;
    if (!bank) fail('bankSelect', 'Please choose your bank.');
    else paymentSummary = `Net Banking (${bank})`;
  }

  if (firstBad) {
    firstBad.focus();
    return null;
  }

  return {
    fullName,
    phone,
    email,
    address: `${address}, ${city}, ${state} - ${pincode}`,
    paymentSummary
  };
}

function formatDeliveryDate() {
  const d = new Date();
  d.setDate(d.getDate() + 4);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

$('#checkoutForm').addEventListener('submit', e => {
  e.preventDefault();
  const cart = readCart();
  const totals = computeTotals(cart);
  if (totals.qty === 0) {
    renderCart();
    return;
  }

  const info = validateCheckout();
  if (!info) return;

  const btn = $('#placeOrderBtn');
  btn.disabled = true;
  btn.textContent = 'Processing order...';

  setTimeout(() => {
    const orderId = 'PKH-' + String(Math.floor(100000 + Math.random() * 900000));
    const itemsText = Object.entries(cart)
      .map(([id, q]) => `${PRODUCTS[id].name} × ${q}`)
      .join(', ');

    // Clear cart & never persist sensitive card/UPI details
    orderPlaced = true;
    writeCart({});
    $('#navCount').textContent = '0';
    $('#cardNum').value = '';
    $('#cardCvv').value = '';

    $('#checkoutWrap').hidden = true;
    $('#emptyState').hidden = true;
    $('#confirmState').hidden = false;

    $('#confirmDetails').innerHTML = `
      <div class="confirm-row"><span>Order ID</span><strong>${escapeHtml(orderId)}</strong></div>
      <div class="confirm-row"><span>Items</span><strong>${escapeHtml(itemsText)}</strong></div>
      <div class="confirm-row"><span>Deliver to</span><strong>${escapeHtml(info.fullName)}, ${escapeHtml(info.address)}</strong></div>
      <div class="confirm-row"><span>Payment</span><strong>${escapeHtml(info.paymentSummary)}</strong></div>
      <div class="confirm-row"><span>Estimated delivery</span><strong>By ${escapeHtml(formatDeliveryDate())}</strong></div>
      <div class="confirm-row"><span>Total paid (demo)</span><strong>${formatINR(totals.total)}</strong></div>
    `;

    btn.disabled = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 650);
});

addEventListener('storage', e => {
  if (e.key === CART_KEY) renderCart();
});

updatePaymentUI('upi');
renderCart();
