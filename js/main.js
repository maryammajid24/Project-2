// FORM / FUTURE — Project 2
// AI disclosure: ChatGPT helped generate and debug the initial code, layout,
// fictional programme copy, and SVG concept artwork using the course brief,
// Project 1 source, and Week 10–11 examples.

// Read an optional browser preference without breaking private browsing.
function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Remember a preference when browser storage is available.
function writePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The current page remains interactive even without storage.
  }
}

// Read previously saved IDs so the counter stays consistent on all pages.
function readSaved() {
  try {
    const stored = JSON.parse(readPreference("formFutureSaved"));
    if (!Array.isArray(stored)) {
      return [];
    }
    return stored.filter(id => items.some(item => item.id === id));
  } catch {
    return [];
  }
}
const savedIds = readSaved();
const savedCount = document.querySelector("#savedCount");
const themeBtn = document.querySelector("#themeBtn");
const root = document.documentElement;

// Update the document theme and the accessible button state.
function setTheme(dark) {
  root.setAttribute("data-bs-theme", dark ? "dark" : "light");
  themeBtn.textContent = dark ? "Light mode" : "Dark mode";
  themeBtn.setAttribute("aria-pressed", dark);
}
setTheme(readPreference("formFutureTheme") === "dark");
// Toggle and remember the selected theme.
themeBtn.addEventListener("click", () => {
  const dark = root.getAttribute("data-bs-theme") !== "dark";
  setTheme(dark);
  writePreference("formFutureTheme", dark ? "dark" : "light");
});

// Show the current saved total in the shared navbar.
function updateSavedCount() {
  savedCount.textContent = savedIds.length;
  writePreference("formFutureSaved", JSON.stringify(savedIds));
}
updateSavedCount();

// Create one responsive exhibition card from trusted local data.
function cardHTML(item) {
  const isSaved = savedIds.includes(item.id);
  return `
    <div class="col-12 md:col-6 lg:col-4">
      <article class="card h-100">
        <img src="${item.image}" alt="${item.alt}" loading="lazy">
        <div class="card-body d-flex flex-column">
          <div class="card-meta">
            <span>${String(item.id).padStart(2, "0")} / ${item.category.toUpperCase()}</span>
            <span>${item.date}</span>
          </div>
          <h3 class="card-title">${item.title}</h3>
          <p>${item.description}</p>
          <div class="card-actions mt-auto">
            <a href="detail.html?id=${item.id}"
              class="btn-solid theme-primary"
              aria-label="Details for ${item.title}">Details ↗</a>
            <button type="button"
              class="btn-subtle theme-secondary save-btn${isSaved ? " is-saved" : ""}"
              data-id="${item.id}"
              aria-pressed="${isSaved}"
              aria-label="${isSaved ? "Saved" : "Save"} ${item.title}">
              ${isSaved ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </article>
    </div>`;
}

const exhibitionList = document.querySelector("#exhibitionList");
// The hub is the only page with cards and filter controls.
if (exhibitionList) {
  const count = document.querySelector("#count");
  const searchBox = document.querySelector("#searchBox");
  const filterButtons = document.querySelectorAll(".filter-btn");
  let activeCategory = "All";
  let query = "";

  // Filter the data and draw the matching cards using map and join.
  function renderItems() {
    const shown = items.filter(item =>
      (activeCategory === "All" || item.category === activeCategory) &&
      (item.title + " " + item.description).toLowerCase().includes(query)
    );
    if (shown.length) {
      exhibitionList.innerHTML = shown.map(cardHTML).join("");
    } else {
      exhibitionList.innerHTML = "<p>No exhibitions match your search.</p>";
    }
    count.textContent = `Showing ${shown.length} of ${items.length} exhibitions`;
  }

  // One delegated listener handles every Save button.
  exhibitionList.addEventListener("click", event => {
    const btn = event.target.closest(".save-btn");
    if (!btn) {
      return;
    }
    const id = Number(btn.dataset.id);
    const item = items.find(entry => entry.id === id);
    const isSaved = btn.classList.toggle("is-saved");
    btn.textContent = isSaved ? "Saved" : "Save";
    btn.setAttribute("aria-pressed", isSaved);
    btn.setAttribute("aria-label", `${isSaved ? "Saved" : "Save"} ${item.title}`);
    if (isSaved) {
      savedIds.push(id);
    } else {
      savedIds.splice(savedIds.indexOf(id), 1);
    }
    updateSavedCount();
  });

  // Update the selected category and preserve saved state on redraw.
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category;
      filterButtons.forEach(button => {
        const active = button === btn;
        button.classList.toggle("is-active", active);
        button.classList.toggle("btn-solid", active);
        button.classList.toggle("theme-primary", active);
        button.classList.toggle("btn-subtle", !active);
        button.classList.toggle("theme-secondary", !active);
        button.setAttribute("aria-pressed", active);
      });
      renderItems();
    });
  });
  // Search updates as the visitor types.
  searchBox.addEventListener("input", event => {
    query = event.target.value.toLowerCase().trim();
    renderItems();
  });
  renderItems();
}

