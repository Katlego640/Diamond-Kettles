document.addEventListener("DOMContentLoaded", () => {
  initSearchFilter();
  initLightbox();
  initAccordions();
  initForms();
});

// 1. Live search & category filtering (works on products/catalogue items)
function initSearchFilter() {
  const searchInput = document.querySelector("#searchInput, [data-search], input[type='search']");
  const filterButtons = document.querySelectorAll("[data-filter]");
  const items = document.querySelectorAll("[data-searchable], .product-card, .kettle-item, article");

  if (!items.length) return;

  let activeCategory = "all";

  const applyFilters = () => {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

    items.forEach((item) => {
      const text = item.textContent.toLowerCase();
      const category = (item.dataset.category || "all").toLowerCase();
      const matchesCategory = activeCategory === "all" || category === activeCategory;
      const matchesQuery = !query || text.includes(query);

      item.style.display = matchesCategory && matchesQuery ? "" : "none";
    });
  };

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = (btn.dataset.filter || "all").toLowerCase();
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyFilters();
    });
  });
}

// 2. Gallery Lightbox modal for product/kettle images
function initLightbox() {
  const galleryImages = document.querySelectorAll("main img:not([data-no-lightbox]), .gallery img, .product-card img");
  if (!galleryImages.length) return;

  const modal = document.createElement("div");
  modal.id = "dk-lightbox";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.85);
    z-index: 9999;
    align-items: center;
    justify-content: center;
    padding: 20px;
  `;

  const imgEl = document.createElement("img");
  imgEl.style.cssText = `
    max-width: 90vw;
    max-height: 82vh;
    border-radius: 8px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    object-fit: contain;
  `;

  const captionEl = document.createElement("p");
  captionEl.style.cssText = `
    color: #fff;
    margin-top: 12px;
    text-align: center;
    font-family: inherit;
  `;

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "×";
  closeBtn.setAttribute("aria-label", "Close image preview");
  closeBtn.style.cssText = `
    position: fixed;
    top: 20px;
    right: 28px;
    background: transparent;
    color: #fff;
    border: none;
    font-size: 2.2rem;
    cursor: pointer;
    line-height: 1;
  `;

  const wrapper = document.createElement("div");
  wrapper.style.cssText = "display: flex; flex-direction: column; align-items: center;";
  wrapper.appendChild(imgEl);
  wrapper.appendChild(captionEl);

  modal.appendChild(closeBtn);
  modal.appendChild(wrapper);
  document.body.appendChild(modal);

  const closeModal = () => {
    modal.style.display = "none";
    imgEl.src = "";
  };

  galleryImages.forEach((img) => {
    img.style.cursor = "zoom-in";
    img.addEventListener("click", () => {
      imgEl.src = img.currentSrc || img.src;
      imgEl.alt = img.alt || "Kettle preview";
      captionEl.textContent = img.alt || "";
      modal.style.display = "flex";
    });
  });

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.style.display === "flex") {
      closeModal();
    }
  });
}

// 3. Collapsible / accordion toggles
function initAccordions() {
  const triggers = document.querySelectorAll("[data-accordion], .accordion-trigger");
  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const targetId = trigger.getAttribute("data-accordion");
      const panel = targetId ? document.getElementById(targetId) : trigger.nextElementSibling;
      if (!panel) return;

      const isOpen = panel.style.display === "block";
      panel.style.display = isOpen ? "none" : "block";
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });
  });
}

// 4. Form validation & confirmation message for enquiry and contact forms
function initForms() {
  const forms = document.querySelectorAll("form");
  forms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      // Clear previous messages
      form.querySelectorAll(".form-error, .form-success").forEach((el) => el.remove());

      let isValid = true;
      const fields = form.querySelectorAll("input, select, textarea");

      fields.forEach((field) => {
        const value = field.value.trim();
        const isRequired = field.hasAttribute("required");
        let errorMessage = "";

        if (isRequired && !value) {
          errorMessage = "This field is required.";
        } else if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errorMessage = "Please enter a valid email address.";
        } else if (field.type === "tel" && value && !/^[0-9+\-\s()]{7,}$/.test(value)) {
          errorMessage = "Please enter a valid phone number.";
        }

        if (errorMessage) {
          isValid = false;
          field.style.borderColor = "#c0392b";
          const err = document.createElement("small");
          err.className = "form-error";
          err.style.cssText = "color: #c0392b; display: block; margin-top: 4px;";
          err.textContent = errorMessage;
          field.insertAdjacentElement("afterend", err);
        } else {
          field.style.borderColor = "";
        }
      });

      if (!isValid) return;

      const formData = new FormData(form);
      const name = formData.get("name") || formData.get("fullName") || "there";

      const confirmation = document.createElement("div");
      confirmation.className = "form-success";
      confirmation.style.cssText = `
        margin-top: 14px;
        padding: 12px 16px;
        border-radius: 6px;
        background: #eafaf1;
        color: #1e8449;
        border: 1px solid #2ecc71;
      `;
      confirmation.textContent = `Thanks, ${name}! Your submission has been received and our team will get back to you shortly.`;
      form.appendChild(confirmation);
      form.reset();
    });
  });
}