const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = v => Math.min(1, Math.max(0, v));

const CART_KEY = 'pankh_cart_v1';
const FREE_SHIP_THRESHOLD = 499;
const MAX_PER_ITEM = 20;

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
    desc: '10 pads, matte black, 240 mm',
    price: 279,
    mrp: 349,
    img: 'images/midnight-pack.png',
    alt: 'Pankh Midnight matte black organic pads box'
  },
  luxury: {
    id: 'luxury',
    name: 'Luxury',
    desc: '10 pads, organic bamboo cotton',
    price: 349,
    mrp: 429,
    img: 'images/luxury-pack.webp',
    alt: 'Pankh luxury pads box'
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

/* ---------- Preloader + Hero Ready Reveal ---------- */
const preloader = $('#preloader');
let revealedHero = false;
function finishPreloader() {
  if (revealedHero) return;
  revealedHero = true;
  document.body.classList.add('is-ready');
  if (preloader) preloader.classList.add('is-done');
}
setTimeout(finishPreloader, 720);
addEventListener('load', () => setTimeout(finishPreloader, 220));

/* ---------- Scroll Story, Progress Bar & Dynamic Nav ---------- */
const story = $('#story');
const hero = $('#hero');
const flower = $('#flower');
const title = $('h1');
const hint = $('#hint');
const night = $('#night');
const topNav = $('#topNav');
const scrollBar = $('#scrollBar');

let p = 0, tx = 0, ty = 0;
let storyMax = 1;
let docMax = 1;
let rafId = 0;
let heroVisible = true;
let nightVisible = false;
let dustPaused = false;
let navScrolled = false;

function measure() {
  storyMax = Math.max(1, story.offsetHeight - innerHeight);
  docMax = Math.max(1, document.documentElement.scrollHeight - innerHeight);
}

function draw() {
  rafId = 0;
  const z = clamp(p / .65);
  const t = clamp((p - .35) / .3);
  const showHero = t < 1;
  const showNight = t > 0;

  if (showHero !== heroVisible) {
    heroVisible = showHero;
    hero.style.visibility = showHero ? 'visible' : 'hidden';
  }
  const pauseDust = p >= 0.65;
  if (pauseDust !== dustPaused) {
    dustPaused = pauseDust;
    hero.classList.toggle('dust-paused', pauseDust);
  }
  if (showHero) {
    const tilt = 1 - z;
    const scale = 1 + z ** 3 * 18;
    const rot = z * 60;
    flower.style.transform = tilt > 0.001
      ? `perspective(900px) rotateY(${tx * tilt * 24}deg) rotateX(${-ty * tilt * 18}deg) scale(${scale}) rotate(${rot}deg)`
      : `scale(${scale}) rotate(${rot}deg)`;
    const op = clamp(1 - p * 5);
    title.style.opacity = op;
    hint.style.opacity = op;
  }

  if (showNight !== nightVisible) {
    nightVisible = showNight;
    night.style.visibility = showNight ? 'visible' : 'hidden';
    night.classList.toggle('is-shown', showNight);
  }
  if (showNight) {
    night.style.opacity = t;
    night.style.transform = `translate3d(0, 0, 0) scale(${1.35 - .35 * t})`;
  }

  if (scrollBar) {
    const progress = clamp(scrollY / docMax);
    scrollBar.style.transform = `scaleX(${progress})`;
  }

  const nextScrolled = scrollY > 60;
  if (topNav && nextScrolled !== navScrolled) {
    navScrolled = nextScrolled;
    topNav.classList.toggle('scrolled', nextScrolled);
  }
}

function scheduleDraw() {
  if (!rafId) rafId = requestAnimationFrame(draw);
}

addEventListener('scroll', () => {
  p = clamp(scrollY / storyMax);
  scheduleDraw();
}, { passive: true });

addEventListener('pointermove', e => {
  if (p >= .65) return;
  tx = e.clientX / innerWidth - .5;
  ty = e.clientY / innerHeight - .5;
  scheduleDraw();
}, { passive: true });

addEventListener('resize', () => {
  measure();
  p = clamp(scrollY / storyMax);
  scheduleDraw();
}, { passive: true });

/* ---------- 3D Product Tilt on Hover ---------- */
$$('.shot').forEach(s => {
  const img = s.firstElementChild;
  let rect = null;
  let tiltRaf = 0;
  let rx = 0;

  s.addEventListener('pointerenter', () => {
    rect = s.getBoundingClientRect();
  }, { passive: true });

  s.addEventListener('pointermove', e => {
    if (!rect) rect = s.getBoundingClientRect();
    rx = ((e.clientX - rect.x) / rect.width - .5) * 35;
    if (!tiltRaf) {
      tiltRaf = requestAnimationFrame(() => {
        tiltRaf = 0;
        img.style.transform = `rotateY(${rx}deg) scale(1.05)`;
      });
    }
  }, { passive: true });

  s.addEventListener('pointerleave', () => {
    rect = null;
    if (tiltRaf) {
      cancelAnimationFrame(tiltRaf);
      tiltRaf = 0;
    }
    img.style.transform = '';
  });
});

/* ---------- Cursor Spotlight Glow ---------- */
$$('.spotlight').forEach(card => {
  let rect = null;
  let sRaf = 0;
  let mx = 0;
  let my = 0;

  card.addEventListener('pointerenter', () => {
    rect = card.getBoundingClientRect();
  }, { passive: true });

  card.addEventListener('pointermove', e => {
    if (!rect) rect = card.getBoundingClientRect();
    mx = e.clientX - rect.left;
    my = e.clientY - rect.top;
    if (!sRaf) {
      sRaf = requestAnimationFrame(() => {
        sRaf = 0;
        card.style.setProperty('--mx', `${mx}px`);
        card.style.setProperty('--my', `${my}px`);
      });
    }
  }, { passive: true });

  card.addEventListener('pointerleave', () => {
    rect = null;
  }, { passive: true });
});

/* ---------- Scroll-Reveal Animations ---------- */
const revealEls = $$('.reveal');
if (typeof IntersectionObserver !== 'undefined') {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('is-in'));
}

