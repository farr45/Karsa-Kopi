/* =========================================================
   KONFIGURASI TOKO & PEMBAYARAN
   ========================================================= */
const WA_NUMBER = '6283805045897'; 
const STORE_NAME = 'Karsa Kopi';

const PAYMENT_METHODS = {
  bank: [
    { id: 'bca', label: 'BCA', number: '1234567890', holder: 'Karsa Kopi' },
    { id: 'mandiri', label: 'Mandiri', number: '1230004567890', holder: 'Karsa Kopi' },
    { id: 'bri', label: 'BRI', number: '001201003456501', holder: 'Karsa Kopi' }
  ],
  ewallet: [
    { id: 'dana', label: 'DANA', number: '+62 838-0504-5897', holder: 'Karsa Kopi' },
    { id: 'gopay', label: 'GoPay', number: '+62 838-0504-5897', holder: 'Karsa Kopi' },
    { id: 'ovo', label: 'OVO', number: '+62 838-0504-5897', holder: 'Karsa Kopi' }
  ]
};

/* =========================================================
   DATA PRODUK, METODE SEDUH & LANGGANAN
   ========================================================= */
const PRODUCTS = [
  {
    id: 'priangan-classic',
    name: 'Priangan Classic',
    category: 'biji',
    categoryLabel: 'Biji Kopi · 250g',
    price: 95000,
    notes: ['Karamel', 'Kakao', 'Kacang Panggang'],
    desc: 'Medium roast seimbang dari dataran tinggi Jawa Barat. Cocok untuk seduhan harian maupun kopi susu.',
    image: 'assets/beans-pouch.jpg'
  },
  {
    id: 'coldbrew-amber',
    name: 'Cold Brew Amber',
    category: 'coldbrew',
    categoryLabel: 'Cold Brew · 300ml',
    price: 38000,
    notes: ['Jeruk Manis', 'Teh Hitam', 'Bersih'],
    desc: 'Diekstraksi dingin selama 16 jam untuk rasa yang segar, manis alami, dan rendah keasaman.',
    image: 'assets/cold-brew-bottle.jpg'
  },
  {
    id: 'v60-starter-set',
    name: 'Set Pour-Over V60',
    category: 'alat',
    categoryLabel: 'Alat Seduh · Lengkap',
    price: 349000,
    notes: ['Dripper Kaca', 'Server 600ml', '40 Filter'],
    desc: 'Paket lengkap untuk mulai menyeduh manual di rumah dengan aliran ekstraksi yang bersih.',
    image: 'assets/kettle-v60.jpg'
  },
  {
    id: 'gayo-honey',
    name: 'Gayo Honey Process',
    category: 'biji',
    categoryLabel: 'Biji Kopi · 250g',
    price: 115000,
    notes: ['Madu Hutan', 'Apel Merah', 'Floral'],
    desc: 'Karakter manis buah dan floral yang lembut dari pegunungan Aceh Tengah.',
    image: 'assets/beans-pouch.jpg'
  },
  {
    id: 'coldbrew-aren',
    name: 'Cold Brew Susu Aren',
    category: 'coldbrew',
    categoryLabel: 'Cold Brew · 300ml',
    price: 42000,
    notes: ['Gula Aren', 'Creamy', 'Lembut'],
    desc: 'Perpaduan konsentrat cold brew pekat, susu segar, dan manis legit gula aren asli.',
    image: 'assets/cold-brew-bottle.jpg'
  },
  {
    id: 'kettle-matte',
    name: 'Teko Leher Angsa',
    category: 'alat',
    categoryLabel: 'Alat Seduh · 600ml',
    price: 289000,
    notes: ['Stainless Matte', 'Tuangan Presisi', 'Pegangan Ergonomis'],
    desc: 'Membantu mengontrol laju tuangan air panas lebih stabil untuk hasil pour-over merata.',
    image: 'assets/kettle-v60.jpg'
  }
];

const BREW_METHODS = {
  v60: {
    coffeePerCup: 12,
    waterPerCup: 180,
    temp: '92°C',
    time: '2:45',
    tip: (c) => `Gunakan gilingan sedang (mirip garam laut). Tuang ${c * 24} ml air pertama untuk blooming selama 35 detik sebelum melanjutkan tuangan melingkar perlahan.`
  },
  frenchpress: {
    coffeePerCup: 14,
    waterPerCup: 200,
    temp: '94°C',
    time: '4:00',
    tip: () => `Gunakan gilingan kasar. Aduk ringan setelah 1 menit, tunggu hingga menit ke-4, lalu tekan plunger perlahan agar ampas tidak naik.`
  },
  coldbrew: {
    coffeePerCup: 18,
    waterPerCup: 180,
    temp: 'Suhu Ruang',
    time: '14–16 jam',
    tip: () => `Gunakan gilingan kasar dan air dingin. Rendam dalam wadah tertutup di kulkas selama 14–16 jam lalu saring dengan kertas filter atau kain saring.`
  }
};

const SUB_PLANS = {
  biweekly: {
    id: 'sub-biweekly',
    name: 'Karsa House Box (2 Mingguan)',
    categoryLabel: 'Langganan · 2 × 250g',
    price: 179000,
    subtitle: '2 × 250g biji segar · Kirim tiap 2 minggu'
  },
  monthly: {
    id: 'sub-monthly',
    name: 'Karsa House Box (Bulanan -15%)',
    categoryLabel: 'Langganan · 2 × 250g',
    price: 161500,
    subtitle: '2 × 250g biji segar · Kirim tiap bulan'
  }
};

/* =========================================================
   STATE
   ========================================================= */
