const state = {
  user: null,
  cart: [],
  checkout: null,
  shippingAmount: 0,
};

const selectors = {
  modal: document.querySelector("[data-modal]"),
  loginTriggers: document.querySelectorAll("[data-login-trigger]"),
  modalClose: document.querySelectorAll("[data-modal-close]"),
  loginForm: document.querySelector("[data-login-form]"),
  authStatus: document.querySelector("[data-auth-status]"),
  authMessage: document.querySelector("[data-auth-message]"),
  cartItems: document.querySelector("[data-cart-items]"),
  cartSubtotal: document.querySelector("[data-cart-subtotal]"),
  cartStatus: document.querySelector("[data-cart-status]"),
  cartIndicator: document.querySelector("[data-cart-indicator]"),
  cartCount: document.querySelector("[data-cart-count]"),
  productGrid: document.querySelector("[data-product-grid]"),
  categoryFilter: document.querySelector("[data-category-filter]"),
  sortFilter: document.querySelector("[data-sort-filter]"),
  searchInput: document.querySelector("[data-search-input]"),
  scrollTriggers: document.querySelectorAll("[data-scroll-to]"),
  scrollCheckout: document.querySelectorAll("[data-scroll-to-checkout]"),
  checkoutForm: document.querySelector("[data-checkout-form]"),
  paymentForm: document.querySelector("[data-payment-form]"),
  cardFields: document.querySelector("[data-card-fields]"),
  upiField: document.querySelector("[data-upi-field]"),
  orderSummary: document.querySelector("[data-order-summary]"),
  summaryList: document.querySelector("[data-summary-list]"),
  summarySubtotal: document.querySelector("[data-summary-subtotal]"),
  summaryShipping: document.querySelector("[data-summary-shipping]"),
  summaryTotal: document.querySelector("[data-summary-total]"),
  paymentStatus: document.querySelector("[data-payment-status]"),
  year: document.querySelector("[data-year]"),
};

const fallbackImage = "assets/images/product-fallback.svg";

const products = [
  {
    id: "prod-01",
    name: "Nimbus Wireless Headphones",
    category: "Audio",
    price: 189.99,
    description: "Immersive sound with active noise cancellation and 30h battery.",
    image: "assets/images/product-01.svg",
  },
  {
    id: "prod-02",
    name: "Luma Smart Lamp",
    category: "Home",
    price: 79.0,
    description: "Adaptive lighting with voice control and wellness presets.",
    image: "assets/images/product-02.svg",
  },
  {
    id: "prod-03",
    name: "Arc Minimal Desk",
    category: "Workspaces",
    price: 429.0,
    description: "Solid oak modular desk optimized for work-from-home setups.",
    image: "assets/images/product-03.svg",
  },
  {
    id: "prod-04",
    name: "Pulse Fitness Tracker",
    category: "Wearables",
    price: 119.5,
    description: "Track wellness stats, workouts, and sleep with precision sensors.",
    image: "assets/images/product-04.svg",
  },
  {
    id: "prod-05",
    name: "Horizon 4K Monitor",
    category: "Workspaces",
    price: 549.99,
    description: "Ultra-thin bezel monitor with 100% sRGB color accuracy.",
    image: "assets/images/product-05.svg",
  },
  {
    id: "prod-06",
    name: "Nestle Calming Throw",
    category: "Home",
    price: 64.5,
    description: "Weighted throw for mindful evenings and serene mornings.",
    image: "assets/images/product-06.svg",
  },
  {
    id: "prod-07",
    name: "Flux Mechanical Keyboard",
    category: "Workspaces",
    price: 149.99,
    description: "Hot-swappable key switches with customizable RGB lighting.",
    image: "assets/images/product-07.svg",
  },
  {
    id: "prod-08",
    name: "Voyage Travel Backpack",
    category: "Lifestyle",
    price: 132.0,
    description: "Weatherproof backpack with modular interior compartments.",
    image: "assets/images/product-08.svg",
  },
];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function loadPersistedState() {
  try {
    const savedUser = localStorage.getItem("shopEaseUser");
    const savedCart = localStorage.getItem("shopEaseCart");
    if (savedUser) {
      state.user = JSON.parse(savedUser);
    }
    if (savedCart) {
      const parsed = JSON.parse(savedCart);
      if (Array.isArray(parsed)) {
        state.cart = parsed;
      }
    }
  } catch (error) {
    console.warn("Unable to load saved state", error);
  }
}