/* ---------- Interactive 5-Layer Explorer ---------- */
const LAYERS = [
  {
    step: 'Layer 01 of 05',
    title: '100% Organic Cotton Top Sheet',
    desc: 'A feather-soft, rash-free surface that touches your skin gently with zero chlorine bleach, dyes, or harsh perfumes.',
    points: ['Gentle on sensitive skin', 'No synthetic plastic mesh feel']
  },
  {
    step: 'Layer 02 of 05',
    title: 'Ultra-Thin Absorbent Core',
    desc: 'Slim, high-comfort core crafted to feel light and barely-there while supporting regular flow protection.',
    points: ['Comfortable 240 mm everyday fit', 'No bulky feel under outfits']
  },
  {
    step: 'Layer 03 of 05',
    title: 'Breathable Air Layer',
    desc: 'Air-permeable design helps reduce trapped heat and moisture so you stay calm, dry, and fresh for longer.',
    points: ['Helps keep skin rash-free', 'Built for day and night wear']
  },
  {
    step: 'Layer 04 of 05',
    title: 'Winged Leak-Lock Base',
    desc: 'Flexible wings hold the pad securely in place as you walk, work, or sleep through the night.',
    points: ['Moves naturally with your body', 'Steady protection you can trust']
  },
  {
    step: 'Layer 05 of 05',
    title: 'Biodegradable Bio-Wrapper',
    desc: 'Each pad comes individually sealed inside a clean bio-wrapper so carrying and mindful disposal stay effortless.',
    points: ['Hygienic on-the-go pouch', 'Easy roll-and-dispose care']
  }
];

const layerStack = $('#layerStack');
const toggleLayersBtn = $('#toggleLayersBtn');
function selectLayer(index) {
  const item = LAYERS[index];
  if (!item) return;
  $('#layerStep').textContent = item.step;
  $('#layerTitle').textContent = item.title;
  $('#layerDesc').textContent = item.desc;
  $('#layerList').innerHTML = item.points.map(pt => `<li>${escapeHtml(pt)}</li>`).join('');
  $$('.pad-layer').forEach((btn, i) => {
    btn.classList.toggle('is-active', i === index);
    btn.setAttribute('aria-pressed', i === index ? 'true' : 'false');
  });
  $$('#layerPills button').forEach((btn, i) => {
    btn.classList.toggle('is-active', i === index);
  });
}