const FREE_SHIPPING_THRESHOLD = 200000;
let activeCategory = 'semua';
let activeMethod = 'v60';
let activeSubPlan = 'biweekly';
let activePayGroup = 'bank';
let activePayId = PAYMENT_METHODS.bank[0].id;
let currentOrderId = '';
let currentSubtotal = 0;
let cart = {};
let productCardObserver = null;

/* =========================================================
   HELPERS
   ========================================================= */
const formatIDR = (num) => 'Rp' + Number(num).toLocaleString('id-ID');

function normalizeWaNumber(num) {
  let clean = String(num || '').replace(/[^\d]/g, '');
  if (clean.startsWith('0')) clean = '62' + clean.slice(1);
  return clean;
}

function generateOrderId() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `KR-${y}${m}${d}-${rand}`;
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const isError = type === 'error';
  const el = document.createElement('div');
  el.className = isError
    ? 'toast-enter pointer-events-auto bg-red-600 text-white text-sm font-medium px-4 py-3 rounded-2xl shadow-xl border border-red-400/30 flex items-center gap-2.5'
    : 'toast-enter pointer-events-auto bg-espresso text-cream text-sm font-medium px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2.5';

  el.innerHTML = `<i data-lucide="${isError ? 'alert-circle' : 'check-circle'}" class="w-4 h-4 ${isError ? 'text-white' : 'text-caramel'} shrink-0"></i><span>${message}</span>`;
  container.appendChild(el);
  if (window.lucide) lucide.createIcons({ nodes: [el] });

  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2600);
}

function copyText(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(successMsg))
      .catch(() => fallbackCopy(text, successMsg));
  } else {
    fallbackCopy(text, successMsg);
  }
}

function fallbackCopy(text, successMsg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(successMsg);
  } catch (_) {
    showToast('Gagal menyalin teks', 'error');
  }
  ta.remove();
}

function getSelectedPayment() {
  const list = PAYMENT_METHODS[activePayGroup] || PAYMENT_METHODS.bank;
  return list.find(item => item.id === activePayId) || list[0];
}

function animatePulse(el, className) {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

/* =========================================================
   PRODUK & 3D TILT
   ========================================================= */
function bindProductCardTilt(grid) {
  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotateY = ((x - cx) / cx) * 4.5;
      const rotateX = -((y - cy) / cy) * 4.5;

      card.style.setProperty('--card-mx', `${x}px`);
      card.style.setProperty('--card-my', `${y}px`);
      card.style.transition = 'transform 0.12s ease-out, box-shadow 0.3s ease, border-color 0.3s ease';
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease, border-color 0.35s ease';
      card.style.transform = '';
    });
  });
}

