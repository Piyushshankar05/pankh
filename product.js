const $ = s => document.querySelector(s);

const CART_KEY = 'pankh_cart_v1';
const MAX_PER_ITEM = 20;

const PRODUCTS = {
  everyday: {
    id: 'everyday',
    name: 'Everyday',
    subtitle: 'Ultra-thin sanitary pads · With wings',
    price: 199,
    mrp: 249,
    badges: ['Regular Flow', '240 mm', '10 Pads'],
    desc: 'Your everyday essential made with a 100% organic cotton top sheet. Ultra-thin, breathable, and dermatologically tested for calm, rash-free comfort — packed in an easy-open dispenser box with individual biodegradable wrappers.',
    chips: [
      '100% Organic Cotton',
      'Rash-Free & Breathable',
      'Zero Toxins',
      'Dermatologically Tested',
      'Biodegradable Wrappers'
    ],
    highlights: [
      { label: 'Pack size', value: '10 ultra-thin pads' },
      { label: 'Length & flow', value: '240 mm · Regular flow' },
      { label: 'Top sheet', value: '100% organic cotton' },
      { label: 'Box style', value: 'Easy-open dispenser box' }
    ],
    specs: [
      ['Product', 'Pankh Everyday Sanitary Pads'],
      ['Quantity', '10 ultra-thin pads'],
      ['Pad length', '240 mm (Regular)'],
      ['Flow level', 'Regular flow (3 / 5)'],
      ['Wings', 'Yes, flexible secure wings'],
      ['Top layer', '100% organic cotton, rash-free & breathable'],
      ['Individual wrap', 'Biodegradable bio-wrappers'],
      ['Safety', 'Zero toxins · Dermatologically tested'],
      ['Packaging', 'Easy-open dispenser box (discreet outer box)']
    ],
    images: [
      {
        src: 'images/everyday-pack.webp',
        alt: 'Pankh Everyday pink dispenser box with 10 ultra-thin pads',
        caption: 'Everyday easy-open dispenser box — 10 ultra-thin pads (240 mm).',
        fit: 'contain'
      },
      {
        src: 'images/quality.webp',
        alt: 'Open Pankh box showing individually wrapped pads and an unwrapped pad with wings',
        caption: 'Inside the box: individually wrapped bio-wrapper pads & soft pad with wings.',
        fit: 'cover'
      },
      {
        src: 'images/night-city.webp',
        alt: 'Woman in a lotus embroidered jacket overlooking a city at night',
        caption: 'Made for calm, rash-free confidence from day to night.',
        fit: 'cover-top'
      }
    ],
    thumbImg: 'images/everyday-pack.webp',
    thumbAlt: 'Pankh Everyday pads box',
    shortDesc: '10 ultra-thin pads, regular, 240 mm'
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    subtitle: 'Premium organic sanitary pads · Matte black edition',
    price: 279,
    mrp: 349,
    badges: ['Premium Edition', '240 mm', '10 Pads'],
    desc: 'Our signature matte black and rose-gold edition. Ultra-thin, breathable 100% organic cotton pads with flexible wings and zero toxins — crafted inside an easy-access dispenser box that elevates everyday care.',
    chips: [
      '100% Organic Cotton',
      'Ultra-Thin & Breathable',
      'With Wings',
      'Rash-Free & Zero Toxins',
      'Individually Wrapped'
    ],
    highlights: [
      { label: 'Pack size', value: '10 ultra-thin pads' },
      { label: 'Length & flow', value: '240 mm · Regular flow (4 / 5)' },
      { label: 'Top layer', value: '100% organic cotton' },
      { label: 'Box style', value: 'Matte black easy-access dispenser' }
    ],
    specs: [
      ['Product', 'Pankh Midnight Premium Organic Pads'],
      ['Quantity', '10 ultra-thin pads'],
      ['Pad length', '240 mm (Regular)'],
      ['Flow rating', 'Regular flow (4 / 5 drops on box)'],
      ['Wings', 'Yes, flexible secure wings'],
      ['Top layer', '100% organic cotton, breathable & rash-free'],
      ['Individual wrap', 'Clean individual wrappers'],
      ['Safety', 'Zero toxins'],
      ['Packaging', 'Matte black & rose-gold easy-access dispenser']
    ],
    images: [
      {
        src: 'images/midnight-pack.png',
        alt: 'Pankh Midnight matte black and rose-gold sanitary pads box',
        caption: 'Midnight Edition — matte black easy-access dispenser box (10 pads, 240 mm).',
        fit: 'contain'
      },
      {
        src: 'images/quality.webp',
        alt: 'Open Pankh box showing individually wrapped pads and an unwrapped pad with wings',
        caption: 'Ultra-thin, individually wrapped cotton pads with soft wings.',
        fit: 'cover'
      },
      {
        src: 'images/night-city.webp',
        alt: 'Woman in a lotus embroidered jacket overlooking a city at night',
        caption: 'Calm, confident comfort from late nights to busy mornings.',
        fit: 'cover-top'
      }
    ],
    thumbImg: 'images/midnight-pack.png',
    thumbAlt: 'Pankh Midnight matte black pads box',
    shortDesc: '10 premium pads, matte black, 240 mm'
  },
  luxury: {
    id: 'luxury',
    name: 'Luxury',
    subtitle: 'The Luxury Care Experience · Organic bamboo cotton',
    price: 349,
    mrp: 429,
    badges: ['Luxury Edition', 'Regular Flow', '10 Pads'],
    desc: 'Designed for days when you want period care to feel calm and elevated. Crafted with breathable, feather-soft organic bamboo cotton inside a signature lotus-etched hexagonal box you will love keeping on your shelf.',
    chips: [
      'Organic Bamboo Cotton',
      'Feather-Soft',
      'Breathable Luxury',
      'Eco-Conscious',
      'Keepsake Hex Box'
    ],
    highlights: [
      { label: 'Pack size', value: '10 ultra-thin pads' },
      { label: 'Flow level', value: 'Regular flow' },
      { label: 'Material', value: 'Organic bamboo cotton' },
      { label: 'Box style', value: 'Signature hexagonal box' }
    ],
    specs: [
      ['Product', 'Pankh Luxury Care Experience'],
      ['Quantity', '10 premium ultra-thin pads'],
      ['Flow level', 'Regular flow'],
      ['Material', 'Organic bamboo cotton'],
      ['Feel', 'Breathable, feather-soft, eco-conscious'],
      ['Individual wrap', 'Clean individual wrappers'],
      ['Packaging', 'Signature lotus-embossed hexagonal box']
    ],
    images: [
      {
        src: 'images/luxury-pack.webp',
        alt: 'Pankh Luxury hexagonal mauve box with rose-gold lotus engraving',
        caption: 'Signature hexagonal keepsake box — 10 premium ultra-thin pads.',
        fit: 'contain'
      },
      {
        src: 'images/quality.webp',
        alt: 'Open Pankh box showing wrapped pads and an unwrapped feather-soft pad with wings',
        caption: 'Soft, breathable everyday comfort designed with gentle wings.',
        fit: 'cover'
      },
      {
        src: 'images/lotus.webp',
        alt: 'Pink blooming lotus inspired artwork',
        caption: 'Inspired by the calm grace of the lotus — dignity in every detail.',
        fit: 'contain'
      }
    ],
    thumbImg: 'images/luxury-pack.webp',
    thumbAlt: 'Pankh Luxury pads hexagonal box',
    shortDesc: '10 premium pads, organic bamboo cotton'
  }
};

