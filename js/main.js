// =============================================
//  PlantShop — Main JS
// =============================================

document.addEventListener("DOMContentLoaded", () => {
  /* ─── Init ─── */
  Cart.init();
  renderProducts("all");
  initNavbar();
  initCart();
  initModal();
  initFilters();
  initScrollReveal();
  initSmoothScroll();
  initContactForm();
  initRipples();
  document.body.classList.add("page-loaded");

  /* ─────────────────────────────────────────
     RENDER PRODUCTS
  ───────────────────────────────────────── */
  function renderProducts(filter) {
    const grid = document.getElementById("productGrid");
    const filtered =
      filter === "all"
        ? products
        : products.filter((p) => p.category === filter);

    grid.innerHTML = filtered
      .map((p, i) => {
        const defaultOpt = p.options[0];
        return `
      <div class="product-card" data-category="${p.category}" data-id="${p.id}"
           style="animation-delay:${i * 0.06}s">
        <div class="product-img-wrap" onclick="openProductModal(${p.id})">
          ${p.badge ? `<span class="product-badge ${p.badgeClass}">${p.badge}</span>` : ""}
          <img class="product-img" src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"/>
          <div class="product-img-fallback" style="display:none">🌿</div>
          <button class="product-wishlist" onclick="toggleWishlist(event, this)" aria-label="Wishlist">
            <i class="far fa-heart"></i>
          </button>
        </div>
        <div class="product-info">
          <div class="product-category">${p.categoryLabel}</div>
          <div class="product-name" onclick="openProductModal(${p.id})" style="cursor:pointer">${p.name}</div>
          <div class="product-desc">${p.description.substring(0, 72)}…</div>
          <div class="product-rating">
            ${starRating(p.rating)}
            <span>(${p.reviews})</span>
          </div>

          <!-- SIZE OPTION PILLS -->
          <div class="size-options" id="opts-${p.id}">
            ${p.options
              .map(
                (opt, idx) => `
              <button class="size-pill ${idx === 0 ? "active" : ""}"
                data-pid="${p.id}" data-idx="${idx}"
                onclick="selectSize(event, ${p.id}, ${idx})">
                ${opt.label}
              </button>`,
              )
              .join("")}
          </div>

          <div class="product-footer">
            <div class="product-price" id="price-${p.id}">
              ${defaultOpt.oldPrice ? `<span class="old-price">$${defaultOpt.oldPrice.toFixed(2)}</span>` : ""}
              $${defaultOpt.price.toFixed(2)}
            </div>
            <button class="add-to-cart-btn" onclick="addToCart(event, ${p.id})" aria-label="Add to cart">
              <i class="fas fa-plus"></i>
            </button>
          </div>
        </div>
      </div>`;
      })
      .join("");

    grid.classList.add("reveal-grid");
    setTimeout(() => grid.classList.add("visible"), 50);
  }

  function starRating(r) {
    return Array.from(
      { length: 5 },
      (_, i) =>
        `<i class="${i < Math.floor(r) ? "fas" : i < r ? "fas fa-star-half-alt" : "far"} fa-star"></i>`,
    ).join("");
  }

  /* ─────────────────────────────────────────
     SIZE OPTION SELECTION (on card)
  ───────────────────────────────────────── */
  // Track selected option index per product
  const selectedOptions = {};

  window.selectSize = (e, pid, idx) => {
    e.stopPropagation();
    selectedOptions[pid] = idx;

    // Update pill active state
    const pills = document.querySelectorAll(`#opts-${pid} .size-pill`);
    pills.forEach((p) => p.classList.remove("active"));
    pills[idx].classList.add("active");

    // Update price display
    const product = products.find((p) => p.id === pid);
    const opt = product.options[idx];
    const priceEl = document.getElementById(`price-${pid}`);
    if (priceEl) {
      priceEl.innerHTML = `
        ${opt.oldPrice ? `<span class="old-price">$${opt.oldPrice.toFixed(2)}</span>` : ""}
        $${opt.price.toFixed(2)}`;
    }
  };

  /* ─────────────────────────────────────────
     FILTERS
  ───────────────────────────────────────── */
  function initFilters() {
    const btns = document.querySelectorAll(".filter-btn");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        btns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderProducts(btn.dataset.filter);
      });
    });
  }

  /* ─────────────────────────────────────────
     ADD TO CART (from card — uses selected option)
  ───────────────────────────────────────── */
  window.addToCart = (e, pid) => {
    e.stopPropagation();
    const optIdx =
      selectedOptions[pid] !== undefined ? selectedOptions[pid] : 0;
    Cart.add(pid, 1, optIdx);
  };

  /* ─────────────────────────────────────────
     WISHLIST TOGGLE
  ───────────────────────────────────────── */
  window.toggleWishlist = (e, btn) => {
    e.stopPropagation();
    const isActive = btn.classList.toggle("active");
    btn.innerHTML = isActive
      ? '<i class="fas fa-heart"></i>'
      : '<i class="far fa-heart"></i>';
    showToast(isActive ? "❤️ Added to wishlist" : "💔 Removed from wishlist");
  };

  /* ─────────────────────────────────────────
     NAVBAR
  ───────────────────────────────────────── */
  function initNavbar() {
    const navbar = document.getElementById("navbar");
    const hamburger = document.getElementById("hamburger");
    const navLinks = document.getElementById("navLinks");
    const links = navLinks.querySelectorAll(".nav-link");

    window.addEventListener("scroll", () => {
      navbar.classList.toggle("scrolled", window.scrollY > 20);
      updateActiveLink();
    });

    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("open");
      navLinks.classList.toggle("open");
    });

    links.forEach((link) => {
      link.addEventListener("click", () => {
        hamburger.classList.remove("open");
        navLinks.classList.remove("open");
      });
    });
  }

  function updateActiveLink() {
    const sections = ["hero", "about", "shop", "contact"];
    const scrollY = window.scrollY + 120;
    let current = "hero";
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollY) current = id;
    });
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${current}`,
      );
    });
  }

  /* ─────────────────────────────────────────
     SMOOTH SCROLL
  ───────────────────────────────────────── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const href = a.getAttribute("href");
        if (href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        const navH = document.getElementById("navbar").offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top, behavior: "smooth" });
      });
    });
  }

  /* ─────────────────────────────────────────
     CART SIDEBAR
  ───────────────────────────────────────── */
  function initCart() {
    const cartBtn = document.getElementById("cartBtn");
    const closeCart = document.getElementById("closeCart");
    const overlay = document.getElementById("cartOverlay");
    const sidebar = document.getElementById("cartSidebar");

    const openCart = () => {
      sidebar.classList.add("open");
      overlay.classList.add("active");
      document.body.style.overflow = "hidden";
    };
    const closeCartFn = () => {
      sidebar.classList.remove("open");
      overlay.classList.remove("active");
      document.body.style.overflow = "";
    };

    cartBtn.addEventListener("click", openCart);
    closeCart.addEventListener("click", closeCartFn);
    overlay.addEventListener("click", closeCartFn);

    document.querySelector(".checkout-btn")?.addEventListener("click", () => {
      showToast("🛒 Checkout coming soon!");
    });
  }

  /* ─────────────────────────────────────────
     PRODUCT DETAIL MODAL
  ───────────────────────────────────────── */
  function initModal() {
    const overlay = document.getElementById("modalOverlay");
    const closeBtn = document.getElementById("modalClose");

    const closeModal = () => {
      overlay.classList.remove("active");
      document.body.style.overflow = "";
    };

    closeBtn.addEventListener("click", closeModal);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  window.openProductModal = (id) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;

    const overlay = document.getElementById("modalOverlay");
    const content = document.getElementById("modalContent");

    let modalQty = 1;
    let modalOptIdx =
      selectedOptions[id] !== undefined ? selectedOptions[id] : 0;

    const render = () => {
      const opt = product.options[modalOptIdx];
      content.innerHTML = `
        <div class="modal-hero">
          <img src="${product.image}" alt="${product.name}" class="modal-hero-img" onerror="this.style.display='none'"/>
        </div>
        <div class="modal-body">
          <div class="modal-meta">
            <span class="modal-category">${product.categoryLabel}</span>
            <span class="modal-rating">
              ${starRating(product.rating)}
              <span style="color:var(--text-muted);font-size:0.8rem;margin-left:6px">
                ${product.rating} (${product.reviews} reviews)
              </span>
            </span>
          </div>
          <h2 class="modal-name">${product.name}</h2>
          <p class="modal-desc">${product.description}</p>

          <!-- SIZE OPTIONS IN MODAL -->
          <div class="modal-size-section">
            <label class="modal-size-label">Choose Size / Pack</label>
            <div class="modal-size-options">
              ${product.options
                .map(
                  (o, idx) => `
                <button class="modal-size-pill ${idx === modalOptIdx ? "active" : ""}"
                  data-modal-idx="${idx}">
                  <span class="modal-pill-label">${o.label}</span>
                  <span class="modal-pill-price">$${o.price.toFixed(2)}</span>
                </button>`,
                )
                .join("")}
            </div>
          </div>

          <div class="modal-details">
            <div class="modal-detail-item">
              <label>Origin</label>
              <strong>${product.origin}</strong>
            </div>
            <div class="modal-detail-item">
              <label>Best Before</label>
              <strong>${product.shelf}</strong>
            </div>
            <div class="modal-detail-item">
              <label>Nutrition</label>
              <strong>${product.nutrition}</strong>
            </div>
            <div class="modal-detail-item">
              <label>Selected Size</label>
              <strong id="selectedSizeLabel">${opt.label}</strong>
            </div>
          </div>

          <div class="modal-purchase">
            <div class="modal-price-wrap">
              ${opt.oldPrice ? `<div class="modal-old-price">Was $${opt.oldPrice.toFixed(2)}</div>` : "<div></div>"}
              <div class="modal-price" id="modalTotalPrice">$${(opt.price * modalQty).toFixed(2)}</div>
            </div>
            <div class="modal-qty-controls">
              <button class="modal-qty-btn" id="modalMinus">−</button>
              <span class="modal-qty" id="modalQtyDisplay">${modalQty}</span>
              <button class="modal-qty-btn" id="modalPlus">+</button>
            </div>
            <button class="btn btn-primary" id="modalAddCart">
              <i class="fas fa-shopping-basket"></i> Add to Cart
            </button>
          </div>
        </div>`;

      // Size pill clicks
      content.querySelectorAll(".modal-size-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          modalOptIdx = parseInt(pill.dataset.modalIdx);
          selectedOptions[id] = modalOptIdx; // sync back to card
          render();
        });
      });

      // Qty
      content.querySelector("#modalMinus").addEventListener("click", () => {
        if (modalQty > 1) {
          modalQty--;
          render();
        }
      });
      content.querySelector("#modalPlus").addEventListener("click", () => {
        modalQty++;
        render();
      });

      // Add to cart
      content.querySelector("#modalAddCart").addEventListener("click", () => {
        Cart.add(id, modalQty, modalOptIdx);
        overlay.classList.remove("active");
        document.body.style.overflow = "";
      });
    };

    render();
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
  };

  /* ─────────────────────────────────────────
     SCROLL REVEAL
  ───────────────────────────────────────── */
  function initScrollReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.12 },
    );

    document
      .querySelectorAll(".reveal, .reveal-grid")
      .forEach((el) => observer.observe(el));
    document
      .querySelectorAll(".about-grid, .contact-inner, .section-header")
      .forEach((el) => {
        el.classList.add("reveal");
        observer.observe(el);
      });
  }

  /* ─────────────────────────────────────────
     CONTACT FORM
  ───────────────────────────────────────── */
  function initContactForm() {
    document.getElementById("contactForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("✅ Message sent! We'll be in touch soon.");
      e.target.reset();
    });
  }

  /* ─────────────────────────────────────────
     TOAST
  ───────────────────────────────────────── */
  window.showToast = (msg) => {
    const existing = document.querySelector(".toast");
    if (existing) existing.remove();
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span class="toast-icon">🌿</span><span>${msg}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.classList.add("out");
      toast.addEventListener("animationend", () => toast.remove());
    }, 2800);
  };

  /* ─────────────────────────────────────────
     RIPPLE EFFECT
  ───────────────────────────────────────── */
  function initRipples() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn");
      if (!btn) return;
      const ripple = document.createElement("span");
      ripple.className = "ripple-effect";
      const rect = btn.getBoundingClientRect();
      ripple.style.left = `${e.clientX - rect.left - 5}px`;
      ripple.style.top = `${e.clientY - rect.top - 5}px`;
      btn.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove());
    });
  }
});
