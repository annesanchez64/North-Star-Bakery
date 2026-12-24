javascript
/* ==========================================================================
   North Star Bakery - Interactive Menu, Favorites Storage & Form Validation
   ========================================================================== */

// Data Structure 1: Array of menu item objects
const MENU_ITEMS = [
  {
    id: "sourdough",
    name: "Country Sourdough Loaf",
    category: "breads",
    description: "Organic stone-milled wheat, water, sea salt, wild starter.",
    price: 8.50
  },
  {
    id: "focaccia",
    name: "Rosemary Olive Oil Focaccia",
    category: "breads",
    description: "Crisp golden crust topped with fresh garden rosemary and flaky salt.",
    price: 6.50
  },
  {
    id: "multigrain",
    name: "Seeded Multigrain Batard",
    category: "breads",
    description: "Hearty blend of flax, sunflower, and toasted sesame seeds.",
    price: 9.00
  },
  {
    id: "cinnamon-roll",
    name: "Brown Butter Cinnamon Roll",
    category: "pastries",
    description: "Warm brioche roll with spiced brown butter and vanilla glaze.",
    price: 5.25
  },
  {
    id: "croissant",
    name: "Honey Almond Croissant",
    category: "pastries",
    description: "Laminated butter pastry stuffed with roasted almond cream.",
    price: 5.75
  },
  {
    id: "cookie",
    name: "Dark Chocolate Sea Salt Cookie",
    category: "pastries",
    description: "Chewy brown-sugar cookie with 70% dark chocolate chunks.",
    price: 3.75
  }
];

// Data Structure 2: Array of customer storage configuration objects
const DEFAULT_CUSTOMER_PROFILES = [
  {
    customerKey: "nsb_customer_profile",
    boxKey: "nsb_bakery_box",
    filterKey: "nsb_selected_category"
  }
];

const STORAGE_KEYS = DEFAULT_CUSTOMER_PROFILES[0];

// Helper: Retrieve saved Bakery Box items from localStorage
function getSavedBakeryBox() {
  const raw = localStorage.getItem(STORAGE_KEYS.boxKey);
  return raw ? JSON.parse(raw) : [];
}

// Helper: Save Bakery Box items to localStorage
function saveBakeryBox(items) {
  localStorage.setItem(STORAGE_KEYS.boxKey, JSON.stringify(items));
}

// Render filtered menu items dynamically on menu.html
function renderMenuItems(category) {
  const menuList = document.getElementById("menu-list");
  const heading = document.getElementById("menu-section-heading");
  if (!menuList) return;

  const savedBox = getSavedBakeryBox();
  const filteredItems = category === "all"
    ? MENU_ITEMS
    : MENU_ITEMS.filter((item) => item.category === category);

  const categoryTitles = {
    all: "All Fresh Bakes",
    breads: "Artisan Breads",
    pastries: "Pastries & Sweets"
  };
  if (heading) {
    heading.textContent = categoryTitles[category] || "All Fresh Bakes";
  }

  menuList.innerHTML = "";

  filteredItems.forEach((item) => {
    const isSaved = savedBox.some((saved) => saved.id === item.id);

    const itemCard = document.createElement("div");
    itemCard.className = "menu-item";
    itemCard.innerHTML = `
      <div>
        <h3>${item.name}</h3>
        <p>${item.description}</p>
      </div>
      <div class="menu-item-actions">
        <span class="price">$${item.price.toFixed(2)}</span>
        <button type="button" class="save-btn ${isSaved ? "saved" : ""}" data-id="${item.id}">
          ${isSaved ? "Saved ✓" : "+ Save"}
        </button>
      </div>
    `;
    menuList.appendChild(itemCard);
  });
}

// Toggle an item in the user's saved Bakery Box
function toggleBakeryBoxItem(itemId, activeCategory) {
  const box = getSavedBakeryBox();
  const existingIndex = box.findIndex((entry) => entry.id === itemId);

  if (existingIndex > -1) {
    box.splice(existingIndex, 1);
  } else {
    const selectedItem = MENU_ITEMS.find((item) => item.id === itemId);
    if (selectedItem) {
      box.push(selectedItem);
    }
  }

  saveBakeryBox(box);
  renderMenuItems(activeCategory);
  renderBakeryBox();
}