function observeProductCards(grid) {
  if (productCardObserver) productCardObserver.disconnect();

  const cards = grid.querySelectorAll('.product-card');
  productCardObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const el = entry.target;
      const idx = Number(el.dataset.idx || 0);
      if (entry.isIntersecting) {
        el.style.transitionDelay = `${idx * 75}ms`;
        el.classList.add('card-visible');
      } else {
        el.style.transitionDelay = '0ms';
        el.classList.remove('card-visible');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

  cards.forEach(card => productCardObserver.observe(card));
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  const list = activeCategory === 'semua'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === activeCategory);

  grid.innerHTML = list.map((p, idx) => `
    <article data-idx="${idx}" class="product-card bg-white rounded-3xl overflow-hidden border border-espresso/10 shadow-sm flex flex-col">
      <div class="relative overflow-hidden bg-linen aspect-[4/3]">
        <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover hover:scale-[1.06] transition-transform duration-700 ease-out" />
        <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-cream/95 text-roast text-xs font-medium border border-espresso/10 backdrop-blur-sm">
          ${p.categoryLabel}
        </span>
      </div>
      <div class="p-5 flex-1 flex flex-col gap-3">
        <div class="flex items-start justify-between gap-2">
          <h3 class="font-editorial text-xl font-semibold text-espresso">${p.name}</h3>
          <span class="text-sm font-bold text-caramel whitespace-nowrap">${formatIDR(p.price)}</span>
        </div>
        <p class="text-sm text-muted leading-relaxed flex-1">${p.desc}</p>
        <div class="flex flex-wrap gap-1.5 pt-1">
          ${p.notes.map(n => `<span class="note-pill px-2.5 py-0.5 rounded-full bg-linen text-roast text-xs font-medium">${n}</span>`).join('')}
        </div>
        <button type="button" data-add-id="${p.id}"
          class="add-to-cart-btn mt-2 w-full py-2.5 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-caramel transition-colors inline-flex items-center justify-center gap-2">
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>Tambah ke Keranjang</span>
        </button>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = PRODUCTS.find(p => p.id === btn.dataset.addId);
      if (item) addToCart(item);
    });
  });

  if (window.lucide) lucide.createIcons({ nodes: [grid] });
  observeProductCards(grid);
  bindProductCardTilt(grid);
}

/* =========================================================
   KERANJANG BELANJA
   ========================================================= */
function addToCart(item) {
  if (!cart[item.id]) {
    cart[item.id] = {
      id: item.id,
      name: item.name,
      categoryLabel: item.categoryLabel,
      price: item.price,
      qty: 0
    };
  }
  cart[item.id].qty += 1;
  renderCart();
  animatePulse(document.getElementById('cart-badge'), 'badge-bump');
  showToast(`${item.name} ditambahkan ke keranjang`);
}

function updateQty(id, delta) {
  if (!cart[id]) return;
  cart[id].qty += delta;
  if (cart[id].qty <= 0) delete cart[id];
  renderCart();
  animatePulse(document.getElementById('cart-badge'), 'badge-bump');
}

function renderCart() {
  const items = Object.values(cart);
  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + (i.price * i.qty), 0);

  document.getElementById('cart-badge').textContent = String(totalQty);
  document.getElementById('cart-count-text').textContent = `${totalQty} item dipilih`;
  document.getElementById('cart-subtotal').textContent = formatIDR(subtotal);
  document.getElementById('checkout-btn').disabled = totalQty === 0;

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  document.getElementById('shipping-bar').style.width = `${pct}%`;
  document.getElementById('shipping-text').textContent = remaining === 0
    ? 'Selamat! Pesananmu berhak gratis ongkir.'
    : `Tambah ${formatIDR(remaining)} lagi untuk gratis ongkir`;

  const listEl = document.getElementById('cart-items');
  if (items.length === 0) {
    listEl.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center py-12 px-4">
        <div class="w-12 h-12 rounded-full bg-linen text-muted flex items-center justify-center mb-3">
          <i data-lucide="shopping-bag" class="w-6 h-6"></i>
        </div>
        <p class="font-semibold text-espresso">Keranjang masih kosong</p>
        <p class="text-sm text-muted mt-1">Pilih biji kopi, cold brew, atau alat seduh favoritmu terlebih dahulu.</p>
      </div>
    `;
  } else {
    listEl.innerHTML = items.map(item => `
      <div class="bg-white rounded-2xl p-4 border border-espresso/10 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="font-semibold text-sm text-espresso truncate">${item.name}</p>
          <p class="text-xs text-muted">${item.categoryLabel}</p>
          <p class="text-sm font-semibold text-caramel mt-1">${formatIDR(item.price * item.qty)}</p>
        </div>
        <div class="flex items-center gap-2 shrink-0 bg-linen rounded-full px-2 py-1">
          <button type="button" data-dec-id="${item.id}" aria-label="Kurangi jumlah"
            class="w-6 h-6 rounded-full flex items-center justify-center text-espresso hover:bg-espresso/10 transition-colors">
            <i data-lucide="minus" class="w-3.5 h-3.5"></i>
          </button>
          <span class="text-sm font-semibold w-5 text-center">${item.qty}</span>
          <button type="button" data-inc-id="${item.id}" aria-label="Tambah jumlah"
            class="w-6 h-6 rounded-full flex items-center justify-center text-espresso hover:bg-espresso/10 transition-colors">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-dec-id]').forEach(btn => {
      btn.addEventListener('click', () => updateQty(btn.dataset.decId, -1));
    });
    listEl.querySelectorAll('[data-inc-id]').forEach(btn => {
      btn.addEventListener('click', () => updateQty(btn.dataset.incId, 1));
    });
  }

  if (window.lucide) lucide.createIcons({ nodes: [listEl] });
}

function openCart() {
  document.getElementById('cart-backdrop').classList.remove('hidden');
  document.getElementById('cart-drawer').classList.remove('translate-x-full');
}

function closeCart() {
  document.getElementById('cart-backdrop').classList.add('hidden');
  document.getElementById('cart-drawer').classList.add('translate-x-full');
}

/* =========================================================
   KALKULATOR PANDUAN SEDUH
   ========================================================= */
function updateCalculator() {
  const cups = parseInt(document.getElementById('cup-slider').value, 10) || 1;
  const spec = BREW_METHODS[activeMethod];

  const cupLabel = document.getElementById('cup-label');
  const coffeeEl = document.getElementById('calc-coffee');
  const waterEl = document.getElementById('calc-water');
  const tempEl = document.getElementById('calc-temp');
  const timeEl = document.getElementById('calc-time');
  const tipEl = document.getElementById('calc-tip');

  cupLabel.textContent = `${cups} cangkir`;
  coffeeEl.textContent = `${cups * spec.coffeePerCup} g`;
  waterEl.textContent = `${cups * spec.waterPerCup} ml`;
  tempEl.textContent = spec.temp;
  timeEl.textContent = spec.time;
  tipEl.textContent = spec.tip(cups);

  [coffeeEl, waterEl, tempEl, timeEl].forEach(el => animatePulse(el, 'calc-stat-pop'));
  animatePulse(tipEl, 'calc-tip-enter');
}

/* =========================================================
   PAKET LANGGANAN
   ========================================================= */
function setSubscriptionPlan(planKey) {
  activeSubPlan = planKey;
  const plan = SUB_PLANS[planKey];
  const biBtn = document.getElementById('sub-biweekly-btn');
  const moBtn = document.getElementById('sub-monthly-btn');

  if (planKey === 'biweekly') {
    biBtn.className = 'px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-espresso text-cream transition-colors';
    moBtn.className = 'px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-roast hover:text-espresso transition-colors';
  } else {
    moBtn.className = 'px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-espresso text-cream transition-colors';
    biBtn.className = 'px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-roast hover:text-espresso transition-colors';
  }

  const priceEl = document.getElementById('sub-price');
  priceEl.textContent = formatIDR(plan.price);
  animatePulse(priceEl, 'calc-stat-pop');
  document.getElementById('sub-subtitle').textContent = plan.subtitle;
}

/* =========================================================
   PEMBAYARAN: TRANSFER BANK & E-WALLET + WHATSAPP
   ========================================================= */
function renderPaymentTabs() {
  const bankTab = document.getElementById('pay-tab-bank');
  const ewalletTab = document.getElementById('pay-tab-ewallet');
  if (!bankTab || !ewalletTab) return;

  const activeCls = 'py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold bg-espresso text-cream transition-colors';
  const idleCls = 'py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold bg-linen text-roast hover:bg-espresso/10 transition-colors';

  bankTab.className = activePayGroup === 'bank' ? activeCls : idleCls;
  ewalletTab.className = activePayGroup === 'ewallet' ? activeCls : idleCls;
}

function renderPaymentOptions() {
  const container = document.getElementById('payment-options');
  if (!container) return;

  const list = PAYMENT_METHODS[activePayGroup] || PAYMENT_METHODS.bank;
  if (!list.some(item => item.id === activePayId)) {
    activePayId = list[0].id;
  }

  container.innerHTML = list.map(item => {
    const isActive = item.id === activePayId;
    return `
      <button type="button" data-pay-id="${item.id}"
        class="pay-option-btn py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
          isActive
            ? 'bg-caramel text-white border-caramel shadow-sm'
            : 'bg-white text-espresso border-espresso/15 hover:border-caramel/60'
        }">
        ${item.label}
      </button>
    `;
  }).join('');

  container.querySelectorAll('.pay-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activePayId = btn.dataset.payId;
      renderPaymentOptions();
      updatePaymentDetails();
    });
  });
}

function updatePaymentDetails() {
  const selected = getSelectedPayment();
  const groupTitle = activePayGroup === 'bank' ? 'Transfer Bank' : 'E-Wallet';

  const providerLabel = document.getElementById('pay-provider-label');
  const holderEl = document.getElementById('pay-holder');
  const numberEl = document.getElementById('pay-account-number');

  if (providerLabel) providerLabel.textContent = `${groupTitle} · ${selected.label}`;
  if (holderEl) holderEl.textContent = selected.holder;
  if (numberEl) {
    numberEl.textContent = selected.number;
    animatePulse(numberEl, 'calc-tip-enter');
  }

  updateWhatsAppLink();
}

function updateWhatsAppLink() {
  const waBtn = document.getElementById('wa-confirm-btn');
  if (!waBtn) return;

  const nameInput = document.getElementById('customer-name');
  const customerName = (nameInput?.value || '').trim();
  const selected = getSelectedPayment();
  const groupTitle = activePayGroup === 'bank' ? 'Transfer Bank' : 'E-Wallet';
  const items = Object.values(cart);

  const itemLines = items.length > 0
    ? items.map(i => `• ${i.name} × ${i.qty} = ${formatIDR(i.price * i.qty)}`).join('\n')
    : '• (Belum ada item)';

  const message =
    `Halo ${STORE_NAME}!\n` +
    `Saya ingin konfirmasi pembayaran pesanan berikut:\n\n` +
    `• ID Pesanan: #${currentOrderId}\n` +
    `• Nama: ${customerName}\n` +
    `• Pembayaran: ${groupTitle} - ${selected.label}\n` +
    `• Tujuan: ${selected.number} (${selected.holder})\n\n` +
    `Rincian Pesanan:\n${itemLines}\n\n` +
    `Total: *${formatIDR(currentSubtotal)}*\n\n` +
    `Bukti transfer (SS) saya lampirkan di bawah ya. Terima kasih!`;

  const waNumber = normalizeWaNumber(WA_NUMBER);
  waBtn.href = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
}

function setCustomerNameError(hasError) {
  const nameInput = document.getElementById('customer-name');
  if (!nameInput) return;
  if (hasError) {
    nameInput.classList.add('border-red-500', 'ring-2', 'ring-red-200');
    nameInput.classList.remove('border-espresso/15');
  } else {
    nameInput.classList.remove('border-red-500', 'ring-2', 'ring-red-200');
    nameInput.classList.add('border-espresso/15');
  }
}

/* =========================================================
   ANIMASI REPLAYABLE (SCROLL NAIK & TURUN)
   ========================================================= */
function initAnimations() {
  const revealTargets = document.querySelectorAll(
    '#beranda > *, #keunggulan > *, #langganan > *, footer > *, .reveal'
  );

  revealTargets.forEach((el, idx) => {
    if (!el.classList.contains('reveal')) {
      el.classList.add('reveal');
      if (idx % 3 === 1) el.classList.add('reveal-zoom');
    }
  });

  const heroImg = document.querySelector('#beranda img');
  if (heroImg) heroImg.classList.add('hero-float');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      } else {
        entry.target.classList.remove('is-visible');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function initExtraSectionAnimations() {
  const sections = document.querySelectorAll('#koleksi h2, #koleksi p, #kalkulator h2, #kalkulator .grid > *');
  sections.forEach((el, idx) => {
    el.classList.add('reveal');
    if (el.closest('#kalkulator')) {
      el.classList.add(idx % 2 === 0 ? 'reveal-left' : 'reveal-right');
    }
  });

  const extraObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      } else {
        entry.target.classList.remove('is-visible');
      }
    });
  }, { threshold: 0.12 });

  sections.forEach(el => extraObs.observe(el));
}

