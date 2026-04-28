/* ═══════════════════════════════════════════
   SWEETBOX — SCRIPT.JS
   SPA navigation, cart, products, interactions
═══════════════════════════════════════════ */

'use strict';

/* ─── DATA ─── */
const PRODUCTS = [
  {
    id: 'choco-premium',
    name: 'Premium Chocolate Box',
    category: 'chocolates',
    price: 34.99,
    rating: 4.9,
    reviews: 248,
    emoji: '🍫',
    desc: 'Indulge in our signature Belgian chocolate collection. Each box contains 24 hand-selected pralines, truffles, and ganaches crafted by our master chocolatier.',
    color: '#2a0a1e',
    svgId: 'svg-choco'
  },
  {
    id: 'strawberry-cake',
    name: 'Strawberry Dream Cake',
    category: 'cakes',
    price: 42.00,
    rating: 4.8,
    reviews: 194,
    emoji: '🎂',
    desc: 'Three layers of moist vanilla sponge filled with fresh strawberry compote and silky Swiss meringue buttercream. Finished with hand-piped rosettes.',
    color: '#2a0a14',
    svgId: 'svg-cake'
  },
  {
    id: 'donut-box',
    name: 'Glazed Donut Dozen',
    category: 'donuts',
    price: 22.50,
    rating: 4.7,
    reviews: 312,
    emoji: '🍩',
    desc: 'A classic dozen of hand-rolled donuts with your choice of glazes: original, strawberry, matcha, and chocolate. Made fresh every morning.',
    color: '#1e0a2a',
    svgId: 'svg-donut'
  },
  {
    id: 'cupcake-set',
    name: 'Unicorn Cupcake Set',
    category: 'cupcakes',
    price: 28.00,
    rating: 4.9,
    reviews: 175,
    emoji: '🧁',
    desc: 'Six whimsical cupcakes with cloud-soft vanilla buttercream swirls, rainbow sprinkles, and edible unicorn toppers. A magical treat for all ages.',
    color: '#1e1a2a',
    svgId: 'svg-cupcake'
  },
  {
    id: 'macaron-box',
    name: 'French Macaron Collection',
    category: 'macarons',
    price: 38.00,
    rating: 4.8,
    reviews: 143,
    emoji: '🍬',
    desc: '18 delicate French macarons in 6 seasonal flavors. Each shell is aged for 24 hours for the perfect chewy-crisp texture and ganache filling.',
    color: '#1a1a2e',
    svgId: 'svg-macaron'
  },
  {
    id: 'truffle-box',
    name: 'Dark Truffle Collection',
    category: 'chocolates',
    price: 29.99,
    rating: 4.6,
    reviews: 89,
    emoji: '🍫',
    desc: '16 hand-rolled dark chocolate truffles dusted with premium cocoa powder, gold leaf, and crushed pistachios.',
    color: '#0a0a1e',
    svgId: 'svg-truffle'
  }
];

const CATEGORIES = [
  { id: 'cakes',      name: 'Cakes',      emoji: '🎂', desc: 'Celebration & custom cakes',   count: 24 },
  { id: 'donuts',     name: 'Donuts',     emoji: '🍩', desc: 'Fresh-glazed daily selections', count: 18 },
  { id: 'chocolates', name: 'Chocolates', emoji: '🍫', desc: 'Belgian & dark chocolate boxes', count: 32 },
  { id: 'cupcakes',   name: 'Cupcakes',   emoji: '🧁', desc: 'Themed & classic cupcake sets', count: 16 },
  { id: 'macarons',   name: 'Macarons',   emoji: '🍬', desc: 'Authentic French macarons',     count: 12 },
  { id: 'truffles',   name: 'Truffles',   emoji: '✨', desc: 'Handmade truffle collections',  count: 9  }
];

/* ─── STATE ─── */
let currentPage   = 'splash';
let onboardSlide  = 0;
let cart          = loadCart();
let favorites     = loadFavorites();
let currentProduct= null;
let productQty    = 1;
let promoApplied  = false;
let darkMode      = true;

