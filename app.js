// W-A_Store - Main Application Logic

// Sample Products (Templates)
const products = [
  {
    id: 1,
    name: { ar: "متجر إلكتروني عصري", en: "Modern E-commerce Store", fr: "Boutique E-commerce Moderne", de: "Moderner Online-Shop", es: "Tienda E-commerce Moderna", tr: "Modern E-ticaret Mağazası" },
    desc: { ar: "متجر كامل مع سلة ودفع ولوحة تحكم", en: "Full store with cart, payment & admin panel", fr: "Boutique complète avec panier et admin", de: "Vollständiger Shop mit Warenkorb & Admin", es: "Tienda completa con carrito y panel", tr: "Sepet, ödeme ve yönetim panelli mağaza" },
    price: 299,
    category: "ecommerce",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop",
    demo: "#"
  },
  {
    id: 2,
    name: { ar: "موقع شركة احترافي", en: "Professional Business Website", fr: "Site d'entreprise professionnel", de: "Professionelle Unternehmenswebsite", es: "Sitio web empresarial profesional", tr: "Profesyonel Şirket Sitesi" },
    desc: { ar: "تصميم كلاسيكي أنيق للشركات والخدمات", en: "Elegant classic design for companies & services", fr: "Design classique élégant pour entreprises", de: "Elegantes klassisches Design für Unternehmen", es: "Diseño clásico elegante para empresas", tr: "Şirketler için zarif klasik tasarım" },
    price: 199,
    category: "business",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop",
    demo: "#"
  },
  {
    id: 3,
    name: { ar: "مدونة شخصية فاخرة", en: "Luxury Personal Blog", fr: "Blog personnel de luxe", de: "Luxuriöser persönlicher Blog", es: "Blog personal de lujo", tr: "Lüks Kişisel Blog" },
    desc: { ar: "مدونة أنيقة مع نظام مقالات وتصنيفات", en: "Elegant blog with posts system & categories", fr: "Blog élégant avec système d'articles", de: "Eleganter Blog mit Beitragssystem", es: "Blog elegante con sistema de artículos", tr: "Yazı sistemi ve kategorilerle zarif blog" },
    price: 149,
    category: "blog",
    image: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&h=400&fit=crop",
    demo: "#"
  },
  {
    id: 4,
    name: { ar: "معرض أعمال للمصورين", en: "Photographer Portfolio", fr: "Portfolio photographe", de: "Fotografen-Portfolio", es: "Portafolio de fotógrafo", tr: "Fotoğrafçı Portföyü" },
    desc: { ar: "معرض صور تفاعلي مع فلترة وتصميم مميز", en: "Interactive gallery with filters & unique design", fr: "Galerie interactive avec filtres", de: "Interaktive Galerie mit Filtern", es: "Galería interactiva con filtros", tr: "Filtreli etkileşimli galeri" },
    price: 179,
    category: "portfolio",
    image: "https://images.unsplash.com/photo-1452587921244-643ea43e9900?w=600&h=400&fit=crop",
    demo: "#"
  },
  {
    id: 5,
    name: { ar: "صفحة هبوط للمنتجات", en: "Product Landing Page", fr: "Page d'atterrissage produit", de: "Produkt-Landingpage", es: "Página de aterrizaje de producto", tr: "Ürün Açılış Sayfası" },
    desc: { ar: "صفحة هبوط عالية التحويل مع نموذج طلب", en: "High-converting landing page with order form", fr: "Page à fort taux de conversion", de: "Hochkonvertierende Landingpage", es: "Página de alto rendimiento", tr: "Yüksek dönüşümlü açılış sayfası" },
    price: 99,
    category: "landing",
    image: "https://images.unsplash.com/photo-1467232004584-a241c7c342b2?w=600&h=400&fit=crop",
    demo: "#"
  },
  {
    id: 6,
    name: { ar: "متجر أزياء متكامل", en: "Fashion E-commerce", fr: "E-commerce mode", de: "Mode-Online-Shop", es: "E-commerce de moda", tr: "Moda E-ticaret" },
    desc: { ar: "متجر أزياء مع فلترة مقاسات وألوان ونظام تقييم", en: "Fashion store with size/color filters & reviews", fr: "Boutique mode avec filtres taille/couleur", de: "Mode-Shop mit Größen- und Farbfiltern", es: "Tienda de moda con filtros", tr: "Beden/renk filtreli moda mağazası" },
    price: 349,
    category: "ecommerce",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=400&fit=crop",
    demo: "#"
  },
  {
    id: 7,
    name: { ar: "موقع مطعم وحجوزات", en: "Restaurant & Booking Site", fr: "Site restaurant et réservation", de: "Restaurant- und Buchungsseite", es: "Sitio de restaurante y reservas", tr: "Restoran ve Rezervasyon Sitesi" },
    desc: { ar: "قائمة طعام تفاعلية + نظام حجوزات طاولات", en: "Interactive menu + table booking system", fr: "Menu interactif + réservation de tables", de: "Interaktives Menü + Tischreservierung", es: "Menú interactivo + reservas", tr: "Etkileşimli menü + masa rezervasyonu" },
    price: 229,
    category: "business",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop",
    demo: "#"
  },
  {
    id: 8,
    name: { ar: "منصة دورات أونلاين", en: "Online Courses Platform", fr: "Plateforme de cours en ligne", de: "Online-Kursplattform", es: "Plataforma de cursos online", tr: "Online Kurs Platformu" },
    desc: { ar: "منصة تعليمية مع فيديوهات وتقدم طلاب", en: "Learning platform with videos & student progress", fr: "Plateforme d'apprentissage avec vidéos", de: "Lernplattform mit Videos & Fortschritt", es: "Plataforma de aprendizaje con videos", tr: "Videolu öğrenme platformu" },
    price: 399,
    category: "business",
    image: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=600&h=400&fit=crop",
    demo: "#"
  }
];