/* =========================================================
   EFEK VISUAL GLOBAL
   (Progress Bar, Scroll-Spy, Scroll-to-Top, Aroma, Spotlight)
   ========================================================= */
function initVisualEffects() {
  let progressBar = document.getElementById('scroll-progress');
  if (!progressBar) {
    progressBar = document.createElement('div');
    progressBar.id = 'scroll-progress';
    document.body.prepend(progressBar);
  }

  let scrollTopBtn = document.getElementById('scroll-top-btn');
  if (!scrollTopBtn) {
    scrollTopBtn = document.createElement('button');
    scrollTopBtn.id = 'scroll-top-btn';
    scrollTopBtn.type = 'button';
    scrollTopBtn.setAttribute('aria-label', 'Kembali ke atas');
    scrollTopBtn.innerHTML = '<i data-lucide="arrow-up" class="w-5 h-5"></i>';
    document.body.appendChild(scrollTopBtn);
    if (window.lucide) lucide.createIcons({ nodes: [scrollTopBtn] });
  }
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const hero = document.getElementById('beranda');
  if (hero && !hero.querySelector('.aroma-container')) {
    const aroma = document.createElement('div');
    aroma.className = 'aroma-container';
    aroma.innerHTML = `
      <span class="aroma-wisp"></span>
      <span class="aroma-wisp"></span>
      <span class="aroma-wisp"></span>
      <span class="aroma-wisp"></span>
    `;
    hero.prepend(aroma);
  }

  const calcSection = document.getElementById('kalkulator');
  if (calcSection) {
    calcSection.addEventListener('mousemove', (e) => {
      const rect = calcSection.getBoundingClientRect();
      calcSection.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      calcSection.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    });
  }

  const navLinks = Array.from(document.querySelectorAll('header nav a[href^="#"]'));
  const sectionIds = navLinks
    .map(a => a.getAttribute('href').slice(1))
    .filter(Boolean);

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = `${pct}%`;

    scrollTopBtn.classList.toggle('visible', scrollTop > 420);

    let currentId = '';
    const offset = scrollTop + 140;
    sectionIds.forEach(id => {
      const sec = document.getElementById(id);
      if (sec && sec.offsetTop <= offset) currentId = id;
    });

    navLinks.forEach(link => {
      link.classList.toggle('nav-active', link.getAttribute('href').slice(1) === currentId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* =========================================================
   FAQ: REPLAYABLE ANIMATIONS (TANPA BACKGROUND TAMBAHAN)
   ========================================================= */
function initFaqAnimations() {
  const faq = document.getElementById('faq');
  if (!faq) return;

  const headingEls = faq.querySelectorAll('h2, h2 + p, .faq-header');
  headingEls.forEach(el => el.classList.add('faq-heading-reveal'));

  const items = faq.querySelectorAll('.accordion-item');
  items.forEach((item, idx) => {
    item.dataset.faqIdx = String(idx);
  });

  const faqObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const el = entry.target;
      const idx = Number(el.dataset.faqIdx || 0);
      if (entry.isIntersecting) {
        el.style.transitionDelay = el.classList.contains('accordion-item') ? `${idx * 85}ms` : '0ms';
        el.classList.add('faq-visible');
      } else {
        el.style.transitionDelay = '0ms';
        el.classList.remove('faq-visible');
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -30px 0px' });

  headingEls.forEach(el => faqObserver.observe(el));
  items.forEach(item => faqObserver.observe(item));
}

/* =========================================================
   TAMBAHAN: ANIMASI REPLAYABLE HERO, KEUNGGULAN,
   LANGGANAN & KATA MEREKA
   ========================================================= */
function initSectionReplayAnimations() {
  const registerReplay = (nodes, stagger = 85, threshold = 0.12) => {
    const list = Array.from(nodes).filter(Boolean);
    if (!list.length) return;

    list.forEach((el, idx) => {
      el.dataset.replayDelay = String(idx * stagger);
    });

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.style.transitionDelay = `${el.dataset.replayDelay || 0}ms`;
          el.classList.add('is-visible');
        } else {
          el.style.transitionDelay = '0ms';
          el.classList.remove('is-visible');
        }
      });
    }, { threshold, rootMargin: '0px 0px -25px 0px' });

    list.forEach(el => obs.observe(el));
  };

  // Hero / Tampilan Utama
  const hero = document.getElementById('beranda');
  if (hero) {
    const badge = hero.querySelector('.lg\\:col-span-6:first-child > div:first-child');
    const dot = badge?.querySelector('span:first-child');
    const title = hero.querySelector('h1');
    const desc = hero.querySelector('.lg\\:col-span-6:first-child > p');
    const ctaWrap = hero.querySelector('.flex.flex-wrap');
    const stats = hero.querySelectorAll('.grid.grid-cols-3 > div');
    const imgBox = hero.querySelector('.lg\\:col-span-6.relative > div:first-child');
    const floatingBadge = hero.querySelector('.lg\\:col-span-6.relative > div:last-child');

    if (badge) badge.classList.add('hero-replay', 'hero-from-down');
    if (dot) dot.classList.add('pulse-dot');
    if (title) title.classList.add('hero-replay', 'hero-from-left');
    if (desc) desc.classList.add('hero-replay');
    if (ctaWrap) ctaWrap.classList.add('hero-replay');
    stats.forEach(s => s.classList.add('hero-replay', 'hero-zoom'));
    if (imgBox) imgBox.classList.add('hero-replay', 'hero-from-right');
    if (floatingBadge && floatingBadge !== imgBox) {
      floatingBadge.classList.add('hero-replay', 'hero-zoom', 'float-badge');
    }

    registerReplay([badge, title, desc, ctaWrap, ...stats, imgBox, floatingBadge], 80, 0.08);
  }

  // Keunggulan
  const keunggulan = document.getElementById('keunggulan');
  if (keunggulan) {
    const heading = keunggulan.querySelector('.max-w-2xl');
    const cards = keunggulan.querySelectorAll('article');
    if (heading) heading.classList.add('keunggulan-replay');
    cards.forEach(c => c.classList.add('keunggulan-replay'));

    registerReplay([heading], 0, 0.12);
    registerReplay(cards, 110, 0.12);
  }

  // Langganan
  const langganan = document.getElementById('langganan');
  if (langganan) {
    const leftCol = langganan.querySelector('.lg\\:col-span-7');
    const rightCard = langganan.querySelector('.lg\\:col-span-5');
    const checklist = langganan.querySelectorAll('ul li');

    if (leftCol) leftCol.classList.add('langganan-replay', 'from-left');
    if (rightCard) rightCard.classList.add('langganan-replay', 'from-right');

    registerReplay([leftCol, rightCard], 120, 0.12);
    registerReplay(checklist, 90, 0.1);
  }

  // Kata Mereka (Testimoni)
  const testiSection = document.querySelector('main > section.pb-16');
  if (testiSection) {
    const heading = testiSection.querySelector('.text-center');
    const cards = testiSection.querySelectorAll('figure');

    if (heading) heading.classList.add('testi-replay');
    cards.forEach(c => c.classList.add('testi-replay'));

    registerReplay([heading], 0, 0.12);
    registerReplay(cards, 120, 0.12);
  }
}