function persistState() {
  try {
    if (state.user) {
      localStorage.setItem("shopEaseUser", JSON.stringify(state.user));
    } else {
      localStorage.removeItem("shopEaseUser");
    }
    localStorage.setItem("shopEaseCart", JSON.stringify(state.cart));
  } catch (error) {
    console.warn("Unable to persist state", error);
  }
}

function toggleModal(show) {
  if (!selectors.modal) return;
  selectors.modal.hidden = !show;
  document.body.style.overflow = show ? "hidden" : "auto";
}

function setAuthState(user) {
  state.user = user;
  if (!selectors.authStatus || !selectors.authMessage) return;

  if (user) {
    selectors.authStatus.textContent = "Logged in";
    selectors.authStatus.classList.remove("status-guest");
    selectors.authMessage.textContent = `Welcome back, ${user.firstName}!`;
  } else {
    selectors.authStatus.textContent = "Guest";
    selectors.authStatus.classList.add("status-guest");
    selectors.authMessage.textContent = "Log in to sync your shopping activity across all devices.";
  }
  persistState();
}

function buildFilters() {
  if (!selectors.categoryFilter) return;
  const categories = Array.from(new Set(products.map((item) => item.category)));
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    selectors.categoryFilter.append(option);
  });
}

function renderProducts() {
  if (!selectors.productGrid) return;
  selectors.productGrid.innerHTML = "";
  const template = document.getElementById("product-card-template");
  if (!template) return;

  const selectedCategory = selectors.categoryFilter?.value ?? "all";
  const sort = selectors.sortFilter?.value ?? "featured";
  const query = selectors.searchInput?.value.trim().toLowerCase() ?? "";

  let filtered = [...products];
  if (selectedCategory !== "all") {
    filtered = filtered.filter((product) => product.category === selectedCategory);
  }

  if (query) {
    filtered = filtered.filter((product) => {
      const haystack = `${product.name} ${product.description}`.toLowerCase();
      return haystack.includes(query);
    });
  }

  switch (sort) {
    case "price-asc":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      filtered.sort((a, b) => b.price - a.price);
      break;
    case "newest":
      filtered.reverse();
      break;
    default:
      break;
  }

  filtered.forEach((product) => {
    const card = template.content.cloneNode(true);
    card.querySelector(".product-name").textContent = product.name;
    card.querySelector(".product-category").textContent = product.category;
    card.querySelector(".product-description").textContent = product.description;
    card.querySelector(".product-price").textContent = currency.format(product.price);
    const visual = card.querySelector(".product-visual");
    if (visual) {
      visual.style.background = `linear-gradient(160deg, ${generateGradient(product.id)})`;
    }
    const imageEl = card.querySelector("[data-product-image]");
    if (imageEl) {
      const source = getProductImage(product);
      imageEl.src = source;
      imageEl.alt = product.name;
      imageEl.onerror = () => {
        imageEl.onerror = null;
        imageEl.src = fallbackImage;
      };
    }

    const button = card.querySelector("[data-add-to-cart]");
    button.addEventListener("click", () => addToCart(product.id));

    selectors.productGrid.append(card);
  });

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No products match your filters right now.";
    selectors.productGrid.append(empty);
  }
}

function generateGradient(id) {
  const colors = [
    "#d7d9ff, #cbe8ff",
    "#ffe5f4, #edf2ff",
    "#ffe0cf, #e0f6ff",
    "#f1f1ff, #c1fcef",
  ];
  const index = Math.abs([...id].reduce((acc, char) => acc + char.charCodeAt(0), 0)) % colors.length;
  return colors[index];
}

function getProductImage(product) {
  return product?.image || fallbackImage;
}

function addToCart(productId) {
  const existing = state.cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ productId, quantity: 1 });
  }
  persistState();
  updateCartUI();
}

