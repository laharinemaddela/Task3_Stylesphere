"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-navigation");

function closeNavigation() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navigation.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  navigation.classList.toggle("is-open", !isExpanded);
  document.body.classList.toggle("menu-open", !isExpanded);
});
navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNavigation));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeNavigation();
});

const productGrid = document.querySelector("#product-grid");
const productsStatus = document.querySelector("#products-status");
const resultsSummary = document.querySelector("#results-summary");
const refreshButton = document.querySelector("#refresh-products");
const searchInput = document.querySelector("#product-search");
const ratingFilter = document.querySelector("#rating-filter");
const priceSort = document.querySelector("#price-sort");
const productDialog = document.querySelector("#product-dialog");
const dialogContent = document.querySelector("#dialog-content");
const PRODUCTS_API = "https://dummyjson.com/products/category/womens-dresses?limit=10";
let products = [];
let currentRequest = 0;

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);
}

function getOriginalPrice(product) {
  const discount = Number(product.discountPercentage) || 0;
  return discount > 0 && discount < 100 ? product.price / (1 - discount / 100) : product.price;
}

function createProductCard(product, index) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.style.animationDelay = `${Math.min(index, 8) * 55}ms`;

  const visual = document.createElement("div");
  visual.className = "product-visual";
  const image = document.createElement("img");
  image.className = "product-image";
  image.src = product.thumbnail || product.images?.[0] || "";
  image.alt = product.title ? `${product.title} product image` : "Fashion product";
  image.loading = "lazy";
  visual.append(image);

  const indexLabel = document.createElement("span");
  indexLabel.className = "product-index";
  indexLabel.textContent = `PIECE / ${String(index + 1).padStart(2, "0")}`;
  visual.append(indexLabel);

  const discount = Number(product.discountPercentage) || 0;
  if (discount > 0) {
    const discountBadge = document.createElement("span");
    discountBadge.className = "discount-badge";
    discountBadge.textContent = `${Math.round(discount)}% less`;
    visual.append(discountBadge);
  }

  const detailsButton = document.createElement("button");
  detailsButton.className = "view-details";
  detailsButton.type = "button";
  detailsButton.dataset.productId = String(product.id);
  detailsButton.textContent = "Discover this piece  ↗";
  detailsButton.setAttribute("aria-label", `View details for ${product.title}`);
  visual.append(detailsButton);

  const info = document.createElement("div");
  info.className = "product-info";
  const copy = document.createElement("div");
  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.title || "A considered favourite";
  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = product.brand || product.category || "The collection";
  const rating = document.createElement("p");
  rating.className = "product-rating";
  rating.textContent = `★ ${Number(product.rating || 0).toFixed(1)}  ·  ${Number(product.stock) > 0 ? "In the edit" : "A favourite"}`;
  copy.append(name, category, rating);

  const price = document.createElement("p");
  price.className = "product-price";
  price.append(document.createTextNode(formatPrice(Number(product.price) || 0)));
  if (discount > 0) {
    const original = document.createElement("del");
    original.textContent = formatPrice(getOriginalPrice(product));
    price.append(original);
  }
  info.append(copy, price);
  card.append(visual, info);
  return card;
}

function getVisibleProducts() {
  const search = searchInput.value.trim().toLocaleLowerCase();
  const minimumRating = Number(ratingFilter.value) || 0;
  const visible = products.filter((product) => {
    const matchesText = `${product.title} ${product.brand || ""} ${product.category || ""}`.toLocaleLowerCase().includes(search);
    return matchesText && Number(product.rating || 0) >= minimumRating;
  });

  if (priceSort.value === "low") visible.sort((a, b) => a.price - b.price);
  if (priceSort.value === "high") visible.sort((a, b) => b.price - a.price);
  return visible;
}