$$('.pad-layer').forEach(btn => {
  btn.addEventListener('click', () => selectLayer(Number(btn.dataset.layer)));
});
$$('#layerPills button').forEach(btn => {
  btn.addEventListener('click', () => selectLayer(Number(btn.dataset.pick)));
});
if (toggleLayersBtn && layerStack) {
  toggleLayersBtn.addEventListener('click', () => {
    const expanded = layerStack.classList.toggle('is-expanded');
    toggleLayersBtn.textContent = expanded ? 'Stack layers' : 'Expand layers';
  });
}

/* ---------- Quality Photo Hotspots ---------- */
const HOTSPOTS = {
  box: {
    tag: 'Packaging',
    title: 'Easy-Open Dispenser Box',
    desc: 'Clean flip-top dispenser holds 10 neatly stacked pads — calm, dignified design you can keep right on your shelf.'
  },
  wrap: {
    tag: 'Hygiene',
    title: 'Individual Bio-Wrapper',
    desc: 'Every pad is tucked into its own clean wrapper for private carrying in your bag and mindful bin disposal.'
  },
  pad: {
    tag: 'Design',
    title: 'Ultra-Thin Pad With Wings',
    desc: 'Slim, breathable pad with soft flexible wings built to move smoothly without chafing or bunching.'
  },
  cotton: {
    tag: 'Material',
    title: '100% Organic Cotton Feel',
    desc: 'Zero chlorine bleach, zero perfume, and zero harsh toxins — pure gentle comfort on sensitive skin.'
  }
};

$$('.hotspot').forEach(pin => {
  pin.addEventListener('click', () => {
    const data = HOTSPOTS[pin.dataset.spot];
    if (!data) return;
    $('#spotTag').textContent = data.tag;
    $('#spotTitle').textContent = data.title;
    $('#spotDesc').textContent = data.desc;
    $$('.hotspot').forEach(h => {
      const active = h === pin;
      h.classList.toggle('is-active', active);
      h.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  });
});

/* ---------- Interactive Find Your Pack Quiz ---------- */
const QUIZ_STEPS = [
  {
    q: 'What matters most to you?',
    opts: [
      { label: 'Everyday value', desc: 'Simple daily comfort at the best price', pick: 'everyday' },
      { label: 'Sleek matte aesthetic', desc: 'Bold black & rose-gold shelf presence', pick: 'midnight' },
      { label: 'Luxury keepsake feel', desc: 'Elevated calm unboxing experience', pick: 'luxury' }
    ]
  },
  {
    q: 'Pick your favorite box style',
    opts: [
      { label: 'Soft pink dispenser', desc: 'Light, minimal easy-open box', pick: 'everyday' },
      { label: 'Matte black dispenser', desc: 'Easy-access dark foil edition', pick: 'midnight' },
      { label: 'Hexagonal gift box', desc: 'Lotus-engraved keepsake box', pick: 'luxury' }
    ]
  },
  {
    q: 'Preferred cotton feel?',
    opts: [
      { label: '100% organic cotton', desc: 'Classic breathable everyday softness', pick: 'everyday' },
      { label: 'Ultra-thin organic', desc: 'Sleek regular flow (4/5 drops)', pick: 'midnight' },
      { label: 'Organic bamboo cotton', desc: 'Feather-soft eco-conscious luxury', pick: 'luxury' }
    ]
  }
];

const QUIZ_COPY = {
  everyday: 'Gentle, reliable, and budget-friendly — Everyday gives you 10 ultra-thin 240 mm organic cotton pads in a clean easy-open dispenser box.',
  midnight: 'Bold yet soothing — Midnight wraps 10 ultra-thin 240 mm organic cotton pads in our signature matte black & rose-gold dispenser.',
  luxury: 'Pure calm ritual — Luxury delivers 10 feather-soft organic bamboo cotton pads inside a lotus-engraved hexagonal keepsake box.'
};

let quizIdx = 0;
const quizPicks = [];
let quizMatchId = 'everyday';

function renderQuiz() {
  const body = $('#quizBody');
  const res = $('#quizResult');
  const fill = $('#quizProgressFill');
  if (!body || !res) return;

  if (quizIdx >= QUIZ_STEPS.length) {
    const score = { everyday: 0, midnight: 0, luxury: 0 };
    quizPicks.forEach(id => { score[id] = (score[id] || 0) + 1; });
    quizMatchId = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];
    const prod = PRODUCTS[quizMatchId];

    body.hidden = true;
    res.hidden = false;
    fill.style.width = '100%';
    $('#quizResImg').src = prod.img;
    $('#quizResImg').alt = prod.alt;
    $('#quizResName').textContent = prod.name;
    $('#quizResWhy').textContent = QUIZ_COPY[quizMatchId];
    $('#quizResPrice').textContent = `${formatINR(prod.price)} (MRP ${formatINR(prod.mrp)})`;
    $('#quizViewLink').href = `product.html?id=${prod.id}`;
    return;
  }

  const step = QUIZ_STEPS[quizIdx];
  body.hidden = false;
  res.hidden = true;
  fill.style.width = `${((quizIdx + 1) / QUIZ_STEPS.length) * 100}%`;
  $('#quizStep').textContent = `Question ${quizIdx + 1} of ${QUIZ_STEPS.length}`;
  $('#quizQuestion').textContent = step.q;
  $('#quizBack').hidden = quizIdx === 0;

  const optsWrap = $('#quizOptions');
  optsWrap.innerHTML = '';
  step.opts.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-opt';
    btn.innerHTML = `<strong>${escapeHtml(opt.label)}</strong><span>${escapeHtml(opt.desc)}</span>`;
    btn.addEventListener('click', () => {
      quizPicks[quizIdx] = opt.pick;
      quizIdx += 1;
      renderQuiz();
    });
    optsWrap.appendChild(btn);
  });
}