function updateCartUI() {
  if (!selectors.cartItems) return;
  selectors.cartItems.innerHTML = "";
  if (state.cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Your cart is empty. Start adding products.";
    selectors.cartItems.append(empty);
  } else {
    const template = document.getElementById("cart-item-template");
    state.cart.forEach((line) => {
      const product = products.find((item) => item.id === line.productId);
      if (!product) return;
      const item = template.content.cloneNode(true);
      item.querySelector(".cart-name").textContent = product.name;
      item.querySelector(".cart-price").textContent = currency.format(product.price);
      item.querySelector(".quantity-value").textContent = line.quantity;
      const thumb = item.querySelector(".cart-thumb");
      if (thumb) {
        const imageSource = getProductImage(product);
        thumb.style.backgroundImage = `linear-gradient(150deg, ${generateGradient(product.id)}), url(${imageSource})`;
        thumb.style.backgroundSize = "cover, cover";
        thumb.style.backgroundPosition = "center";
        thumb.style.backgroundBlendMode = "overlay";
      }
      item.querySelector("[data-quantity='increase']").addEventListener("click", () => updateQuantity(product.id, line.quantity + 1));
      item.querySelector("[data-quantity='decrease']").addEventListener("click", () => updateQuantity(product.id, line.quantity - 1));
      item.querySelector("[data-remove-item]").addEventListener("click", () => removeFromCart(product.id));
      selectors.cartItems.append(item);
    });
  }

  const subtotal = calculateSubtotal();
  const totalQuantity = state.cart.reduce((acc, item) => acc + item.quantity, 0);

  if (selectors.cartSubtotal) {
    selectors.cartSubtotal.textContent = currency.format(subtotal);
  }
  if (selectors.cartStatus) {
    selectors.cartStatus.textContent = `${totalQuantity} item${totalQuantity === 1 ? "" : "s"}`;
  }
  if (selectors.cartCount) {
    selectors.cartCount.textContent = totalQuantity;
  }

  updateOrderSummary();
}

function calculateSubtotal() {
  return state.cart.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    if (!product) return sum;
    return sum + product.price * line.quantity;
  }, 0);
}

function updateQuantity(productId, nextQuantity) {
  if (nextQuantity <= 0) {
    removeFromCart(productId);
    return;
  }
  const line = state.cart.find((item) => item.productId === productId);
  if (!line) return;
  line.quantity = nextQuantity;
  persistState();
  updateCartUI();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.productId !== productId);
  persistState();
  updateCartUI();
}

function handleLoginSubmit(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const email = data.get("email");
  const password = data.get("password");

  if (!email || !password) {
    return;
  }

  const user = {
    email,
    firstName: email.split("@")[0],
    remember: Boolean(data.get("remember")),
    loggedInAt: new Date().toISOString(),
  };

  setAuthState(user);
  toggleModal(false);
}

function updateOrderSummary() {
  if (!selectors.summaryList) return;
  selectors.summaryList.innerHTML = "";
  const subtotal = calculateSubtotal();

  state.cart.forEach((line) => {
    const product = products.find((item) => item.id === line.productId);
    if (!product) return;
    const item = document.createElement("li");
    item.textContent = `${product.name} × ${line.quantity}`;
    selectors.summaryList.append(item);
  });

  const shipping = state.shippingAmount;
  const total = subtotal + shipping;

  if (selectors.summarySubtotal) {
    selectors.summarySubtotal.textContent = currency.format(subtotal);
  }
  if (selectors.summaryShipping) {
    selectors.summaryShipping.textContent = currency.format(shipping);
  }
  if (selectors.summaryTotal) {
    selectors.summaryTotal.textContent = currency.format(total);
  }
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  if (state.cart.length === 0) {
    window.alert("Please add products to your cart before proceeding to checkout.");
    return;
  }

  if (!state.user) {
    window.alert("Please log in to continue to payment.");
    toggleModal(true);
    return;
  }

  const data = new FormData(event.target);
  const delivery = data.get("delivery") || "standard";
  state.shippingAmount = delivery === "express" ? 12 : 0;

  state.checkout = {
    fullName: data.get("fullName"),
    email: data.get("email"),
    address: data.get("address"),
    delivery,
    notes: data.get("notes"),
  };

  updateOrderSummary();
  selectors.paymentStatus.textContent = "";
  document.getElementById("payment")?.scrollIntoView({ behavior: "smooth" });
}