/* ─── UTILS ─── */
function $(id) { return document.getElementById(id); }
function loadCart()      { try { return JSON.parse(localStorage.getItem('sb_cart') || '[]'); } catch { return []; } }
function loadFavorites() { try { return JSON.parse(localStorage.getItem('sb_favs') || '[]'); } catch { return []; } }
function saveCart()      { localStorage.setItem('sb_cart', JSON.stringify(cart)); }
function saveFavorites() { localStorage.setItem('sb_favs', JSON.stringify(favorites)); }

function formatPrice(n) { return '$' + parseFloat(n).toFixed(2); }

function showToast(msg, duration = 2200) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

function rippleEffect(el, e) {
  const rect = el.getBoundingClientRect();
  const x = (e ? e.clientX : rect.left + rect.width / 2) - rect.left;
  const y = (e ? e.clientY : rect.top + rect.height / 2) - rect.top;
  const w = Math.max(rect.width, rect.height) * 2;
  const ripple = document.createElement('span');
  ripple.className = 'ripple-wave';
  ripple.style.cssText = `width:${w}px;height:${w}px;left:${x - w/2}px;top:${y - w/2}px`;
  el.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
}

/* ─── NAVIGATION ─── */
function navigate(to, from) {
  const fromPage = from || currentPage;
  if (to === fromPage) return;

  const fromEl = $(`page-${fromPage}`);
  const toEl   = $(`page-${to}`);
  if (!toEl) return;

  // Exit current
  if (fromEl) {
    fromEl.classList.add('exit');
    fromEl.classList.remove('active');
    setTimeout(() => {
      fromEl.classList.remove('exit');
    }, 400);
  }

  // Enter new
  toEl.classList.add('active');
  currentPage = to;

  // On-enter hooks
  if (to === 'home')       renderHome();
  if (to === 'categories') renderCategories();
  if (to === 'cart')       renderCart();
  if (to === 'checkout')   renderCheckout();

  updateCartCounts();
  updateNavActive(to);
  window.scrollTo(0, 0);
}

function updateNavActive(page) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const map = { home: 0, categories: 1, cart: 2, profile: 3 };
  if (map[page] !== undefined) {
    document.querySelectorAll(`#page-${page} .nav-item`)[map[page]]?.classList.add('active');
  }
}

/* ─── SPLASH ─── */
function initSplash() {
  setTimeout(() => {
    navigate('onboarding', 'splash');
  }, 2200);
}

/* ─── ONBOARDING ─── */
function initOnboarding() {
  $('onboard-next').addEventListener('click', advanceOnboard);
  $('onboard-prev').addEventListener('click', prevOnboard);
  $('onboard-skip').addEventListener('click', () => navigate('signin'));
}

function setOnboardSlide(n) {
  const slides = document.querySelectorAll('.onboard-slide');
  const dots   = document.querySelectorAll('.dot');
  const prev   = $('onboard-prev');
  const next   = $('onboard-next');

  slides.forEach((s, i) => {
    s.classList.remove('active', 'exit-left');
    if (i === n) s.classList.add('active');
    else if (i < n) s.classList.add('exit-left');
  });
  dots.forEach((d, i) => d.classList.toggle('active', i === n));
  prev.style.visibility = n === 0 ? 'hidden' : 'visible';
  next.textContent = n === slides.length - 1 ? "Let's Go! 🍰" : 'Next';
  onboardSlide = n;
}

function advanceOnboard() {
  const total = document.querySelectorAll('.onboard-slide').length;
  if (onboardSlide < total - 1) {
    setOnboardSlide(onboardSlide + 1);
  } else {
    navigate('signin');
  }
}

function prevOnboard() {
  if (onboardSlide > 0) setOnboardSlide(onboardSlide - 1);
}