if ($('#quizBack')) {
  $('#quizBack').addEventListener('click', () => {
    if (quizIdx > 0) {
      quizIdx -= 1;
      renderQuiz();
    }
  });
}
if ($('#quizRestart')) {
  $('#quizRestart').addEventListener('click', () => {
    quizIdx = 0;
    quizPicks.length = 0;
    renderQuiz();
  });
}
if ($('#quizAddBtn')) {
  $('#quizAddBtn').addEventListener('click', () => addToCartAndOpen(quizMatchId));
}
renderQuiz();

/* ---------- Cart Storage + Slide-Over Drawer ---------- */
const cartCount = $('#n');
const drawer = $('#cartDrawer');
const backdrop = $('#cartBackdrop');
let lastFocused = null;
let drawerCloseTimer = 0;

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
    // Ignore storage quota errors
  }
}

function getCartStats(cart) {
  let qty = 0;
  let subtotal = 0;
  for (const [id, q] of Object.entries(cart)) {
    const prod = PRODUCTS[id];
    if (!prod || q <= 0) continue;
    qty += q;
    subtotal += prod.price * q;
  }
  return { qty, subtotal };
}

function syncCartBadge() {
  const { qty } = getCartStats(readCart());
  cartCount.textContent = qty;
  const dc = $('#drawerCount');
  if (dc) dc.textContent = qty;
}