// Render the My Bakery Box sidebar and calculate total
function renderBakeryBox() {
  const boxList = document.getElementById("bakery-box-list");
  const boxCount = document.getElementById("box-count");
  const boxTotal = document.getElementById("box-total");
  if (!boxList) return;

  const box = getSavedBakeryBox();
  boxCount.textContent = box.length;

  if (box.length === 0) {
    boxList.innerHTML = `<li class="empty-box-msg">No items saved yet. Click "+ Save" next to any treat!</li>`;
    boxTotal.textContent = "$0.00";
    return;
  }

  let total = 0;
  boxList.innerHTML = "";

  box.forEach((item) => {
    total += item.price;
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${item.name} ($${item.price.toFixed(2)})</span>
      <button type="button" class="remove-item-btn" data-remove-id="${item.id}" aria-label="Remove ${item.name}">&times;</button>
    `;
    boxList.appendChild(li);
  });

  boxTotal.textContent = `$${total.toFixed(2)}`;
}

// Initialize interactive menu page controls
function initMenuPage() {
  const menuList = document.getElementById("menu-list");
  if (!menuList) return;

  let activeCategory = localStorage.getItem(STORAGE_KEYS.filterKey) || "all";
  const filterButtons = document.querySelectorAll(".filter-btn");

  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === activeCategory);
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;
      localStorage.setItem(STORAGE_KEYS.filterKey, activeCategory);
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderMenuItems(activeCategory);
    });
  });

  menuList.addEventListener("click", (event) => {
    const saveBtn = event.target.closest(".save-btn");
    if (saveBtn) {
      toggleBakeryBoxItem(saveBtn.dataset.id, activeCategory);
    }
  });

  const boxList = document.getElementById("bakery-box-list");
  if (boxList) {
    boxList.addEventListener("click", (event) => {
      const removeBtn = event.target.closest(".remove-item-btn");
      if (removeBtn) {
        toggleBakeryBoxItem(removeBtn.dataset.removeId, activeCategory);
      }
    });
  }

  const clearBtn = document.getElementById("clear-box-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      saveBakeryBox([]);
      renderMenuItems(activeCategory);
      renderBakeryBox();
    });
  }

  renderMenuItems(activeCategory);
  renderBakeryBox();
}

// Helper: Show or clear field validation error messages
function setFieldError(inputEl, errorEl, message) {
  if (message) {
    errorEl.textContent = message;
    inputEl.classList.add("input-invalid");
  } else {
    errorEl.textContent = "";
    inputEl.classList.remove("input-invalid");
  }
}

// Validate all fields on the Custom Order Form
function validateOrderForm() {
  const nameInput = document.getElementById("customer-name");
  const emailInput = document.getElementById("customer-email");
  const quantityInput = document.getElementById("item-quantity");
  const notesInput = document.getElementById("order-notes");

  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const quantityError = document.getElementById("quantity-error");
  const notesError = document.getElementById("notes-error");

  let isValid = true;

  // 1. Required field check: Name
  if (nameInput.value.trim() === "") {
    setFieldError(nameInput, nameError, "Please enter your full name so we can label your order.");
    isValid = false;
  } else {
    setFieldError(nameInput, nameError, "");
  }

  // 2. Email format validation
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailInput.value.trim() === "") {
    setFieldError(emailInput, emailError, "Please enter an email address for order confirmation.");
    isValid = false;
  } else if (!emailPattern.test(emailInput.value.trim())) {
    setFieldError(emailInput, emailError, "Please enter a valid email address (e.g., name@example.com).");
    isValid = false;
  } else {
    setFieldError(emailInput, emailError, "");
  }

  // 3. Numeric range validation (1 to 100)
  const qtyValue = Number(quantityInput.value);
  if (quantityInput.value.trim() === "" || Number.isNaN(qtyValue) || qtyValue < 1 || qtyValue > 100) {
    setFieldError(quantityInput, quantityError, "Please enter a quantity between 1 and 100 items.");
    isValid = false;
  } else {
    setFieldError(quantityInput, quantityError, "");
  }

  // 4. Minimum length check (15 characters)
  if (notesInput.value.trim().length < 15) {
    setFieldError(notesInput, notesError, "Please provide at least 15 characters describing your items and pickup date.");
    isValid = false;
  } else {
    setFieldError(notesInput, notesError, "");
  }

  return isValid;
}

// Pre-fill form with saved customer profile and saved Bakery Box items from localStorage
function loadSavedOrderContext() {
  const nameInput = document.getElementById("customer-name");
  const emailInput = document.getElementById("customer-email");
  const notesInput = document.getElementById("order-notes");
  const banner = document.getElementById("saved-box-banner");

  const savedProfileRaw = localStorage.getItem(STORAGE_KEYS.customerKey);
  if (savedProfileRaw) {
    const profile = JSON.parse(savedProfileRaw);
    if (profile.name && nameInput) nameInput.value = profile.name;
    if (profile.email && emailInput) emailInput.value = profile.email;
  }

  const savedBox = getSavedBakeryBox();
  if (savedBox.length > 0 && banner) {
    const itemNames = savedBox.map((item) => item.name).join(", ");
    banner.textContent = `Saved Bakery Box items loaded: ${itemNames}`;
    banner.hidden = false;
    if (notesInput && notesInput.value.trim() === "") {
      notesInput.value = `I would like to inquire about ordering: ${itemNames}. Preferred pickup date: `;
    }
  }
}

// Initialize Custom Order Form validation and storage on about.html
function initOrderForm() {
  const form = document.getElementById("custom-order-form");
  if (!form) return;

  loadSavedOrderContext();

  const successMsg = document.getElementById("form-success-msg");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    successMsg.hidden = true;

    if (!validateOrderForm()) {
      return;
    }

    const customerProfile = {
      name: document.getElementById("customer-name").value.trim(),
      email: document.getElementById("customer-email").value.trim()
    };
    localStorage.setItem(STORAGE_KEYS.customerKey, JSON.stringify(customerProfile));

    successMsg.textContent = `Thank you, ${customerProfile.name}! Your custom bakery inquiry has been received, and we saved your contact details for faster future orders.`;
    successMsg.hidden = false;
    document.getElementById("item-quantity").value = "";
    document.getElementById("order-notes").value = "";
  });
}

// Run page initializers once DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  initMenuPage();
  initOrderForm();
});