function handlePaymentMethodChange(event) {
  const method = event.target.value;
  if (!selectors.cardFields || !selectors.upiField) return;

  if (method === "card") {
    selectors.cardFields.hidden = false;
    selectors.upiField.hidden = true;
    selectors.cardFields.querySelector("input")?.setAttribute("required", "");
    selectors.upiField.querySelector("input")?.removeAttribute("required");
  } else if (method === "upi") {
    selectors.cardFields.hidden = true;
    selectors.upiField.hidden = false;
    selectors.upiField.querySelector("input")?.setAttribute("required", "");
    selectors.cardFields.querySelectorAll("input").forEach((input) => {
      input.removeAttribute("required");
    });
  } else {
    selectors.cardFields.hidden = true;
    selectors.upiField.hidden = true;
    selectors.cardFields.querySelectorAll("input").forEach((input) => {
      input.removeAttribute("required");
    });
    selectors.upiField.querySelector("input")?.removeAttribute("required");
  }
}

function handlePaymentSubmit(event) {
  event.preventDefault();
  if (!state.checkout) {
    window.alert("Please complete the checkout details before paying.");
    document.getElementById("checkout")?.scrollIntoView({ behavior: "smooth" });
    return;
  }

  selectors.paymentStatus.textContent = "Processing payment...";
  selectors.paymentStatus.style.color = "#60637a";

  setTimeout(() => {
    if (Math.random() > 0.1) {
      selectors.paymentStatus.textContent = "Payment successful! Your order is confirmed.";
      selectors.paymentStatus.style.color = "#16c47f";
      state.cart = [];
      persistState();
      updateCartUI();
      state.checkout = null;
      state.shippingAmount = 0;
      event.target.reset();
    } else {
      selectors.paymentStatus.textContent = "Payment failed. Please check your details and try again.";
      selectors.paymentStatus.style.color = "#ff5a47";
    }
  }, 1200);
}

function attachEventListeners() {
  selectors.loginTriggers.forEach((trigger) =>
    trigger.addEventListener("click", () => toggleModal(true))
  );
  selectors.modalClose.forEach((button) =>
    button.addEventListener("click", () => toggleModal(false))
  );

  selectors.modal?.addEventListener("click", (event) => {
    if (event.target.dataset.modalClose !== undefined || event.target === selectors.modal) {
      toggleModal(false);
    }
  });

  selectors.loginForm?.addEventListener("submit", handleLoginSubmit);

  selectors.categoryFilter?.addEventListener("change", renderProducts);
  selectors.sortFilter?.addEventListener("change", renderProducts);
  selectors.searchInput?.addEventListener("input", renderProducts);

  selectors.scrollTriggers.forEach((trigger) => {
    const targetId = trigger.dataset.scrollTo;
    const target = document.getElementById(targetId);
    if (!target) return;
    trigger.addEventListener("click", () => target.scrollIntoView({ behavior: "smooth" }));
  });

  selectors.scrollCheckout.forEach((trigger) => {
    const checkout = document.getElementById("checkout");
    if (!checkout) return;
    trigger.addEventListener("click", () => checkout.scrollIntoView({ behavior: "smooth" }));
  });

  selectors.checkoutForm?.addEventListener("submit", handleCheckoutSubmit);

  selectors.paymentForm?.addEventListener("change", (event) => {
    if (event.target.name === "paymentMethod") {
      handlePaymentMethodChange(event);
    }
  });
  selectors.paymentForm?.addEventListener("submit", handlePaymentSubmit);
}

function hydrateUI() {
  if (selectors.year) {
    selectors.year.textContent = new Date().getFullYear();
  }
  buildFilters();
  renderProducts();
  setAuthState(state.user);
  updateCartUI();
  if (state.user) {
    selectors.modal?.setAttribute("hidden", "");
  }
}

function init() {
  loadPersistedState();
  attachEventListeners();
  hydrateUI();
}

document.addEventListener("DOMContentLoaded", init);