function renderDrawer(addedMsg = '') {
  const cart = readCart();
  const { qty, subtotal } = getCartStats(cart);
  cartCount.textContent = qty;
  $('#drawerCount').textContent = qty;
  $('#drawerSubtotal').textContent = formatINR(subtotal);

  const shipBar = $('#drawerShipBar');
  if (subtotal >= FREE_SHIP_THRESHOLD) {
    shipBar.classList.add('unlocked');
    shipBar.textContent = 'Yay! Free discreet delivery unlocked.';
  } else {
    shipBar.classList.remove('unlocked');
    shipBar.textContent = qty === 0
      ? `Free discreet delivery on orders ${formatINR(FREE_SHIP_THRESHOLD)}+.`
      : `Add ${formatINR(FREE_SHIP_THRESHOLD - subtotal)} more for free delivery.`;
  }

  const addedEl = $('#drawerAdded');
  if (addedMsg) {
    addedEl.textContent = addedMsg;
    addedEl.hidden = false;
  } else {
    addedEl.hidden = true;
  }

  const list = $('#drawerList');
  const empty = $('#drawerEmpty');
  list.innerHTML = '';

  if (qty === 0) {
    empty.hidden = false;
  } else {
    empty.hidden = true;
    for (const [id, q] of Object.entries(cart)) {
      const prod = PRODUCTS[id];
      const li = document.createElement('li');
      li.className = 'drawer-item';
      li.innerHTML = `
        <a href="product.html?id=${id}" class="drawer-thumb"><img src="${prod.img}" alt="${escapeHtml(prod.alt)}" decoding="async"></a>
        <div class="drawer-meta">
          <strong>${escapeHtml(prod.name)}</strong>
          <span>${formatINR(prod.price * q)}</span>
          <div class="drawer-qty">
            <button type="button" data-dact="dec" data-id="${id}" aria-label="Decrease ${escapeHtml(prod.name)}">&minus;</button>
            <span>${q}</span>
            <button type="button" data-dact="inc" data-id="${id}" aria-label="Increase ${escapeHtml(prod.name)}">+</button>
          </div>
        </div>
        <button type="button" class="drawer-rm" data-dact="rm" data-id="${id}">Remove</button>
      `;
      list.appendChild(li);
    }
  }

  const missing = Object.values(PRODUCTS).filter(prod => !cart[prod.id]);
  const upsell = $('#drawerUpsell');
  const upsellRow = $('#drawerUpsellRow');
  if (missing.length) {
    upsell.hidden = false;
    upsellRow.innerHTML = '';
    missing.forEach(prod => {
      const row = document.createElement('div');
      row.className = 'd-upsell-card';
      row.innerHTML = `
        <img src="${prod.img}" alt="${escapeHtml(prod.alt)}" decoding="async">
        <div><strong>${escapeHtml(prod.name)}</strong><span>${formatINR(prod.price)}</span></div>
        <button type="button" data-dadd="${prod.id}">+ Add</button>
      `;
      upsellRow.appendChild(row);
    });
  } else {
    upsell.hidden = true;
  }
}

function openDrawer(addedMsg = '') {
  if (!drawer || !backdrop) return;
  if (drawerCloseTimer) {
    clearTimeout(drawerCloseTimer);
    drawerCloseTimer = 0;
  }
  lastFocused = document.activeElement;
  renderDrawer(addedMsg);
  backdrop.hidden = false;
  drawer.hidden = false;
  requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    drawer.classList.add('is-open');
  });
  const closeBtn = $('#closeDrawer');
  if (closeBtn) closeBtn.focus();
}

function closeDrawer() {
  if (!drawer || !backdrop || drawer.hidden) return;
  backdrop.classList.remove('is-open');
  drawer.classList.remove('is-open');
  drawerCloseTimer = setTimeout(() => {
    backdrop.hidden = true;
    drawer.hidden = true;
    drawerCloseTimer = 0;
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }, 280);
}

function addToCartAndOpen(id, triggerBtn = null) {
  const prod = PRODUCTS[id];
  if (!prod) return;
  const cart = readCart();
  const prev = cart[id] || 0;
  const next = Math.min(MAX_PER_ITEM, prev + 1);
  cart[id] = next;
  writeCart(cart);
  if (triggerBtn) triggerBtn.textContent = 'Added to cart';
  const msg = next > prev
    ? `${prod.name} pack added to your bag.`
    : `Maximum ${MAX_PER_ITEM} packs of ${prod.name} already in your bag.`;
  openDrawer(msg);
}

$$('#shop article button[data-id]').forEach(btn => {
  btn.addEventListener('click', () => addToCartAndOpen(btn.dataset.id, btn));
});

const openDrawerNav = $('#openDrawerNav');
if (openDrawerNav) {
  openDrawerNav.addEventListener('click', e => {
    e.preventDefault();
    openDrawer();
  });
}
if ($('#closeDrawer')) $('#closeDrawer').addEventListener('click', closeDrawer);
if ($('#drawerContinue')) $('#drawerContinue').addEventListener('click', closeDrawer);
if ($('#drawerBrowse')) $('#drawerBrowse').addEventListener('click', closeDrawer);
if (backdrop) backdrop.addEventListener('click', closeDrawer);