/* =========================================================
   EVENT BINDINGS
   ========================================================= */
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    activeCategory = btn.dataset.category;
    document.querySelectorAll('.filter-btn').forEach(b => {
      const isActive = b.dataset.category === activeCategory;
      b.className = isActive
        ? 'filter-btn px-4 py-2 rounded-full text-sm font-medium bg-espresso text-cream transition-colors'
        : 'filter-btn px-4 py-2 rounded-full text-sm font-medium bg-linen text-roast hover:bg-espresso/10 transition-colors';
    });
    renderProducts();
  });
});

document.querySelectorAll('.method-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    activeMethod = btn.dataset.method;
    document.querySelectorAll('.method-btn').forEach(b => {
      const isActive = b.dataset.method === activeMethod;
      b.className = isActive
        ? 'method-btn py-2.5 px-3 rounded-xl text-sm font-semibold bg-caramel text-white transition-colors'
        : 'method-btn py-2.5 px-3 rounded-xl text-sm font-semibold bg-white/10 text-cream/85 hover:bg-white/20 transition-colors';
    });
    updateCalculator();
  });
});

document.getElementById('cup-slider')?.addEventListener('input', updateCalculator);
document.getElementById('sub-biweekly-btn')?.addEventListener('click', () => setSubscriptionPlan('biweekly'));
document.getElementById('sub-monthly-btn')?.addEventListener('click', () => setSubscriptionPlan('monthly'));
document.getElementById('sub-add-btn')?.addEventListener('click', () => {
  addToCart(SUB_PLANS[activeSubPlan]);
  openCart();
});