// Cart state
let cart = JSON.parse(localStorage.getItem('wa_cart') || '[]');
let currentCategory = 'all';
let searchQuery = '';

// Render products
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const noResults = document.getElementById('noResults');
  if (!grid) return;

  const t = translations[currentLang] || translations.ar;

  let filtered = products.filter(p => {
    const matchCat = currentCategory === 'all' || p.category === currentCategory;
    const name = p.name[currentLang] || p.name.en || p.name.ar;
    const desc = p.desc[currentLang] || p.desc.en || p.desc.ar;
    const matchSearch = !searchQuery || 
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '';
    noResults.classList.remove('hidden');
    return;
  }
  noResults.classList.add('hidden');

  grid.innerHTML = filtered.map(p => {
    const name = p.name[currentLang] || p.name.en || p.name.ar;
    const desc = p.desc[currentLang] || p.desc.en || p.desc.ar;
    const inCart = cart.some(item => item.id === p.id);

    return `
      <div class="product-card bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
        <div class="relative h-48 overflow-hidden bg-slate-100">
          <img src="${p.image}" alt="${name}" class="w-full h-full object-cover transition duration-500 hover:scale-105" loading="lazy" />
          <span class="absolute top-3 left-3 bg-primary-700 text-white text-xs font-bold px-3 py-1 rounded-full">
            ${t.price_from} ${p.price}${t.currency}
          </span>
        </div>
        <div class="p-5">
          <h3 class="text-lg font-bold text-slate-900 mb-2">${name}</h3>
          <p class="text-slate-600 text-sm mb-4 line-clamp-2">${desc}</p>
          <div class="flex gap-2">
            <button onclick="addToCart(${p.id})" 
              class="flex-1 py-2.5 rounded-xl font-medium text-sm transition ${inCart ? 'bg-green-100 text-green-700' : 'bg-primary-700 hover:bg-primary-800 text-white'}">
              ${inCart ? t.in_cart : t.add_to_cart}
            </button>
            <a href="${p.demo}" target="_blank" class="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition">
              ${t.view_demo}
            </a>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Cart functions
function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  if (!cart.some(item => item.id === id)) {
    cart.push({ id: product.id, price: product.price });
    localStorage.setItem('wa_cart', JSON.stringify(cart));
    updateCartUI();
    renderProducts();
  }
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  localStorage.setItem('wa_cart', JSON.stringify(cart));
  updateCartUI();
  renderProducts();
  renderCart();
}

function updateCartUI() {
  const countEl = document.getElementById('cartCount');
  if (countEl) {
    if (cart.length > 0) {
      countEl.textContent = cart.length;
      countEl.classList.remove('hidden');
    } else {
      countEl.classList.add('hidden');
    }
  }
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  if (!container) return;

  const t = translations[currentLang] || translations.ar;

  if (cart.length === 0) {
    container.innerHTML = `<p class="text-center text-slate-500 py-10">${t.empty_cart}</p>`;
    totalEl.textContent = '$0';
    return;
  }

  let total = 0;
  container.innerHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return '';
    total += product.price;
    const name = product.name[currentLang] || product.name.en || product.name.ar;
    return `
      <div class="flex gap-3 items-center border-b border-slate-100 pb-4">
        <img src="${product.image}" alt="${name}" class="w-16 h-16 object-cover rounded-lg" />
        <div class="flex-1">
          <h4 class="font-medium text-sm">${name}</h4>
          <p class="text-primary-700 font-bold">${product.price}$</p>
        </div>
        <button onclick="removeFromCart(${product.id})" class="text-red-500 hover:text-red-700 text-sm font-medium">
          ${t.remove}
        </button>
      </div>
    `;
  }).join('');

  totalEl.textContent = `$${total}`;
}

// Category filter
function setupCategories() {
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.cat;
      renderProducts();
    });
  });
}

// Search
function setupSearch() {
  const input = document.getElementById('searchInput');
  const btn = document.getElementById('searchBtn');
  
  const doSearch = () => {
    searchQuery = input.value.trim();
    renderProducts();
  };

  if (btn) btn.addEventListener('click', doSearch);
  if (input) {
    input.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') doSearch();
      // Live search
      searchQuery = input.value.trim();
      renderProducts();
    });
  }
}

// Cart sidebar
function setupCart() {
  const cartBtn = document.getElementById('cartBtn');
  const closeBtn = document.getElementById('closeCart');
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  const checkoutBtn = document.getElementById('checkoutBtn');

  const openCart = () => {
    renderCart();
    sidebar.classList.remove('translate-x-full');
    overlay.classList.remove('hidden');
  };

  const closeCart = () => {
    sidebar.classList.add('translate-x-full');
    overlay.classList.add('hidden');
  };

  if (cartBtn) cartBtn.addEventListener('click', openCart);
  if (closeBtn) closeBtn.addEventListener('click', closeCart);
  if (overlay) overlay.addEventListener('click', closeCart);

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (cart.length === 0) return;
      
      const names = cart.map(item => {
        const p = products.find(pr => pr.id === item.id);
        return p ? (p.name[currentLang] || p.name.en) : '';
      }).join('\n- ');
      
      const total = cart.reduce((sum, item) => sum + item.price, 0);
      const message = encodeURIComponent(
        `مرحباً، أريد طلب القوالب التالية من W-A_Store:\n\n- ${names}\n\nالمجموع: $${total}`
      );
      
      // Open WhatsApp
      window.open(`https://wa.me/963934904680?text=${message}`, '_blank');
    });
  }
}