if ($('#drawerList')) {
  $('#drawerList').addEventListener('click', e => {
    const btn = e.target.closest('button[data-dact]');
    if (!btn) return;
    const { dact, id } = btn.dataset;
    const cart = readCart();
    if (dact === 'inc') cart[id] = Math.min(MAX_PER_ITEM, (cart[id] || 0) + 1);
    if (dact === 'dec') {
      const next = (cart[id] || 0) - 1;
      if (next <= 0) delete cart[id];
      else cart[id] = next;
    }
    if (dact === 'rm') delete cart[id];
    writeCart(cart);
    renderDrawer();
  });
}

if ($('#drawerUpsellRow')) {
  $('#drawerUpsellRow').addEventListener('click', e => {
    const btn = e.target.closest('button[data-dadd]');
    if (!btn) return;
    addToCartAndOpen(btn.dataset.dadd);
  });
}

addEventListener('keydown', e => {
  if (e.key === 'Escape' && drawer && !drawer.hidden) closeDrawer();
});

/* ---------- Private Cycle & Reorder Calculator ---------- */
const MS_PER_DAY = 86400000;
const dateFmtShort = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const dateFmtCompact = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

function toLocalDate(ymd) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd || '')) return null;
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

function toYmd(dt) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(dt, days) {
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + days);
}

function toIcsDate(dt) {
  return toYmd(dt).replace(/-/g, '');
}

const lastPeriodInput = $('#lastPeriodDate');
const cycleLenRange = $('#cycleLenRange');
let periodDays = 5;
let leadDays = 5;
let currentReorderDate = null;
let currentNextDate = null;