function formatINR(val) {
  return '₹' + Number(val || 0).toLocaleString('en-IN');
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

function readCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    if (!raw || typeof raw !== 'object') return {};
    const clean = {};
    for (const id of Object.keys(PRODUCTS)) {
      const q = Math.floor(Number(raw[id]) || 0);
      if (q > 0) clean[id] = Math.min(q, MAX_PER_ITEM);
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

function syncCartBadge() {
  const cart = readCart();
  const total = Object.values(cart).reduce((sum, q) => sum + q, 0);
  $('#navCount').textContent = total;
}

const params = new URLSearchParams(location.search);
const requestedId = (params.get('id') || '').toLowerCase();
const product = PRODUCTS[requestedId] || PRODUCTS.everyday;
const relatedProducts = Object.values(PRODUCTS).filter(p => p.id !== product.id);

let activeImg = 0;
let qty = 1;

function applyFitClass(el, fit) {
  el.classList.remove('is-cover', 'is-cover-top');
  if (fit === 'cover') el.classList.add('is-cover');
  if (fit === 'cover-top') el.classList.add('is-cover-top');
}

function renderGallery(index) {
  const count = product.images.length;
  activeImg = (index + count) % count;
  const item = product.images[activeImg];

  const mainImg = $('#mainImg');
  mainImg.src = item.src;
  mainImg.alt = item.alt;
  applyFitClass($('#openLightbox'), item.fit);

  $('#imgCounter').textContent = `${activeImg + 1} / ${count}`;
  $('#imgCaption').textContent = item.caption;

  const lb = $('#lightbox');
  if (lb.open) {
    $('#lbImg').src = item.src;
    $('#lbImg').alt = item.alt;
    $('#lbCaption').textContent = item.caption;
  }

  document.querySelectorAll('.thumb-btn').forEach((btn, i) => {
    if (i === activeImg) {
      btn.setAttribute('aria-current', 'true');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}

function updateQtyUI() {
  $('#qtyVal').textContent = qty;
  $('#qtyTotal').textContent = formatINR(product.price * qty);
}

function renderProduct() {
  document.title = `${product.name} — Pankh sanitary pads`;
  $('#crumbName').textContent = product.name;
  $('#prodTitle').textContent = product.name;
  $('#prodSubtitle').textContent = product.subtitle;
  $('#prodPrice').textContent = formatINR(product.price);
  $('#prodMrp').textContent = formatINR(product.mrp);
  const offPct = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  $('#prodOff').textContent = `${offPct}% off`;
  $('#prodDesc').textContent = product.desc;

  $('#prodBadges').innerHTML = product.badges
    .map(b => `<span class="badge">${escapeHtml(b)}</span>`)
    .join('');

  $('#chipList').innerHTML = product.chips
    .map(c => `<li>${escapeHtml(c)}</li>`)
    .join('');

  $('#specCards').innerHTML = product.highlights
    .map(h => `<div class="spec-card"><span>${escapeHtml(h.label)}</span><strong>${escapeHtml(h.value)}</strong></div>`)
    .join('');

  $('#specTable').innerHTML = product.specs
    .map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`)
    .join('');

  const thumbRow = $('#thumbRow');
  thumbRow.innerHTML = '';
  product.images.forEach((img, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'thumb-btn';
    if (img.fit === 'cover') btn.classList.add('is-cover');
    if (img.fit === 'cover-top') btn.classList.add('is-cover-top');
    btn.setAttribute('aria-label', `Show photo ${idx + 1}: ${img.alt}`);
    btn.innerHTML = `<img src="${img.src}" alt="${escapeHtml(img.alt)}" decoding="async">`;
    btn.addEventListener('click', () => renderGallery(idx));
    thumbRow.appendChild(btn);
  });

  renderGallery(0);
  updateQtyUI();

  $('#relatedCard').innerHTML = relatedProducts
    .map(rp => `
      <a href="product.html?id=${rp.id}" class="related-card">
        <div class="related-thumb">
          <img src="${rp.thumbImg}" alt="${escapeHtml(rp.thumbAlt)}" decoding="async">
        </div>
        <div class="related-info">
          <h3>${escapeHtml(rp.name)}</h3>
          <p>${escapeHtml(rp.shortDesc)}</p>
          <p class="related-price">${formatINR(rp.price)}<span>${formatINR(rp.mrp)}</span></p>
        </div>
        <span class="btn-ghost">View details &rarr;</span>
      </a>
    `)
    .join('');
}

function addSelectedToCart() {
  const cart = readCart();
  const next = Math.min(MAX_PER_ITEM, (cart[product.id] || 0) + qty);
  cart[product.id] = next;
  writeCart(cart);
  syncCartBadge();
  return next;
}

$('#prevImg').addEventListener('click', () => renderGallery(activeImg - 1));
$('#nextImg').addEventListener('click', () => renderGallery(activeImg + 1));

$('#qtyDec').addEventListener('click', () => {
  if (qty > 1) {
    qty -= 1;
    updateQtyUI();
  }
});

$('#qtyInc').addEventListener('click', () => {
  if (qty < 10) {
    qty += 1;
    updateQtyUI();
  }
});

$('#addToCartBtn').addEventListener('click', () => {
  const prev = readCart()[product.id] || 0;
  const totalInCart = addSelectedToCart();
  const notice = $('#addedNotice');
  const addedCount = totalInCart - prev;
  $('#addedText').textContent = addedCount > 0
    ? `${product.name} (${addedCount} ${addedCount === 1 ? 'pack' : 'packs'}) added to your cart.`
    : `Maximum ${MAX_PER_ITEM} packs of ${product.name} already in your cart.`;
  notice.hidden = false;
  $('#addToCartBtn').textContent = 'Added to cart';
});

$('#buyNowBtn').addEventListener('click', () => {
  addSelectedToCart();
  location.href = 'cart.html';
});

// Lightbox
const lightbox = $('#lightbox');
$('#openLightbox').addEventListener('click', () => {
  const item = product.images[activeImg];
  $('#lbImg').src = item.src;
  $('#lbImg').alt = item.alt;
  $('#lbCaption').textContent = item.caption;
  lightbox.showModal();
});
$('#lbClose').addEventListener('click', () => lightbox.close());
$('#lbPrev').addEventListener('click', () => renderGallery(activeImg - 1));
$('#lbNext').addEventListener('click', () => renderGallery(activeImg + 1));
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) lightbox.close();
});

addEventListener('keydown', e => {
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.key === 'ArrowLeft') renderGallery(activeImg - 1);
  if (e.key === 'ArrowRight') renderGallery(activeImg + 1);
});

addEventListener('pageshow', syncCartBadge);
addEventListener('storage', e => {
  if (e.key === CART_KEY) syncCartBadge();
});

renderProduct();
syncCartBadge();