const detailTitle = document.querySelector("#detailTitle");
if (detailTitle) {
  // Read the item ID from the Details link; default to the featured study.
  const id = Number(new URLSearchParams(window.location.search).get("id"));
  const item = items.find(entry => entry.id === id) || items[0];
  detailTitle.textContent = item.title;
  document.title = item.title + " — FORM / FUTURE";
  document.querySelector("#detailCategory").textContent = item.category.toUpperCase() + " / ISSUE 002";
  document.querySelector("#detailLead").textContent = item.description;
  const detailImage = document.querySelector("#detailImage");
  detailImage.src = item.image;
  detailImage.alt = item.alt;
  document.querySelector("#detailOverview").textContent = item.overview;
  document.querySelector("#detailMore").textContent = item.description;
  document.querySelector("#metaCategory").textContent = item.category;
  document.querySelector("#metaDate").textContent = item.date + " 2026";
  document.querySelector("#metaLocation").textContent = item.location + " / The Foundry, Toronto (fictional)";
  document.querySelector("#metaMaterials").textContent = item.materials;
  const readMoreBtn = document.querySelector("#readMoreBtn");
  const extraText = document.querySelector("#extraText");
  // Expand or collapse the additional details and update accessibility state.
  readMoreBtn.addEventListener("click", () => {
    const hidden = extraText.classList.toggle("d-none");
    readMoreBtn.textContent = hidden ? "Read more" : "Show less";
    readMoreBtn.setAttribute("aria-expanded", !hidden);
  });
}

const form = document.querySelector("#contactForm");
if (form) {
  const message = document.querySelector("#message");
  const charCount = document.querySelector("#charCount");
  const confirmBox = document.querySelector("#confirmBox");
  // Display the live message length.
  function updateCharCount() {
    charCount.textContent = `${message.value.length} / ${message.maxLength} characters`;
  }
  message.addEventListener("input", updateCharCount);

  // Display or clear the error associated with one input.
  function checkField(input) {
    let error = "";
    if (input.validity.valueMissing || (input.type !== "checkbox" && !input.value.trim())) {
      error = input.type === "checkbox" ? "Please tick this box." : "This field is required.";
    } else if (input.validity.typeMismatch) {
      error = "Enter a valid email address.";
    } else if (input === message && input.value.trim().length < 10) {
      error = "Write at least 10 characters.";
    }
    input.classList.toggle("is-invalid", Boolean(error));
    input.setAttribute("aria-invalid", Boolean(error));
    document.querySelector(`#${input.id}Feedback`).textContent = error;
    return !error;
  }
  // Validate the demo form without sending personal information.
  form.addEventListener("submit", event => {
    event.preventDefault();
    confirmBox.textContent = "";
    let allGood = true;
    form.querySelectorAll("[required]").forEach(field => {
      if (!checkField(field)) {
        allGood = false;
      }
    });
    if (!allGood) {
      form.querySelector(".is-invalid").focus();
      return;
    }
    const name = document.querySelector("#firstName").value.trim();
    confirmBox.textContent = `Thanks, ${name}! Your demo inquiry is complete. No message was sent.`;
    form.reset();
    updateCharCount();
  });
  // Clear or update validation errors as the visitor corrects a field.
  form.addEventListener("input", event => {
    if (event.target.classList.contains("is-invalid")) {
      checkField(event.target);
    }
  });
}