/* ─── PASSWORD TOGGLE ─── */
function togglePass() {
  const inp = $('pass-input');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

/* ─── SVG GENERATORS for products ─── */
function getProductSVG(product) {
  const svgs = {
    'choco-premium': `
      <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
        <rect x="30" y="60" width="120" height="90" rx="12" fill="#1e0a1e"/>
        <rect x="30" y="60" width="120" height="22" rx="6" fill="#ff4da6" opacity="0.8"/>
        <rect x="82" y="40" width="16" height="38" fill="#ff66b2" opacity="0.7"/>
        <rect x="30" y="70" width="120" height="6" fill="#ff85c1" opacity="0.3"/>
        ${chocGridSVG(42, 94, 4, 2)}
        <path d="M90 40 C74 25 54 30 64 44 C74 55 89 44 90 40" fill="#ff4da6"/>
        <path d="M90 40 C106 25 126 30 116 44 C106 55 91 44 90 40" fill="#ff85c1"/>
        <circle cx="90" cy="41" r="9" fill="#ff4da6"/>
      </svg>`,
    'strawberry-cake': `
      <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
        <rect x="30" y="105" width="120" height="55" rx="10" fill="#2a1a1a"/>
        <path d="M36 105 Q48 88 60 105 Q72 88 84 105 Q96 88 108 105 Q120 88 132 105 Q144 88 150 105" stroke="#ff4da6" stroke-width="3" fill="none"/>
        <rect x="42" y="65" width="96" height="44" rx="8" fill="#2a1a1a"/>
        <path d="M48 65 Q60 50 72 65 Q84 50 96 65 Q108 50 120 65 Q132 50 138 65" stroke="#ff66b2" stroke-width="3" fill="none"/>
        <text x="55" y="93" font-size="28">🍓</text>
        <text x="95" y="93" font-size="20">🍓</text>
        <rect x="56" y="33" width="68" height="36" rx="8" fill="#2a1a1a"/>
        <path d="M62 33 Q74 20 86 33 Q98 20 110 33 Q118 20 124 33" stroke="#ff85c1" stroke-width="3" fill="none"/>
        <text x="72" y="58" font-size="18">🍓</text>
        <rect x="86" y="14" width="8" height="22" rx="3" fill="#ffd700" opacity="0.9"/>
        <ellipse cx="90" cy="11" rx="5" ry="7" fill="#ff8c00"/>
        <ellipse cx="90" cy="10" rx="3" ry="5" fill="#ffdd00"/>
      </svg>`,
    'donut-box': `
      <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="90" cy="105" rx="55" ry="18" fill="#1e0a1e" opacity="0.5"/>
        <circle cx="90" cy="88" r="50" fill="#2a1214"/>
        <circle cx="90" cy="88" r="50" fill="url(#dg1)"/>
        <circle cx="90" cy="88" r="22" fill="#1e1e1e"/>
        <path d="M52 70 Q90 50 128 70" stroke="#ff4da6" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.9"/>
        <circle cx="72" cy="82" r="4" fill="#ffd700"/>
        <circle cx="110" cy="75" r="3" fill="white" opacity="0.8"/>
        <circle cx="90" cy="68" r="3.5" fill="#ff85c1"/>
        <circle cx="104" cy="90" r="3" fill="#ffd700"/>
        <circle cx="76" cy="96" r="3.5" fill="white" opacity="0.8"/>
        <circle cx="92" cy="100" r="2.5" fill="#ff4da6"/>
        <defs>
          <radialGradient id="dg1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#3d1a2e"/>
            <stop offset="100%" stop-color="#1e0a1e"/>
          </radialGradient>
        </defs>
      </svg>`,
    'cupcake-set': `
      <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 105 L65 145 L115 145 L125 105Z" fill="#2a1a2e"/>
        <ellipse cx="90" cy="105" rx="35" ry="12" fill="#3d2244"/>
        <path d="M58 100 Q90 55 122 100" fill="#ff4da6" opacity="0.9"/>
        <path d="M62 92 Q90 62 118 92" fill="#ff66b2"/>
        <ellipse cx="90" cy="88" rx="28" ry="8" fill="#ff85c1" opacity="0.4"/>
        <!-- Swirl -->
        <path d="M90 65 Q98 72 90 79 Q82 86 90 93" stroke="white" stroke-width="2" fill="none" opacity="0.5" stroke-linecap="round"/>
        <circle cx="90" cy="58" r="6" fill="#ff4da6"/>
        <circle cx="90" cy="58" r="3" fill="#ffd700"/>
        <!-- Sprinkles -->
        <rect x="70" y="72" width="8" height="3" rx="1.5" fill="#ffd700" transform="rotate(-30 70 72)"/>
        <rect x="105" y="80" width="8" height="3" rx="1.5" fill="white" transform="rotate(20 105 80)"/>
        <rect x="78" y="95" width="7" height="3" rx="1.5" fill="#ffd700" transform="rotate(15 78 95)"/>
      </svg>`,
    'macaron-box': `
      <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
        <!-- Row of macarons -->
        ${macaronSVG(52, 90, '#ff4da6')}
        ${macaronSVG(90, 90, '#ff85c1')}
        ${macaronSVG(128, 90, '#c026d3')}
        ${macaronSVG(52, 130, '#c026d3')}
        ${macaronSVG(90, 130, '#ff4da6')}
        ${macaronSVG(128, 130, '#ff85c1')}
      </svg>`,
    'truffle-box': `
      <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
        <rect x="25" y="70" width="130" height="90" rx="12" fill="#0a0a1e"/>
        <rect x="25" y="70" width="130" height="20" rx="6" fill="#1a1a3a"/>
        <rect x="25" y="79" width="130" height="5" fill="#ff4da6" opacity="0.3"/>
        ${truffleGridSVG()}
      </svg>`
  };
  return svgs[product.id] || `<text font-size="60" x="90" y="110" text-anchor="middle">${product.emoji}</text>`;
}

function chocGridSVG(sx, sy, cols, rows) {
  let s = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = sx + c * 25;
      const y = sy + r * 25;
      const fill = (r+c) % 2 === 0 ? '#3d1a0a' : '#5c2a10';
      s += `<rect x="${x}" y="${y}" width="20" height="20" rx="4" fill="${fill}"/>`;
    }
  }
  return s;
}