function renderProducts() {
  if (productGrid.getAttribute("aria-busy") === "true") return;
  const visible = getVisibleProducts();
  resultsSummary.textContent = `Showing ${visible.length} of ${products.length} pieces`;
  if (visible.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "No pieces match that search. Try another name or filter.";
    productGrid.replaceChildren(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  visible.forEach((product, index) => fragment.append(createProductCard(product, index)));
  productGrid.replaceChildren(fragment);
}

// Fetch the live collection and keep the latest refresh in control of the rendered state.
async function loadProducts() {
  const requestId = ++currentRequest;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);
  refreshButton.disabled = true;
  refreshButton.classList.add("is-refreshing");
  productGrid.setAttribute("aria-busy", "true");
  productsStatus.className = "loading-message";
  productsStatus.innerHTML = '<span class="loader" aria-hidden="true"></span>Curating the collection…';
  productGrid.replaceChildren(productsStatus);
  resultsSummary.textContent = "";

  try {
    const response = await fetch(PRODUCTS_API, { cache: "no-store", signal: controller.signal });
    if (!response.ok) throw new Error(`Product request failed with status ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.products) || data.products.length === 0) {
      throw new Error("The product service returned no products.");
    }
    if (requestId !== currentRequest) return;
    products = data.products;
    renderProducts();
  } catch (error) {
    if (requestId !== currentRequest) return;
    console.error("Unable to load the StyleSphere collection:", error);
    productsStatus.className = "error-message";
    productsStatus.textContent = "Our collection is taking a moment to arrive. Please check your connection and refresh.";
    productGrid.replaceChildren(productsStatus);
  } finally {
    window.clearTimeout(timeoutId);
    if (requestId === currentRequest) {
      refreshButton.disabled = false;
      refreshButton.classList.remove("is-refreshing");
      productGrid.setAttribute("aria-busy", "false");
    }
  }
}

searchInput.addEventListener("input", renderProducts);
ratingFilter.addEventListener("change", renderProducts);
priceSort.addEventListener("change", renderProducts);
refreshButton.addEventListener("click", loadProducts);
productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-product-id]");
  if (!button) return;
  const product = products.find((item) => String(item.id) === button.dataset.productId);
  if (product) openProductDialog(product);
});

function openProductDialog(product) {
  const imageWrap = document.createElement("div");
  imageWrap.className = "dialog-image-wrap";
  const image = document.createElement("img");
  image.className = "dialog-image";
  image.src = product.images?.[0] || product.thumbnail || "";
  image.alt = product.title ? `${product.title} product image` : "Fashion product";
  imageWrap.append(image);

  const details = document.createElement("div");
  details.className = "dialog-details";
  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = `${product.brand || "StyleSphere"} / ${product.category || "The edit"}`;
  const title = document.createElement("h2");
  title.id = "dialog-title";
  title.textContent = product.title;
  const description = document.createElement("p");
  description.textContent = product.description || "A considered piece for your own kind of everyday.";
  const rating = document.createElement("p");
  rating.className = "dialog-rating";
  rating.textContent = `★ ${Number(product.rating || 0).toFixed(1)}  ·  A StyleSphere find`;
  const price = document.createElement("p");
  price.className = "dialog-price";
  price.append(document.createTextNode(formatPrice(Number(product.price) || 0)));
  const discount = Number(product.discountPercentage) || 0;
  if (discount > 0) {
    const original = document.createElement("del");
    original.textContent = formatPrice(getOriginalPrice(product));
    price.append(original);
  }
  const discountText = document.createElement("span");
  discountText.className = "dialog-discount";
  discountText.textContent = discount > 0 ? `${Math.round(discount)}% off the original price` : "A piece worth keeping close";
  details.append(eyebrow, title, description, rating, price, discountText);
  dialogContent.replaceChildren(imageWrap, details);
  productDialog.showModal();
  document.querySelector("#dialog-close").focus();
}

document.querySelector("#dialog-close").addEventListener("click", () => productDialog.close());
productDialog.addEventListener("click", (event) => {
  if (event.target === productDialog) productDialog.close();
});
loadProducts();

const looks = [
  {
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1900&q=88",
    alt: "A statement silhouette in a warm editorial studio",
    kicker: "01 / The shape of things",
    caption: "A softer kind of statement."
  },
  {
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1900&q=88",
    alt: "A layered city look with confident proportions",
    kicker: "02 / Out in the world",
    caption: "Room to be yourself."
  },
  {
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1900&q=88",
    alt: "A curated arrangement of timeless wardrobe pieces",
    kicker: "03 / Things to keep",
    caption: "The pieces that stay."
  },
  {
    image: "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=1900&q=88",
    alt: "A softly tailored outfit with natural tones",
    kicker: "04 / An everyday ritual",
    caption: "Make the ordinary yours."
  }
];
let activeLook = 0;
let carouselPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let carouselTimer;
const carouselImage = document.querySelector("#carousel-image");
const carouselKicker = document.querySelector("#carousel-kicker");
const carouselCaption = document.querySelector("#carousel-caption");
const carouselCount = document.querySelector("#carousel-count");
const carouselTotal = document.querySelector("#carousel-total");
const carouselProgress = document.querySelector("#carousel-progress");
const indicators = document.querySelector("#slide-indicators");
const carouselToggle = document.querySelector("#carousel-toggle");
const carouselToggleIcon = document.querySelector("#carousel-toggle-icon");

carouselTotal.textContent = String(looks.length).padStart(2, "0");

function updateCarouselToggle() {
  carouselToggle.setAttribute("aria-pressed", String(carouselPaused));
  carouselToggle.setAttribute("aria-label", carouselPaused ? "Resume slideshow" : "Pause slideshow");
  carouselToggleIcon.textContent = carouselPaused ? "▶" : "Ⅱ";
}

function startCarouselTimer() {
  window.clearInterval(carouselTimer);
  if (!carouselPaused) carouselTimer = window.setInterval(() => showLook(activeLook + 1), 5500);
}

function showLook(index) {
  activeLook = (index + looks.length) % looks.length;
  const selectedIndex = activeLook;
  const look = looks[selectedIndex];
  carouselImage.classList.add("is-changing");
  carouselCount.textContent = String(selectedIndex + 1).padStart(2, "0");
  carouselProgress.style.width = `${((selectedIndex + 1) / looks.length) * 100}%`;
  indicators.querySelectorAll(".slide-indicator").forEach((indicator, indicatorIndex) => {
    indicator.setAttribute("aria-current", String(indicatorIndex === selectedIndex));
  });

  const nextImage = new Image();
  nextImage.onload = () => {
    if (selectedIndex !== activeLook) return;
    carouselImage.src = look.image;
    carouselImage.alt = look.alt;
    carouselKicker.textContent = look.kicker;
    carouselCaption.textContent = look.caption;
    requestAnimationFrame(() => carouselImage.classList.remove("is-changing"));
  };
  nextImage.onerror = () => {
    if (selectedIndex !== activeLook) return;
    carouselImage.classList.remove("is-changing");
    console.error(`Unable to load lookbook image: ${look.image}`);
  };
  nextImage.src = look.image;
  startCarouselTimer();
}

looks.forEach((look, index) => {
  const indicator = document.createElement("button");
  indicator.className = "slide-indicator";
  indicator.type = "button";
  indicator.setAttribute("aria-label", `Show look ${index + 1}: ${look.caption}`);
  indicator.setAttribute("aria-current", "false");
  indicator.addEventListener("click", () => showLook(index));
  indicators.append(indicator);
});

document.querySelector("#carousel-prev").addEventListener("click", () => showLook(activeLook - 1));
document.querySelector("#carousel-next").addEventListener("click", () => showLook(activeLook + 1));
carouselToggle.addEventListener("click", () => {
  carouselPaused = !carouselPaused;
  updateCarouselToggle();
  startCarouselTimer();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) window.clearInterval(carouselTimer);
  else startCarouselTimer();
});
updateCarouselToggle();
showLook(0);

document.querySelector("#current-year").textContent = new Date().getFullYear();