document.getElementById('cart-open-btn')?.addEventListener('click', openCart);
document.getElementById('cart-close-btn')?.addEventListener('click', closeCart);
document.getElementById('cart-backdrop')?.addEventListener('click', closeCart);

document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
  document.getElementById('mobile-menu')?.classList.toggle('hidden');
});
document.querySelectorAll('.mobile-nav-link').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.add('hidden');
  });
});

document.querySelectorAll('.accordion-trigger').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const item = trigger.closest('.accordion-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.accordion-item').forEach(el => el.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});

document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('newsletter-email');
  const email = (input?.value || '').trim();
  if (!email) return;
  input.value = '';
  showToast(`Email ${email} berhasil terdaftar!`);
});

document.getElementById('checkout-btn')?.addEventListener('click', () => {
  currentSubtotal = Object.values(cart).reduce((sum, i) => sum + (i.price * i.qty), 0);
  currentOrderId = generateOrderId();

  const totalEl = document.getElementById('modal-total');
  if (totalEl) totalEl.textContent = formatIDR(currentSubtotal);

  const orderIdEl = document.getElementById('modal-order-id');
  if (orderIdEl) orderIdEl.textContent = `#${currentOrderId}`;

  setCustomerNameError(false);
  renderPaymentTabs();
  renderPaymentOptions();
  updatePaymentDetails();

  closeCart();
  document.getElementById('checkout-modal')?.classList.remove('hidden');
});

document.getElementById('pay-tab-bank')?.addEventListener('click', () => {
  activePayGroup = 'bank';
  activePayId = PAYMENT_METHODS.bank[0].id;
  renderPaymentTabs();
  renderPaymentOptions();
  updatePaymentDetails();
});

document.getElementById('pay-tab-ewallet')?.addEventListener('click', () => {
  activePayGroup = 'ewallet';
  activePayId = PAYMENT_METHODS.ewallet[0].id;
  renderPaymentTabs();
  renderPaymentOptions();
  updatePaymentDetails();
});

document.getElementById('customer-name')?.addEventListener('input', (e) => {
  if (e.target.value.trim()) setCustomerNameError(false);
  updateWhatsAppLink();
});

document.getElementById('copy-total-btn')?.addEventListener('click', () => {
  copyText(String(currentSubtotal), `Nominal ${formatIDR(currentSubtotal)} disalin!`);
});

document.getElementById('copy-account-btn')?.addEventListener('click', () => {
  const selected = getSelectedPayment();
  copyText(selected.number, `Nomor ${selected.label} (${selected.number}) disalin!`);
});

document.getElementById('wa-confirm-btn')?.addEventListener('click', (e) => {
  const nameInput = document.getElementById('customer-name');
  const customerName = (nameInput?.value || '').trim();

  if (!customerName) {
    e.preventDefault();
    setCustomerNameError(true);
    nameInput?.focus();
    showToast('Harap isi Nama Pemesan terlebih dahulu!', 'error');
    return;
  }

  setCustomerNameError(false);
  updateWhatsAppLink();
});

document.getElementById('modal-close-btn')?.addEventListener('click', () => {
  document.getElementById('checkout-modal')?.classList.add('hidden');
});

document.getElementById('modal-done-btn')?.addEventListener('click', () => {
  cart = {};
  renderCart();
  const nameInput = document.getElementById('customer-name');
  if (nameInput) nameInput.value = '';
  setCustomerNameError(false);
  document.getElementById('checkout-modal')?.classList.add('hidden');
  showToast('Keranjang telah dikosongkan');
});

/* =========================================================
   INIT
   ========================================================= */
renderProducts();
renderCart();
updateCalculator();
initAnimations();
initExtraSectionAnimations();
initVisualEffects();
initFaqAnimations();
initSectionReplayAnimations();
if (window.lucide) lucide.createIcons();