function macaronSVG(cx, cy, color) {
  return `
    <ellipse cx="${cx}" cy="${cy-10}" rx="18" ry="10" fill="${color}" opacity="0.9"/>
    <ellipse cx="${cx}" cy="${cy-10}" rx="16" ry="7" fill="${color}"/>
    <rect x="${cx-16}" y="${cy-12}" width="32" height="5" rx="2" fill="white" opacity="0.15"/>
    <rect x="${cx-14}" y="${cy-2}" width="28" height="8" fill="#f5e6c8" opacity="0.7"/>
    <ellipse cx="${cx}" cy="${cy+8}" rx="18" ry="10" fill="${color}" opacity="0.85"/>
    <ellipse cx="${cx}" cy="${cy+8}" rx="16" ry="7" fill="${color}"/>
  `;
}

function truffleGridSVG() {
  let s = '';
  const positions = [[45,100],[80,95],[115,100],[150,100],[62,128],[97,123],[132,128]];
  positions.forEach(([x, y]) => {
    s += `<circle cx="${x}" cy="${y}" r="14" fill="#1e1428"/>
          <circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#3d2060" stroke-width="1"/>
          <ellipse cx="${x-4}" cy="${y-4}" rx="4" ry="3" fill="rgba(255,255,255,0.06)"/>`;
  });
  return s;
}

/* ─── HOME RENDER ─── */
function renderHome() {
  const grid = $('home-products');
  if (!grid) return;
  grid.innerHTML = PRODUCTS.map(p => productCardHTML(p)).join('');
  attachProductCardEvents(grid);
}

