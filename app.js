const siteCards = Array.from(document.querySelectorAll(".site-card"));
const searchInput = document.querySelector("#site-search");
const categoryButtons = Array.from(document.querySelectorAll(".category-button"));
const favoritesToggle = document.querySelector("#favorites-toggle");
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector("#theme-icon");
const siteCount = document.querySelector("#site-count");
const emptyState = document.querySelector("#empty-state");
const favorites = new Set(
  (localStorage.getItem("marion-favorites") || "").split(",").filter(Boolean),
);
let activeCategory = "all";
let favoritesOnly = false;

function renderSites() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  for (const card of siteCards) {
    const matchesSearch = card.dataset.name.toLowerCase().includes(searchTerm);
    const matchesCategory =
      activeCategory === "all" || card.dataset.category === activeCategory;
    const matchesFavorites = !favoritesOnly || favorites.has(card.dataset.id);
    const isVisible = matchesSearch && matchesCategory && matchesFavorites;

    card.hidden = !isVisible;
    if (isVisible) visibleCount += 1;
  }

  siteCount.textContent = `${visibleCount} ${visibleCount === 1 ? "site" : "sites"}`;
  emptyState.hidden = visibleCount > 0;
}

function updateFavoriteButtons() {
  for (const card of siteCards) {
    const button = card.querySelector(".favorite-button");
    const isFavorite = favorites.has(card.dataset.id);

    button.setAttribute("aria-pressed", String(isFavorite));
    button.setAttribute(
      "aria-label",
      `${isFavorite ? "Remove" : "Add"} ${card.dataset.name} ${isFavorite ? "from" : "to"} favorites`,
    );
    button.textContent = isFavorite ? "♥" : "♡";
  }
}

function setTheme(theme) {
  document.body.dataset.theme = theme;
  const isDark = theme === "dark";
  themeIcon.textContent = isDark ? "☀️" : "🌙";
  themeToggle.querySelector(".theme-label").textContent = isDark
    ? "Light mode"
    : "Dark mode";
  themeToggle.setAttribute(
    "aria-label",
    `Switch to ${isDark ? "light" : "dark"} mode`,
  );
  localStorage.setItem("marion-theme", theme);
}

for (const button of categoryButtons) {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    for (const categoryButton of categoryButtons) {
      categoryButton.classList.toggle("active", categoryButton === button);
    }
    renderSites();
  });
}

searchInput.addEventListener("input", renderSites);

favoritesToggle.addEventListener("click", () => {
  favoritesOnly = !favoritesOnly;
  favoritesToggle.setAttribute("aria-pressed", String(favoritesOnly));
  renderSites();
});

for (const card of siteCards) {
  card.querySelector(".favorite-button").addEventListener("click", () => {
    const id = card.dataset.id;
    if (favorites.has(id)) {
      favorites.delete(id);
    } else {
      favorites.add(id);
    }

    localStorage.setItem("marion-favorites", Array.from(favorites).join(","));
    updateFavoriteButtons();
    renderSites();
  });
}

themeToggle.addEventListener("click", () => {
  setTheme(document.body.dataset.theme === "dark" ? "light" : "dark");
});

document.querySelector("#surprise-button").addEventListener("click", () => {
  const availableLinks = siteCards
    .filter((card) => !card.hidden)
    .map((card) => card.querySelector(".site-link"));
  if (availableLinks.length === 0) return;

  const randomIndex = Math.floor(Math.random() * availableLinks.length);
  window.open(availableLinks[randomIndex].href, "_blank", "noopener,noreferrer");
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "/" &&
    !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
  ) {
    event.preventDefault();
    searchInput.focus();
  }
});

setTheme(localStorage.getItem("marion-theme") || "light");
updateFavoriteButtons();
renderSites();