/* =========================================================
   EFEK GLOBAL SELURUH HALAMAN & ANIMASI FAQ (TAMBAHAN)
   ========================================================= */
(function initGlobalEffectsAndFaq() {
  // 1. Spotlight cahaya lembut mengikuti kursor di seluruh halaman
  if (window.matchMedia('(pointer: fine)').matches && !document.getElementById('page-cursor-glow')) {
    const glow = document.createElement('div');
    glow.id = 'page-cursor-glow';
    document.body.appendChild(glow);

    window.addEventListener('mousemove', (e) => {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
      glow.classList.add('active');
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      glow.classList.remove('active');
    });
  }

  // 2. Parallax ringan pada gambar Hero saat halaman di-scroll
  const heroImg = document.querySelector('#beranda img');
  if (heroImg) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < 760) {
        heroImg.style.transform = `translateY(${y * 0.06}px) scale(${1 + y * 0.00008})`;
      }
    }, { passive: true });
  }

  // 3. Animasi replayable pada Pertanyaan Umum (#faq)
  const faq = document.getElementById('faq');
  if (!faq) return;

  const headingWrap = faq.querySelector('.text-center');
  const items = faq.querySelectorAll('.accordion-item');

  if (headingWrap) headingWrap.classList.add('faq-heading-anim');

  const targets = headingWrap ? [headingWrap, ...items] : Array.from(items);
  targets.forEach((el, idx) => {
    el.dataset.faqDelay = String(idx * 90);
  });

  const faqObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const el = entry.target;
      if (entry.isIntersecting) {
        el.style.transitionDelay = `${el.dataset.faqDelay || 0}ms`;
        el.classList.add('is-visible');
      } else {
        el.style.transitionDelay = '0ms';
        el.classList.remove('is-visible');
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -25px 0px' });

  targets.forEach(el => faqObs.observe(el));
})();

/* =========================================================
   FIX: TOMBOL "SELESAI & KOSONGKAN KERANJANG" +
   NOTIFIKASI SELESAI SETELAH KLIK TOMBOL WHATSAPP
   ========================================================= */