function productCardHTML(p) {
  const isFav = favorites.includes(p.id);
  return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-img-wrap">
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
          <rect width="180" height="180" fill="${p.color || '#1e1e2e'}"/>
          ${getProductSVG(p)}
        </svg>
        <div class="fav-heart ${isFav ? 'active' : ''}" data-fav="${p.id}">
          <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </div>
      </div>
      <div class="product-info">
        <div class="product-cat-lbl">${p.category.charAt(0).toUpperCase() + p.category.slice(1)}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-footer-row">
          <div>
            <div class="product-price-lbl">${formatPrice(p.price)}</div>
            <div class="product-rating">
              <svg viewBox="0 0 24 24"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/></svg>
              ${p.rating}
            </div>
          </div>
          <button class="add-btn" data-id="${p.id}">+</button>
        </div>
      </div>
    </div>`;
}

function attachProductCardEvents(container) {
  container.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.fav-heart') || e.target.closest('.add-btn')) return;
      const id = card.dataset.id;
      openProduct(id);
    });
  });
  container.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      quickAddToCart(id);
      rippleEffect(btn, e);
    });
  });
  container.querySelectorAll('.fav-heart').forEach(heart => {
    heart.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(heart.dataset.fav, heart);
    });
  });
}

/* ─── CATEGORIES RENDER ─── */
function renderCategories() {
  const grid = $('categories-grid');
  if (!grid) return;
  grid.innerHTML = CATEGORIES.map(cat => {
    const isFav = favorites.includes('cat-' + cat.id);
    return `
      <div class="cat-card" onclick="navigate('home')">
        <div class="cat-card-img">
          <span style="font-size:54px;position:relative;z-index:1">${cat.emoji}</span>
          <div class="cat-fav ${isFav ? 'active' : ''}" data-fav="cat-${cat.id}">
            <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </div>
        </div>
        <div class="cat-card-info">
          <h4>${cat.name}</h4>
          <p>${cat.desc}</p>
          <div class="cat-count">${cat.count} items</div>
        </div>
      </div>`;
  }).join('');

  grid.querySelectorAll('.cat-fav').forEach(heart => {
    heart.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(heart.dataset.fav, heart);
    });
  });
}

/* ─── PRODUCT DETAIL ─── */
function openProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  currentProduct = p;
  productQty = 1;

  // Populate
  $('product-name').textContent    = p.name;
  $('product-price').textContent   = formatPrice(p.price);
  $('product-rating').textContent  = p.rating;
  $('product-reviews').textContent = `${p.reviews} reviews`;
  $('product-desc').textContent    = p.desc;
  $('qty-value').textContent       = 1;

  // Hero image
  const heroImg = $('product-hero-img');
  heroImg.innerHTML = `
    <svg viewBox="0 0 280 200" xmlns="http://www.w3.org/2000/svg" style="width:80%;height:80%">
      <rect width="280" height="200" fill="${p.color || '#1e1e2e'}"/>
      ${getProductSVG(p)}
    </svg>`;

  // Fav state
  const favBtn = $('product-fav-btn');
  favBtn.classList.toggle('active', favorites.includes(p.id));

  // Reset addons & total
  document.querySelectorAll('.addon-check').forEach(cb => cb.checked = false);
  updateProductTotal();

  navigate('product');
}

function updateProductTotal() {
  if (!currentProduct) return;
  let base = currentProduct.price;
  document.querySelectorAll('.addon-check:checked').forEach(cb => {
    base += parseFloat(cb.dataset.price);
  });
  $('product-total').textContent = formatPrice(base * productQty);
}

function initProductPage() {
  $('qty-plus').addEventListener('click', () => {
    productQty = Math.min(productQty + 1, 20);
    $('qty-value').textContent = productQty;
    updateProductTotal();
  });
  $('qty-minus').addEventListener('click', () => {
    productQty = Math.max(productQty - 1, 1);
    $('qty-value').textContent = productQty;
    updateProductTotal();
  });
  document.querySelectorAll('.addon-check').forEach(cb => {
    cb.addEventListener('change', updateProductTotal);
  });
  $('add-to-cart-btn').addEventListener('click', (e) => {
    rippleEffect(e.currentTarget, e);
    addCurrentProductToCart();
  });
  $('product-fav-btn').addEventListener('click', () => {
    if (!currentProduct) return;
    toggleFavorite(currentProduct.id, $('product-fav-btn'));
  });
}

function addCurrentProductToCart() {
  if (!currentProduct) return;
  let basePrice = currentProduct.price;
  const addons = [];
  document.querySelectorAll('.addon-check:checked').forEach(cb => {
    basePrice += parseFloat(cb.dataset.price);
    addons.push(cb.dataset.price);
  });

  const existing = cart.find(i =>
    i.id === currentProduct.id &&
    JSON.stringify(i.addons) === JSON.stringify(addons)
  );

  if (existing) {
    existing.qty += productQty;
  } else {
    cart.push({
      id:       currentProduct.id,
      name:     currentProduct.name,
      emoji:    currentProduct.emoji,
      price:    basePrice,
      basePrice:currentProduct.price,
      addons,
      qty:      productQty,
      svgColor: currentProduct.color
    });
  }

  saveCart();
  updateCartCounts();
  showToast(`🎉 Added to cart!`);

  // Button feedback
  const btn = $('add-to-cart-btn');
  const orig = btn.innerHTML;
  btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Added!';
  btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
  setTimeout(() => {
    btn.innerHTML = orig;
    btn.style.background = '';
  }, 1500);
}

function quickAddToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(i => i.id === id && i.addons?.length === 0);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id: p.id, name: p.name, emoji: p.emoji, price: p.price, basePrice: p.price, addons: [], qty: 1, svgColor: p.color });
  }
  saveCart();
  updateCartCounts();
  showToast(`${p.emoji} Added to cart`);
}

/* ─── CART RENDER ─── */
function renderCart() {
  const list    = $('cart-items-list');
  const empty   = $('cart-empty');
  const promo   = $('promo-section');
  const summary = $('order-summary');
  const checkBtn= $('checkout-btn');

  if (!list) return;

  if (cart.length === 0) {
    list.innerHTML = '';
    empty.style.display   = 'flex';
    promo.style.display   = 'none';
    summary.style.display = 'none';
    if (checkBtn) checkBtn.style.display = 'none';
    return;
  }

  empty.style.display   = 'none';
  promo.style.display   = 'block';
  summary.style.display = 'block';
  if (checkBtn) checkBtn.style.display = 'flex';

  list.innerHTML = cart.map((item, idx) => `
    <div class="cart-item" data-idx="${idx}">
      <div class="cart-item-img">
        <svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
          <rect width="180" height="180" fill="${item.svgColor || '#1e1e2e'}"/>
          ${getProductSVG(PRODUCTS.find(p => p.id === item.id) || { id: item.id, emoji: item.emoji })}
        </svg>
      </div>
      <div class="cart-item-body">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-sub">${item.addons?.length ? `+ ${item.addons.length} addon(s)` : 'Standard'}</div>
        <div class="cart-item-footer">
          <div class="cart-item-price">${formatPrice(item.price * item.qty)}</div>
          <div class="cart-qty-ctrl">
            <button class="cart-qty-btn" data-action="dec" data-idx="${idx}">−</button>
            <span class="cart-qty-val">${item.qty}</span>
            <button class="cart-qty-btn" data-action="inc" data-idx="${idx}">+</button>
          </div>
        </div>
      </div>
      <button class="cart-remove" data-idx="${idx}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
      </button>
    </div>`
  ).join('');

  // Events
  list.querySelectorAll('.cart-qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      if (btn.dataset.action === 'inc') cart[idx].qty++;
      else {
        cart[idx].qty--;
        if (cart[idx].qty < 1) cart.splice(idx, 1);
      }
      saveCart();
      updateCartCounts();
      renderCart();
    });
  });
  list.querySelectorAll('.cart-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      cart.splice(idx, 1);
      saveCart();
      updateCartCounts();
      renderCart();
      showToast('Item removed');
    });
  });

  updateCartTotals();
}

function updateCartTotals() {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = promoApplied ? subtotal * 0.2 : 0;
  const delivery = cart.length > 0 ? 2.99 : 0;
  const total    = subtotal - discount + delivery;

  const sub = $('subtotal-val');
  const tot = $('cart-total-val');
  const dis = $('discount-val');
  const row = $('discount-row');

  if (sub) sub.textContent = formatPrice(subtotal);
  if (tot) tot.textContent = formatPrice(total);
  if (row) row.style.display = promoApplied ? 'flex' : 'none';
  if (dis) dis.textContent = '-' + formatPrice(discount);
}

function updateCartCounts() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    if (count > 0) el.classList.add('bump');
    setTimeout(() => el.classList.remove('bump'), 300);
  });
}

function initCart() {
  $('clear-cart-btn')?.addEventListener('click', () => {
    if (cart.length === 0) return;
    cart = [];
    saveCart();
    updateCartCounts();
    renderCart();
    showToast('Cart cleared');
  });

  $('promo-apply-btn')?.addEventListener('click', () => {
    const code = $('promo-input').value.trim().toUpperCase();
    const msg  = $('promo-msg');
    if (code === 'SWEET20') {
      promoApplied = true;
      msg.textContent = '✓ Code applied! 20% off your order 🎉';
      msg.className = 'promo-msg success';
      updateCartTotals();
    } else if (code === '') {
      msg.textContent = 'Please enter a promo code';
      msg.className = 'promo-msg error';
    } else {
      msg.textContent = '✗ Invalid promo code';
      msg.className = 'promo-msg error';
      promoApplied = false;
      updateCartTotals();
    }
  });
}

/* ─── CHECKOUT RENDER ─── */
function renderCheckout() {
  const itemsEl  = $('checkout-items');
  const sub      = $('co-subtotal');
  const total    = $('co-total');
  if (!itemsEl) return;

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = promoApplied ? subtotal * 0.2 : 0;
  const totalAmt = subtotal - discount + 2.99;

  itemsEl.innerHTML = cart.map(i => `
    <div class="co-item">
      <span class="co-item-emoji">${i.emoji}</span>
      <span class="co-item-name">${i.name}</span>
      <span class="co-item-qty">×${i.qty}</span>
      <span class="co-item-price">${formatPrice(i.price * i.qty)}</span>
    </div>`).join('');

  if (sub) sub.textContent = formatPrice(subtotal);
  if (total) total.textContent = formatPrice(totalAmt);

  // Payment method toggle
  document.querySelectorAll('.payment-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.payment-option').forEach(o => {
        o.classList.remove('selected');
        o.querySelector('input').checked = false;
      });
      opt.classList.add('selected');
      opt.querySelector('input').checked = true;
    });
  });
}

function selectAddress(el) {
  document.querySelectorAll('.address-card').forEach(a => {
    a.classList.remove('selected');
    a.querySelector('.selected-badge')?.remove();
  });
  el.classList.add('selected');
  const badge = document.createElement('span');
  badge.className = 'selected-badge';
  badge.textContent = '✓';
  el.appendChild(badge);
}

function confirmOrder() {
  const id = Math.floor(Math.random() * 9000) + 1000;
  $('order-id').textContent = id;
  $('success-overlay').style.display = 'flex';
  cart = [];
  saveCart();
  updateCartCounts();
  promoApplied = false;
}

function closeSuccess() {
  $('success-overlay').style.display = 'none';
}

/* ─── FAVORITES ─── */
function toggleFavorite(id, el) {
  const idx = favorites.indexOf(id);
  if (idx === -1) {
    favorites.push(id);
    el.classList.add('active');
    showToast('❤️ Added to favorites');
  } else {
    favorites.splice(idx, 1);
    el.classList.remove('active');
    showToast('Removed from favorites');
  }
  saveFavorites();
}

/* ─── DARK MODE TOGGLE ─── */
function toggleDarkMode() {
  darkMode = !darkMode;
  const toggle = $('dark-toggle');
  toggle.classList.toggle('active', darkMode);
  document.documentElement.style.setProperty('--bg', darkMode ? '#0f0f0f' : '#f5f5f5');
  document.documentElement.style.setProperty('--text', darkMode ? '#f0f0f0' : '#0f0f0f');
  showToast(darkMode ? '🌙 Dark mode on' : '☀️ Light mode on');
}

/* ─── CATEGORY CHIPS ─── */
function initCategoryChips() {
  document.querySelectorAll('.cat-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      filterProducts(chip.dataset.cat);
    });
  });
}

function filterProducts(cat) {
  const grid = $('home-products');
  if (!grid) return;
  const filtered = cat === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === cat);
  grid.innerHTML = filtered.map(p => productCardHTML(p)).join('');
  attachProductCardEvents(grid);
  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text3)">
      <div style="font-size:40px;margin-bottom:12px">🔍</div>
      <p>No items in this category yet</p>
    </div>`;
  }
}

/* ─── RIPPLE ON BUTTONS ─── */
function initRipples() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.ripple');
    if (btn) rippleEffect(btn, e);
  });
}

/* ─── SEARCH ─── */
function initSearch() {
  const searchInput = document.querySelector('.search-input');
  if (!searchInput) return;
  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    if (!q) { renderHome(); return; }
    const results = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q)
    );
    const grid = $('home-products');
    if (grid) {
      grid.innerHTML = results.map(p => productCardHTML(p)).join('');
      attachProductCardEvents(grid);
      if (results.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text3)">
          <div style="font-size:40px;margin-bottom:12px">😕</div>
          <p>No results for "<strong>${q}</strong>"</p>
        </div>`;
      }
    }
  });
}

/* ─── BOOT ─── */
function boot() {
  initSplash();
  initOnboarding();
  initProductPage();
  initCart();
  initRipples();

  // Defer home init
  setTimeout(() => {
    renderHome();
    initCategoryChips();
    initSearch();
  }, 100);
}

document.addEventListener('DOMContentLoaded', boot);