function todayLocal() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function resetCycleDefaults() {
  if (!lastPeriodInput || !cycleLenRange) return;
  lastPeriodInput.value = toYmd(addDays(todayLocal(), -14));
  cycleLenRange.value = '28';
  periodDays = 5;
  leadDays = 5;
  $$('#periodLenPills button').forEach(btn => {
    const active = Number(btn.dataset.days) === periodDays;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  $$('#leadDaysPills button').forEach(btn => {
    const active = Number(btn.dataset.lead) === leadDays;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  renderCycleCalc();
}

function renderCycleCalc() {
  if (!lastPeriodInput || !cycleLenRange) return;
  const cycleLen = Math.min(40, Math.max(21, Math.round(Number(cycleLenRange.value) || 28)));
  cycleLenRange.value = String(cycleLen);
  $('#cycleLenVal').textContent = `${cycleLen} days`;

  const notice = $('#cycleNotice');
  const start = toLocalDate(lastPeriodInput.value);
  if (!start) {
    notice.hidden = false;
    notice.textContent = 'Please select a valid start date for your last period.';
    $('#nextPeriodText').textContent = '—';
    $('#nextPeriodRange').textContent = '';
    $('#nextPeriodCountdown').textContent = '';
    $('#reorderDateText').textContent = '—';
    $('#reorderSub').textContent = '';
    $('#cycleTimeline').innerHTML = '';
    currentReorderDate = null;
    currentNextDate = null;
    return;
  }

  const today = todayLocal();
  const nextStart = addDays(start, cycleLen);
  const nextEnd = addDays(nextStart, periodDays - 1);
  const reorder = addDays(nextStart, -leadDays);
  const diffDays = Math.round((nextStart - today) / MS_PER_DAY);

  currentNextDate = nextStart;
  currentReorderDate = reorder;

  if (start > today) {
    notice.hidden = false;
    notice.textContent = 'That date is in the future — showing estimates forward from it.';
  } else if (diffDays < 0) {
    notice.hidden = false;
    notice.textContent = `That cycle estimate passed ${Math.abs(diffDays)} ${Math.abs(diffDays) === 1 ? 'day' : 'days'} ago — update the date for fresh reminders.`;
  } else {
    notice.hidden = true;
  }

  $('#nextPeriodText').textContent = dateFmtShort.format(nextStart);
  $('#nextPeriodRange').textContent = `${dateFmtCompact.format(nextStart)} – ${dateFmtCompact.format(nextEnd)} (${periodDays} days)`;

  if (diffDays > 0) {
    $('#nextPeriodCountdown').textContent = `In ${diffDays} ${diffDays === 1 ? 'day' : 'days'}`;
  } else if (diffDays === 0) {
    $('#nextPeriodCountdown').textContent = 'Expected today';
  } else {
    $('#nextPeriodCountdown').textContent = `${Math.abs(diffDays)}d ago`;
  }

  $('#reorderDateText').textContent = dateFmtShort.format(reorder);
  const reorderDiff = Math.round((reorder - today) / MS_PER_DAY);
  $('#reorderSub').textContent = reorderDiff <= 0
    ? 'Good time to restock now for calm, discreet delivery.'
    : `${leadDays} days before your next cycle (in ${reorderDiff} ${reorderDiff === 1 ? 'day' : 'days'}).`;

  const timeline = $('#cycleTimeline');
  timeline.innerHTML = '';
  for (let i = 1; i <= 3; i += 1) {
    const cs = addDays(start, cycleLen * i);
    const ce = addDays(cs, periodDays - 1);
    const ro = addDays(cs, -leadDays);
    const li = document.createElement('li');
    li.innerHTML = `
      <strong>${escapeHtml(dateFmtCompact.format(cs))} &ndash; ${escapeHtml(dateFmtShort.format(ce))}</strong>
      <span>Reorder by ${escapeHtml(dateFmtCompact.format(ro))}</span>
    `;
    timeline.appendChild(li);
  }
}

if (lastPeriodInput && cycleLenRange) {
  lastPeriodInput.addEventListener('change', renderCycleCalc);
  lastPeriodInput.addEventListener('input', renderCycleCalc);
  cycleLenRange.addEventListener('input', renderCycleCalc);
  if ($('#cycleLenDec')) {
    $('#cycleLenDec').addEventListener('click', () => {
      cycleLenRange.value = String(Math.max(21, Number(cycleLenRange.value) - 1));
      renderCycleCalc();
    });
  }
  if ($('#cycleLenInc')) {
    $('#cycleLenInc').addEventListener('click', () => {
      cycleLenRange.value = String(Math.min(40, Number(cycleLenRange.value) + 1));
      renderCycleCalc();
    });
  }
  $$('#periodLenPills button').forEach(btn => {
    btn.addEventListener('click', () => {
      periodDays = Number(btn.dataset.days) || 5;
      $$('#periodLenPills button').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderCycleCalc();
    });
  });
  $$('#leadDaysPills button').forEach(btn => {
    btn.addEventListener('click', () => {
      leadDays = Number(btn.dataset.lead) || 5;
      $$('#leadDaysPills button').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderCycleCalc();
    });
  });
  if ($('#cycleReset')) {
    $('#cycleReset').addEventListener('click', resetCycleDefaults);
  }
  if ($('#downloadIcsBtn')) {
    $('#downloadIcsBtn').addEventListener('click', () => {
      if (!currentReorderDate || !currentNextDate) return;
      const dtStart = toIcsDate(currentReorderDate);
      const dtEnd = toIcsDate(addDays(currentReorderDate, 1));
      const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//PANKH//Cycle Reorder Reminder//EN',
        'BEGIN:VEVENT',
        `UID:pankh-reorder-${dtStart}@local`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${dtStart}`,
        `DTEND;VALUE=DATE:${dtEnd}`,
        'SUMMARY:Pankh restock reminder',
        `DESCRIPTION:Estimated next cycle starts around ${dateFmtShort.format(currentNextDate)}. Order discreetly anytime at https://pankh-nine.vercel.app/`,
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pankh-reorder-${toYmd(currentReorderDate)}.ics`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
  resetCycleDefaults();
}

/* ---------- Newsletter Signup (Demo) ---------- */
const newsForm = $('#newsForm');
if (newsForm) {
  newsForm.addEventListener('submit', e => {
    e.preventDefault();
    const emailInput = $('#newsEmail');
    const msg = $('#newsMsg');
    const val = emailInput.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      msg.className = 'news-msg err';
      msg.textContent = 'Please enter a valid email address.';
      emailInput.focus();
      return;
    }
    msg.className = 'news-msg';
    msg.textContent = 'Welcome to Pankh care notes! (Demo signup)';
    emailInput.value = '';
  });
}

addEventListener('pageshow', () => {
  syncCartBadge();
  measure();
});
addEventListener('storage', e => {
  if (e.key === CART_KEY) {
    syncCartBadge();
    if (drawer && !drawer.hidden) renderDrawer();
  }
});

syncCartBadge();
measure();
p = clamp(scrollY / storyMax);
draw();