(function initOrderDoneFix() {
  function clearAndCloseOrder(toastMsg) {
    cart = {};
    if (typeof renderCart === 'function') renderCart();

    const badge = document.getElementById('cart-badge');
    if (badge) badge.textContent = '0';

    const nameInput = document.getElementById('customer-name');
    if (nameInput) nameInput.value = '';
    if (typeof setCustomerNameError === 'function') setCustomerNameError(false);

    const modal = document.getElementById('checkout-modal');
    if (modal) modal.classList.add('hidden');

    const doneOverlay = document.getElementById('order-done-overlay');
    if (doneOverlay) doneOverlay.remove();

    if (typeof showToast === 'function' && toastMsg) {
      showToast(toastMsg, 'success');
    }
  }

  function showOrderDoneNotice(customerName) {
    const existing = document.getElementById('order-done-overlay');
    if (existing) existing.remove();

    const orderIdText = currentOrderId ? `#${currentOrderId}` : '-';
    const totalText = typeof formatIDR === 'function' ? formatIDR(currentSubtotal || 0) : '';

    const overlay = document.createElement('div');
    overlay.id = 'order-done-overlay';
    overlay.className = 'fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm';
    overlay.innerHTML = `
      <div class="toast-enter bg-[#FAF6F1] border border-[#1E1815]/10 rounded-3xl max-w-sm w-full p-6 sm:p-7 shadow-2xl text-center space-y-4">
        <div class="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        </div>
        <div class="space-y-1.5">
          <p class="text-xs font-semibold uppercase tracking-widest text-emerald-600">Selesai</p>
          <h3 class="font-editorial text-2xl font-semibold text-[#1E1815]">Pesanan Diteruskan ke WA!</h3>
          <p class="text-sm text-[#6E625B] leading-relaxed">
            Terima kasih, <strong class="text-[#1E1815]">${customerName}</strong>! Silakan lampirkan screenshot (SS) bukti transfer di chat WhatsApp yang terbuka.
          </p>
        </div>
        <div class="bg-[#F2EAE0] rounded-2xl px-4 py-3 text-xs text-[#3B2F2A] flex items-center justify-between">
          <span>ID: <strong>${orderIdText}</strong></span>
          <span class="font-bold text-[#B56E37]">${totalText}</span>
        </div>
        <button id="order-done-close-btn" type="button"
          class="w-full py-3 rounded-full bg-[#1E1815] text-[#FAF6F1] text-sm font-semibold hover:bg-[#B56E37] transition-colors cursor-pointer">
          Selesai &amp; Kosongkan Keranjang
        </button>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('#order-done-close-btn')?.addEventListener('click', () => {
      clearAndCloseOrder('Pesanan selesai! Keranjang telah dikosongkan.');
    });

    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay) {
        clearAndCloseOrder('Pesanan selesai! Keranjang telah dikosongkan.');
      }
    });
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button, a');
    if (!btn) return;

    const text = (btn.textContent || '').trim().toLowerCase();

    if (btn.id === 'modal-done-btn' || (text.includes('selesai') && text.includes('kosongkan'))) {
      e.preventDefault();
      e.stopPropagation();
      clearAndCloseOrder('Pesanan selesai! Keranjang telah dikosongkan.');
      return;
    }

    if (btn.id === 'wa-confirm-btn' || (text.includes('bukti') && text.includes('wa'))) {
      const nameInput = document.getElementById('customer-name');
      const customerName = (nameInput?.value || '').trim();
      if (!customerName) return;

      setTimeout(() => {
        showOrderDoneNotice(customerName);
      }, 250);
    }
  }, true);
})();

/* =========================================================
   TAMBAHAN: OPTIMASI AKSES & INTERAKSI MOBILE
   ========================================================= */
(function initMobileEnhancements() {
  const header = document.querySelector('header');
  const mobileMenu = document.getElementById('mobile-menu');
  const cartDrawer = document.getElementById('cart-drawer');
  const checkoutModal = document.getElementById('checkout-modal');

  // 1. Kunci scroll background saat drawer keranjang / modal terbuka di HP
  const syncBodyScrollLock = () => {
    const isCartOpen = cartDrawer && !cartDrawer.classList.contains('translate-x-full');
    const isModalOpen = checkoutModal && !checkoutModal.classList.contains('hidden');
    const isDoneOpen = Boolean(document.getElementById('order-done-overlay'));
    document.body.style.overflow = (isCartOpen || isModalOpen || isDoneOpen) ? 'hidden' : '';
  };

  const lockObserver = new MutationObserver(syncBodyScrollLock);
  if (cartDrawer) lockObserver.observe(cartDrawer, { attributes: true, attributeFilter: ['class'] });
  if (checkoutModal) lockObserver.observe(checkoutModal, { attributes: true, attributeFilter: ['class'] });
  lockObserver.observe(document.body, { childList: true });
  syncBodyScrollLock();

  // 2. Tutup menu mobile otomatis saat mengetuk di luar header
  document.addEventListener('click', (e) => {
    if (!mobileMenu || mobileMenu.classList.contains('hidden')) return;
    if (header && !header.contains(e.target)) {
      mobileMenu.classList.add('hidden');
    }
  });

  // 3. Tutup menu mobile otomatis saat ukuran layar kembali ke desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && mobileMenu && !mobileMenu.classList.contains('hidden')) {
      mobileMenu.classList.add('hidden');
    }
  });

  // 4. Tombol Escape untuk menutup menu mobile, keranjang, atau modal pembayaran
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
      mobileMenu.classList.add('hidden');
    }
    if (checkoutModal && !checkoutModal.classList.contains('hidden')) {
      checkoutModal.classList.add('hidden');
    }
    if (cartDrawer && !cartDrawer.classList.contains('translate-x-full') && typeof closeCart === 'function') {
      closeCart();
    }
  });
})();

/* =========================================================
   TAMBAHAN: TOMBOL KERANJANG MELAYANG
   Muncul otomatis saat ada minimal 1 barang di keranjang
   ========================================================= */
(function initFloatingCartButton() {
  const badgeEl = document.getElementById('cart-badge');
  const subtotalEl = document.getElementById('cart-subtotal');
  if (!badgeEl || !subtotalEl || document.getElementById('floating-cart-btn')) return;

  const btn = document.createElement('button');
  btn.id = 'floating-cart-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Buka keranjang belanja');
  btn.innerHTML = `
    <i data-lucide="shopping-bag" class="w-4 h-4 shrink-0"></i>
    <span class="floating-cart-price">Rp0</span>
    <span class="floating-cart-count">0</span>
  `;
  document.body.appendChild(btn);
  if (window.lucide) lucide.createIcons({ nodes: [btn] });

  const countSpan = btn.querySelector('.floating-cart-count');
  const priceSpan = btn.querySelector('.floating-cart-price');

  const syncFloatingCart = () => {
    const qty = parseInt((badgeEl.textContent || '0').trim(), 10) || 0;
    countSpan.textContent = String(qty);
    priceSpan.textContent = (subtotalEl.textContent || 'Rp0').trim();
    btn.classList.toggle('show', qty > 0);
  };

  btn.addEventListener('click', () => {
    if (typeof openCart === 'function') openCart();
  });

  const observer = new MutationObserver(syncFloatingCart);
  observer.observe(badgeEl, { childList: true, characterData: true, subtree: true });
  observer.observe(subtotalEl, { childList: true, characterData: true, subtree: true });
  syncFloatingCart();
})();

/* =========================================================
   TAMBAHAN: AUTO-TUTUP TAB WA & KEMBALI KE WEBSITE
   ========================================================= */
(function initWaTabAutoClose() {
  let lastWaWindow = null;

  const closeWaTabAndFocus = () => {
    try {
      if (lastWaWindow && !lastWaWindow.closed) {
        lastWaWindow.close();
      }
    } catch (_) {}
    lastWaWindow = null;
    try { window.focus(); } catch (_) {}
  };

  document.addEventListener('click', (e) => {
    const waBtn = e.target.closest('#wa-confirm-btn');
    if (!waBtn) return;

    const nameInput = document.getElementById('customer-name');
    const customerName = (nameInput?.value || '').trim();
    if (!customerName) return;

    const waUrl = waBtn.getAttribute('href');
    if (!waUrl || waUrl === '#') return;

    // Cegah tab baru nyangkut permanen di api.whatsapp.com
    e.preventDefault();

    // Pastikan link selalu terbaru sebelum dibuka
    if (typeof updateWhatsAppLink === 'function') updateWhatsAppLink();
    const freshUrl = waBtn.getAttribute('href') || waUrl;

    // Buka tanpa noopener agar tab perantara wa.me bisa ditutup otomatis
    lastWaWindow = window.open(freshUrl, '_blank');

    if (!lastWaWindow) {
      // Fallback jika pop-up diblokir browser
      window.location.href = freshUrl;
      return;
    }

    // Tutup tab wa.me otomatis setelah aplikasi WA terpanggil
    setTimeout(closeWaTabAndFocus, 2500);
  });

  // Saat pembeli kembali ke browser, pastikan fokus langsung ke Karsa Kopi
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      closeWaTabAndFocus();
    }
  });
  window.addEventListener('focus', closeWaTabAndFocus);
})();