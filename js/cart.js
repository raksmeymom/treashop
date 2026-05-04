// =============================================
//  PlantShop — Cart Logic (with size options)
// =============================================

const Cart = (() => {
  let items = JSON.parse(localStorage.getItem("plantshop_cart") || "[]");

  const save = () =>
    localStorage.setItem("plantshop_cart", JSON.stringify(items));
  const getAll = () => items;

  const add = (productId, qty = 1, optIdx = 0) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    // Unique key = productId + option index
    const key = `${productId}-${optIdx}`;
    const existing = items.find((i) => i.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({ key, id: productId, optIdx, qty });
    }
    save();
    renderCart();
    updateCartCount();

    const opt = product.options[optIdx];
    showToast(`🌿 ${product.name} (${opt.label}) added!`);
    animateCartBtn();
  };

  const remove = (key) => {
    items = items.filter((i) => i.key !== key);
    save();
    renderCart();
    updateCartCount();
  };

  const changeQty = (key, delta) => {
    const item = items.find((i) => i.key === key);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    save();
    renderCart();
    updateCartCount();
  };

  const getTotal = () => {
    return items.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.id);
      if (!product) return sum;
      const opt = product.options[item.optIdx];
      return sum + (opt ? opt.price * item.qty : 0);
    }, 0);
  };

  const getCount = () => items.reduce((sum, i) => sum + i.qty, 0);

  const renderCart = () => {
    const container = document.getElementById("cartItems");
    const footer = document.getElementById("cartFooter");
    const totalEl = document.getElementById("cartTotal");

    if (items.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🌱</div>
          <p>Your cart is empty.<br/>Add some green to your life!</p>
        </div>`;
      if (footer) footer.style.display = "none";
      return;
    }

    if (footer) footer.style.display = "flex";

    container.innerHTML = items
      .map((item) => {
        const product = products.find((p) => p.id === item.id);
        if (!product) return "";
        const opt = product.options[item.optIdx];
        if (!opt) return "";
        const lineTotal = (opt.price * item.qty).toFixed(2);
        return `
        <div class="cart-item" data-key="${item.key}">
          <div class="cart-item-img-wrap">
            <img src="${product.image}" alt="${product.name}" class="cart-item-img" onerror="this.style.display='none'"/>
          </div>
          <div class="cart-item-info">
            <div class="cart-item-name">${product.name}</div>
            <div class="cart-item-size-tag">${opt.label}</div>
            <div class="cart-item-price">$${lineTotal}</div>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="Cart.changeQty('${item.key}', -1)">−</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" onclick="Cart.changeQty('${item.key}', 1)">+</button>
            <button class="remove-item" onclick="Cart.remove('${item.key}')" title="Remove">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </div>`;
      })
      .join("");

    if (totalEl) totalEl.textContent = `$${getTotal().toFixed(2)}`;
  };

  const updateCartCount = () => {
    const el = document.getElementById("cartCount");
    if (!el) return;
    const count = getCount();
    el.textContent = count;
    el.classList.toggle("visible", count > 0);
  };

  const animateCartBtn = () => {
    const btn = document.getElementById("cartBtn");
    if (!btn) return;
    const count = btn.querySelector(".cart-count");
    if (count) {
      count.classList.remove("bounce");
      void count.offsetWidth;
      count.classList.add("bounce");
    }
  };

  const init = () => {
    renderCart();
    updateCartCount();
  };

  return {
    add,
    remove,
    changeQty,
    getAll,
    getTotal,
    getCount,
    renderCart,
    updateCartCount,
    init,
  };
})();
