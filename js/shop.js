document.addEventListener("DOMContentLoaded", () => {
  const products = [
    {
      id: "mug",
      name: "Koob shaah dhoobo ah",
      category: "Guriga",
      price: 850,
      oldPrice: 1100,
      tag: "Caan ah",
      description: "Koob qurux badan oo maalin kasta la isticmaalo.",
      image:
        "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "tote",
      name: "Boorsada maalinlaha",
      category: "Agabka",
      price: 1450,
      tag: "Cusub",
      description: "Boorsad fudud oo ku habboon wax kasta.",
      image:
        "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "bottle",
      name: "Dhalo biyo bir ah",
      category: "Agabka",
      price: 1200,
      tag: "Eco",
      description: "Biyahaaga qabow ku hay maalinta oo dhan.",
      image:
        "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "lamp",
      name: "Laydh miis yar",
      category: "Guriga",
      price: 2400,
      tag: "Doorasho",
      description: "Iftiin diirran oo miiskaaga qurxinaya.",
      image:
        "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "notebook",
      name: "Buug qoraal dabiici ah",
      category: "Qoraal",
      price: 650,
      tag: "Fudud",
      description: "Bogag tayo leh oo loogu talagalay fikradahaaga.",
      image:
        "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "headphones",
      name: "Sameecado wireless",
      category: "Tiknoolajiyad",
      price: 3200,
      tag: "Caan ah",
      description: "Cod nadiif ah iyo raaxo maalinta oo dhan.",
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "watch",
      name: "Saacad maalinle ah",
      category: "Agabka",
      price: 2800,
      tag: "Cusub",
      description: "Naqshad fudud oo ku habboon maalin kasta.",
      image:
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "plant",
      name: "Geed qurxin yar",
      category: "Guriga",
      price: 950,
      tag: "Dabiici",
      description: "Taabasho cagaaran oo gurigaaga qurxinaysa.",
      image:
        "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80",
    },
  ];
  const productGrid = document.getElementById("product-grid");
  const categoryList = document.getElementById("category-list");
  const searchInput = document.getElementById("product-search");
  const sortSelect = document.getElementById("sort-products");
  const emptyProducts = document.getElementById("empty-products");
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("overlay");
  const cartItems = document.getElementById("cart-items");
  const cartEmpty = document.getElementById("cart-empty");
  const cartBottom = document.getElementById("cart-bottom");
  const toast = document.getElementById("toast-message");
  const checkoutBackdrop = document.getElementById("checkout-backdrop");
  let selectedCategory = "Dhammaan";
  let toastTimer;
  let cart = readCart();

  function readCart() {
    try {
      const stored = JSON.parse(localStorage.getItem("dukaanyar_cart") || "[]");
      if (!Array.isArray(stored)) return [];
      return stored
        .filter(
          (item) =>
            products.some((product) => product.id === item.id) &&
            Number.isInteger(item.qty) &&
            item.qty > 0,
        )
        .map((item) => ({ id: item.id, qty: Math.min(item.qty, 99) }));
    } catch {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem("dukaanyar_cart", JSON.stringify(cart));
  }

  function money(amount) {
    return `KSh ${Number(amount).toLocaleString("en-KE")}`;
  }

  function escapeHTML(value) {
    return String(value).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  }

  function renderCategories() {
    const categories = [
      "Dhammaan",
      ...new Set(products.map((product) => product.category)),
    ];
    categoryList.innerHTML = categories
      .map(
        (category) =>
          `<button class="category-chip ${category === selectedCategory ? "active" : ""}" type="button" data-category="${escapeHTML(category)}" aria-pressed="${category === selectedCategory}">${escapeHTML(category)}</button>`,
      )
      .join("");
  }

  function renderProducts() {
    const query = searchInput.value.trim().toLocaleLowerCase("so");
    let visibleProducts = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "Dhammaan" ||
        product.category === selectedCategory;
      const matchesQuery =
        `${product.name} ${product.category} ${product.description}`
          .toLocaleLowerCase("so")
          .includes(query);
      return matchesCategory && matchesQuery;
    });
    if (sortSelect.value === "low")
      visibleProducts = [...visibleProducts].sort((a, b) => a.price - b.price);
    if (sortSelect.value === "high")
      visibleProducts = [...visibleProducts].sort((a, b) => b.price - a.price);

    productGrid.innerHTML = visibleProducts
      .map(
        (product) => `
      <article class="product-card">
        <div class="product-photo"><img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy"><span class="product-tag">${escapeHTML(product.tag)}</span></div>
        <div class="product-info"><span class="product-category">${escapeHTML(product.category)}</span><h3>${escapeHTML(product.name)}</h3><p>${escapeHTML(product.description)}</p>
          <div class="product-buy"><span class="product-price">${money(product.price)}</span><button class="add-button" type="button" data-add="${escapeHTML(product.id)}" aria-label="Ku dar ${escapeHTML(product.name)} gaariga"><i class="bi bi-plus-lg"></i></button></div>
        </div>
      </article>`,
      )
      .join("");
    emptyProducts.hidden = visibleProducts.length > 0;
  }

  function cartDetails() {
    return cart
      .map((item) => ({
        ...item,
        product: products.find((product) => product.id === item.id),
      }))
      .filter((item) => item.product);
  }

  function renderCart() {
    const details = cartDetails();
    const count = details.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = details.reduce(
      (sum, item) => sum + item.product.price * item.qty,
      0,
    );
    const delivery = subtotal === 0 || subtotal >= 5000 ? 0 : 300;
    document.getElementById("cart-count").textContent = count;
    document.getElementById("subtotal").textContent = money(subtotal);
    document.getElementById("delivery").textContent =
      delivery === 0 ? (subtotal ? "Bilaash" : money(0)) : money(delivery);
    document.getElementById("total").textContent = money(subtotal + delivery);
    document.getElementById("checkout-total").textContent = money(
      subtotal + delivery,
    );
    cartEmpty.hidden = count > 0;
    cartBottom.hidden = count === 0;
    cartItems.innerHTML = details
      .map(
        (item) => `
      <div class="cart-row">
        <img src="${escapeHTML(item.product.image)}" alt="">
        <div class="cart-product"><h3>${escapeHTML(item.product.name)}</h3><small>${money(item.product.price)} midkiiba</small>
          <div class="qty-controls"><button type="button" data-qty="${item.id}" data-change="-1" aria-label="Ka jar hal ${escapeHTML(item.product.name)}">−</button><span>${item.qty}</span><button type="button" data-qty="${item.id}" data-change="1" aria-label="Ku dar hal ${escapeHTML(item.product.name)}">+</button></div>
        </div><div class="cart-line-total">${money(item.product.price * item.qty)}<button class="remove-item" type="button" data-remove="${item.id}">Ka saar</button></div>
      </div>`,
      )
      .join("");
    const remaining = Math.max(0, 5000 - subtotal);
    document.getElementById("shipping-note").textContent =
      subtotal >= 5000
        ? "Hambalyo! Gaarsiintaadu waa bilaash."
        : `Ku dar ${money(remaining)} si aad u hesho gaarsiin bilaash ah.`;
  }

  function showToast(text) {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2100);
  }

  function openCart() {
    drawer.classList.add("open");
    overlay.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
    document.getElementById("close-cart").focus();
  }

  function closeCart() {
    drawer.classList.remove("open");
    overlay.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");
  }

  categoryList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    selectedCategory = button.dataset.category;
    renderCategories();
    renderProducts();
  });
  searchInput.addEventListener("input", renderProducts);
  sortSelect.addEventListener("change", renderProducts);
  productGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (!button) return;
    const existing = cart.find((item) => item.id === button.dataset.add);
    if (existing) existing.qty = Math.min(existing.qty + 1, 99);
    else cart.push({ id: button.dataset.add, qty: 1 });
    saveCart();
    renderCart();
    showToast("Alaabta gaariga ayaa lagu daray");
  });
  cartItems.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove]");
    if (removeButton)
      cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
    const quantityButton = event.target.closest("[data-qty]");
    if (quantityButton) {
      const item = cart.find(
        (entry) => entry.id === quantityButton.dataset.qty,
      );
      if (item) {
        item.qty += Number(quantityButton.dataset.change);
        if (item.qty <= 0) cart = cart.filter((entry) => entry.id !== item.id);
        item.qty = Math.min(item.qty, 99);
      }
    }
    saveCart();
    renderCart();
  });

  document.getElementById("open-cart").addEventListener("click", openCart);
  document.getElementById("close-cart").addEventListener("click", closeCart);
  document
    .getElementById("continue-shopping")
    .addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  document.getElementById("go-checkout").addEventListener("click", () => {
    if (cart.length === 0) return;
    closeCart();
    checkoutBackdrop.classList.add("open");
    document.getElementById("order-message").innerHTML = "";
    document.getElementById("checkout-title").focus();
  });
  document
    .getElementById("close-checkout")
    .addEventListener("click", () => checkoutBackdrop.classList.remove("open"));
  checkoutBackdrop.addEventListener("click", (event) => {
    if (event.target === checkoutBackdrop)
      checkoutBackdrop.classList.remove("open");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCart();
      checkoutBackdrop.classList.remove("open");
    }
  });

  document
    .getElementById("checkout-form")
    .addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity() || cart.length === 0) return;
      const name = String(new FormData(form).get("name")).trim();
      const reference = `DY-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const amount = document.getElementById("checkout-total").textContent;
      document.getElementById("order-message").innerHTML =
        `<div class="order-success"><strong>Dalabkaaga demo-ga waa la xaqiijiyay, ${escapeHTML(name)}!</strong>Tixraac: ${reference} · Wadarta: ${escapeHTML(amount)}<br>Dalabkani lama dirin dukaanka, lacag dhab ahna lagama qaadin.</div>`;
      cart = [];
      saveCart();
      renderCart();
      form.reset();
    });

  document.getElementById("current-year").textContent =
    new Date().getFullYear();
  renderCategories();
  renderProducts();
  renderCart();
});