// ==================== AUTH SYSTEM ====================

function getUsers() {
  return JSON.parse(localStorage.getItem('wa_users') || '[]');
}

function saveUsers(users) {
  localStorage.setItem('wa_users', JSON.stringify(users));
}

function getCurrentUser() {
  const raw = localStorage.getItem('wa_current_user');
  return raw ? JSON.parse(raw) : null;
}

function setCurrentUser(user) {
  if (user) {
    localStorage.setItem('wa_current_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('wa_current_user');
  }
}

function updateAuthUI() {
  const user = getCurrentUser();
  const guestButtons = document.getElementById('guestButtons');
  const userMenu = document.getElementById('userMenu');

  if (user) {
    if (guestButtons) guestButtons.classList.add('hidden');
    if (userMenu) userMenu.classList.remove('hidden');
    
    const avatar = document.getElementById('userAvatar');
    const nameDisplay = document.getElementById('userNameDisplay');
    const dropName = document.getElementById('dropdownUserName');
    const dropEmail = document.getElementById('dropdownUserEmail');
    
    if (avatar) avatar.textContent = (user.name || 'U').charAt(0).toUpperCase();
    if (nameDisplay) nameDisplay.textContent = user.name;
    if (dropName) dropName.textContent = user.name;
    if (dropEmail) dropEmail.textContent = user.email;
  } else {
    if (guestButtons) guestButtons.classList.remove('hidden');
    if (userMenu) userMenu.classList.add('hidden');
  }
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('hidden');
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add('hidden');
}

function setupAuth() {
  // Open buttons
  document.getElementById('openLoginBtn')?.addEventListener('click', () => openModal('loginModal'));
  document.getElementById('openRegisterBtn')?.addEventListener('click', () => openModal('registerModal'));

  // Close buttons
  document.getElementById('closeLoginBtn')?.addEventListener('click', () => closeModal('loginModal'));
  document.getElementById('closeRegisterBtn')?.addEventListener('click', () => closeModal('registerModal'));
  document.getElementById('loginOverlay')?.addEventListener('click', () => closeModal('loginModal'));
  document.getElementById('registerOverlay')?.addEventListener('click', () => closeModal('registerModal'));

  // Switch between modals
  document.getElementById('switchToRegister')?.addEventListener('click', () => {
    closeModal('loginModal');
    openModal('registerModal');
  });
  document.getElementById('switchToLogin')?.addEventListener('click', () => {
    closeModal('registerModal');
    openModal('loginModal');
  });

  // User dropdown toggle
  document.getElementById('userMenuBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('userDropdown')?.classList.toggle('hidden');
  });
  document.addEventListener('click', () => {
    document.getElementById('userDropdown')?.classList.add('hidden');
  });

  // Logout
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    setCurrentUser(null);
    updateAuthUI();
    document.getElementById('userDropdown')?.classList.add('hidden');
  });

  // Login form
  document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    const errorEl = document.getElementById('loginError');
    const t = translations[currentLang] || translations.ar;

    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      setCurrentUser({ name: user.name, email: user.email });
      updateAuthUI();
      closeModal('loginModal');
      document.getElementById('loginForm').reset();
      errorEl.classList.add('hidden');
    } else {
      errorEl.textContent = t.login_error || 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
      errorEl.classList.remove('hidden');
    }
  });

  // Register form
  document.getElementById('registerForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim().toLowerCase();
    const password = document.getElementById('registerPassword').value;
    const confirm = document.getElementById('registerPasswordConfirm').value;
    const errorEl = document.getElementById('registerError');
    const t = translations[currentLang] || translations.ar;

    if (password !== confirm) {
      errorEl.textContent = t.register_error_password || 'كلمتا المرور غير متطابقتين';
      errorEl.classList.remove('hidden');
      return;
    }

    const users = getUsers();
    if (users.some(u => u.email === email)) {
      errorEl.textContent = t.register_error_exists || 'هذا البريد مسجل مسبقًا';
      errorEl.classList.remove('hidden');
      return;
    }

    users.push({ name, email, password, createdAt: new Date().toISOString() });
    saveUsers(users);
    setCurrentUser({ name, email });
    updateAuthUI();
    closeModal('registerModal');
    document.getElementById('registerForm').reset();
    errorEl.classList.add('hidden');
  });

  // Initial UI state
  updateAuthUI();
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartUI();
  setupCategories();
  setupSearch();
  setupCart();
  setupAuth();
});
