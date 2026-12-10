// ===================================================
// Portfolio script: JSON -> fetch() -> DOM rendering
// ===================================================

// Relative path so it works on GitHub Pages (no leading "/")
const DATA_URL = "data/portfolio.json";

// Page elements we use often
const mainEl = document.getElementById("main");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");

// Keeps all projects so the filter buttons can re-render them
// Projects state: the top filter bar and the card tags share ONE selection
let activeTech = "All"; // "All" = nothing selected
let projectViews = [];  // one entry per card: { project, card, image, defaultImage, swappable, tags }
let filterButtons = []; // buttons in the top filter bar

// ---------- Small helper: create an element with optional class and text ----------
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

// ---------- 1. Load the JSON ----------
async function loadPortfolio() {
  try {
    const response = await fetch(DATA_URL);

    // Check that the response is OK before parsing
    if (!response.ok) {
      throw new Error("Could not load " + DATA_URL + " (status " + response.status + ")");
    }

    const data = await response.json(); // parse JSON
    renderPortfolio(data);

    // Success: hide loading text and show the sections
    loadingEl.hidden = true;
    mainEl.classList.remove("is-loading");
  } catch (error) {
    // Failure: hide loading text and show a readable error
    console.error(error);
    loadingEl.hidden = true;
    errorEl.hidden = false;
    errorEl.textContent =
      "Sorry, the portfolio could not be loaded (" + error.message + "). Please check that data/portfolio.json exists and is valid, then refresh the page.";
  }
}

// ---------- 2. Render every section ----------
function renderPortfolio(data) {
  renderHero(data.personalInfo);
  renderAbout(data.personalInfo);
  renderSkills(data.skills);
  renderProjects(data.projects);
  renderEducation(data.education);
  renderContact(data.personalInfo, data.socialLinks);
  renderFooter(data.personalInfo);
}

function renderHero(info) {
  document.title = info.fullName + " | Portfolio";
  document.getElementById("nav-brand").textContent = info.fullName;
  document.getElementById("hero-name").textContent = info.fullName;
  document.getElementById("hero-role").textContent = info.role;
  document.getElementById("hero-tagline").textContent = info.tagline;

  const image = document.getElementById("hero-image");
  image.src = info.profileImage;
  image.alt = info.profileImageAlt;

  const cta = document.getElementById("hero-cta");
  cta.textContent = info.ctaText;
  cta.href = info.ctaLink;

  const secondary = document.getElementById("hero-cta-secondary");
  secondary.textContent = info.secondaryCtaText;
  secondary.href = info.secondaryCtaLink;
}

function renderAbout(info) {
  const aboutText = document.getElementById("about-text");
  (info.about || []).forEach(function (paragraph) {
    aboutText.appendChild(createEl("p", "", paragraph));
  });

  const interests = document.getElementById("about-interests");
  (info.interests || []).forEach(function (interest) {
    interests.appendChild(createEl("li", "", interest));
  });

  document.getElementById("about-goals").textContent = info.goals || "";
}

// Skill pill -> Projects filter tag (names not listed here use their own name)
const SKILL_FILTERS = {
  "HTML5": "HTML",
  "CSS3": "CSS",
  "JavaScript": "JavaScript",
  "Python": "Python",
  "FastAPI": "FastAPI",
  "REST APIs": "REST API",
  "C Programming": "C",
  "Git & GitHub": "All"
};

// Apply the same filter as the Projects bar, then scroll to the section
function showProjectsFor(skill) {
  const wanted = SKILL_FILTERS[skill] || skill;
  const match = filterButtons.find(function (b) { return norm(b.textContent) === norm(wanted); });
  selectTech(match ? match.textContent : "All"); // no such tag: show every project
  document.getElementById("projects").scrollIntoView({ behavior: "smooth" });
}

function renderSkills(skills) {
  const container = document.getElementById("skills-list");

  skills.forEach(function (group) {
    const card = createEl("article", "card");
    card.appendChild(createEl("h3", "", group.category));

    const list = createEl("ul", "tag-list skill-tags");
    (group.items || []).forEach(function (item) {
      const li = createEl("li");
      if (typeof item === "object" && item !== null && item.url) {
        // Optional { "name": "...", "url": "..." } format: the pill becomes an external link
        const anchor = createEl("a", "skill-btn", item.name);
        anchor.href = item.url;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        li.appendChild(anchor);
      } else {
        const name = typeof item === "object" && item !== null ? item.name : item;
        const button = createEl("button", "skill-btn", name);
        button.type = "button";
        button.addEventListener("click", function () { showProjectsFor(name); });
        li.appendChild(button);
      }
      list.appendChild(li);
    });

    card.appendChild(list);
    container.appendChild(card);
  });
}

// Case-insensitive helpers: "php", "PHP" and " Php " all match
function norm(text) { return String(text).trim().toLowerCase(); }

function findTagImage(project, tech) {
  const images = project.tagImages || {};
  const key = Object.keys(images).find(function (k) { return norm(k) === norm(tech); });
  if (!key) return null;

  // An entry can be a plain path or an object like { src, alt }
  const entry = images[key];
  return typeof entry === "string"
    ? { src: entry, alt: project.title + " - " + key }
    : entry;
}

function renderProjects(projects) {
  const container = document.getElementById("projects-list");

  projectViews = projects.map(function (project) {
    const card = createEl("article", "card project-card");
    const defaultImage = { src: project.image, alt: project.imageAlt || project.title };
    const swappable = !!project.tagImages;

    const image = createEl("img");
    image.src = defaultImage.src;
    image.alt = defaultImage.alt;
    image.loading = "lazy";
    image.tabIndex = 0; // keyboard users can open the lightbox too
    image.setAttribute("role", "button");
    image.setAttribute("aria-haspopup", "dialog");
    if (swappable) setupSwappableImage(image);

    const body = createEl("div", "project-body");
    body.appendChild(createEl("h3", "", project.title));
    body.appendChild(createEl("p", "", project.description || ""));
    if ((project.highlights || []).length) {
      const points = createEl("ul", "project-highlights");
      project.highlights.forEach(function (text) { points.appendChild(createEl("li", "", text)); });
      body.appendChild(points);
    }

    const view = { project: project, card: card, image: image, defaultImage: defaultImage, swappable: swappable, tags: [], thumbs: [], activeTag: null };

    // Technology tags: clickable whenever this project's "tagImages" has an image for the tag
    const tech = createEl("ul", "tag-list");
    (project.technologies || []).forEach(function (name) {
      const item = findTagImage(project, name);
      if (!item) {
        tech.appendChild(createEl("li", "", name));
        return;
      }
      new Image().src = item.src; // preload
      const li = createEl("li", "tag-clickable");
      const button = createEl("button", "tag-btn", name);
      button.type = "button";
      button.setAttribute("aria-pressed", "false");
      // Click = lock this tag's picture (click it again to go back to the default image)
      button.addEventListener("click", function () { selectCardTag(view, name); });
      li.appendChild(button);
      tech.appendChild(li);
      view.tags.push({ li: li, button: button, name: name });
    });
    body.appendChild(tech);

    // The one "View Projects" button always uses this project's own "link" from the JSON (no "#" fallback)
    // Optional "Live Demo" button sits beside it when the project has a "liveDemo" URL
    if (project.link || project.liveDemo) {
      const actions = createEl("div", "project-actions");
      if (project.link) {
        const link = createEl("a", "button", "View Projects \u2197");
        link.href = project.link;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        actions.appendChild(link);
      }
      if (project.liveDemo) {
        const demo = createEl("a", "button button-demo", "Live Demo \u2197");
        demo.href = project.liveDemo;
        demo.target = "_blank";
        demo.rel = "noopener noreferrer";
        actions.appendChild(demo);
      }
      body.appendChild(actions);
    }

    // Top: main preview image, then a thumbnail strip (default + one per tag image)
    const preview = createEl("figure", "project-preview");
    image.classList.add("project-main-image");
    preview.appendChild(image);
    card.appendChild(preview);

    if (swappable) {
      const strip = createEl("div", "project-thumbs");
      view.thumbs = [];
      const addThumb = function (name, item, label) {
        const b = createEl("button", "thumb-btn");
        b.type = "button";
        b.setAttribute("aria-label", label);
        b.setAttribute("aria-pressed", "false");
        const t = createEl("img");
        t.src = item.src;
        t.alt = "";
        t.loading = "lazy";
        b.appendChild(t);
        b.addEventListener("click", function () { view.activeTag = name; applyView(view); syncFilterButtons(); });
        strip.appendChild(b);
        view.thumbs.push({ button: b, name: name });
      };
      addThumb(null, defaultImage, project.title + " - default preview");
      (project.technologies || []).forEach(function (name) {
        const item = findTagImage(project, name);
        if (item) addThumb(name, item, "Show " + name + " preview");
      });
      card.appendChild(strip);
    }

    card.appendChild(body);
    container.appendChild(card);
    return view;
  });

  buildFilterButtons(projects);
  selectTech("All");
}

// ---------- Clickable tags: switch a project card's image ----------
function setupSwappableImage(image) {
  image.classList.add("swappable");
  // Fade back in once the new picture has loaded (or failed to load)
  image.addEventListener("load", function () { image.classList.remove("is-fading"); });
  image.addEventListener("error", function () { image.classList.remove("is-fading"); });
}

function swapProjectImage(image, item) {
  clearTimeout(image.swapTimer);
  if (image.getAttribute("src") === item.src) { // already showing this picture
    image.alt = item.alt || "";
    image.classList.remove("is-fading");
    return;
  }
  image.classList.add("is-fading");              // fade out, then swap
  image.swapTimer = setTimeout(function () {
    image.alt = item.alt || "";
    image.src = item.src;
  }, 300);
}

// Paint ONE card from its own state: active tag pill + picture (src + alt)
function applyView(view) {
  view.tags.forEach(function (t) {
    const active = view.activeTag !== null && norm(t.name) === norm(view.activeTag);
    t.li.classList.toggle("is-active", active);
    t.button.setAttribute("aria-pressed", String(active));
  });
  view.thumbs.forEach(function (t) {
    const active = t.name === null ? view.activeTag === null : (view.activeTag !== null && norm(t.name) === norm(view.activeTag));
    t.button.classList.toggle("is-active", active);
    t.button.setAttribute("aria-pressed", String(active));
  });
  if (view.swappable) {
    const item = (view.activeTag !== null && findTagImage(view.project, view.activeTag)) || view.defaultImage;
    swapProjectImage(view.image, item);
  }
}

// Top filter bar: show matching cards, switch EVERY matching card, "All" resets all
function selectTech(tech) {
  activeTech = tech;
  const isAll = norm(tech) === "all";

  let shown = 0;
  projectViews.forEach(function (view) {
    const uses = (view.project.technologies || []).some(function (t) { return norm(t) === norm(tech); });
    view.card.hidden = !(isAll || uses);
    if (isAll || uses) shown++;
    view.activeTag = (!isAll && uses) ? tech : null;
    applyView(view);
  });

  document.getElementById("filter-status").textContent =
    isAll ? "Showing all projects" : "Showing project in " + tech;
  document.getElementById("projects-list").classList.toggle("is-detail", !isAll);

  syncFilterButtons();
}

// Card tag: change only this card (other cards and the filter are left alone)
function selectCardTag(view, name) {
  const same = view.activeTag !== null && norm(view.activeTag) === norm(name);
  view.activeTag = same ? null : name; // clicking the active tag again resets to the default image
  applyView(view);
  syncFilterButtons();
}

// Top bar highlight follows the cards: a technology button is active when every
// card that uses it shows it; "All" is active when no card has a tag selected.
function syncFilterButtons() {
  const anyActive = projectViews.some(function (v) { return v.activeTag !== null; });
  filterButtons.forEach(function (b) {
    const name = b.textContent;
    let pressed;
    if (norm(name) === "all") {
      pressed = !anyActive;
    } else {
      const users = projectViews.filter(function (v) {
        return (v.project.technologies || []).some(function (t) { return norm(t) === norm(name); });
      });
      pressed = users.length > 0 && users.every(function (v) {
        return v.activeTag !== null && norm(v.activeTag) === norm(name);
      });
    }
    b.setAttribute("aria-pressed", String(pressed));
  });
}

// ---------- Interactive feature: project filter bar (built from the JSON) ----------
function buildFilterButtons(projects) {
  const container = document.getElementById("filter-buttons");
  const technologies = ["All"];
  projects.forEach(function (project) {
    (project.technologies || []).forEach(function (tech) {
      if (!technologies.some(function (t) { return norm(t) === norm(tech); })) technologies.push(tech);
    });
  });

  filterButtons = technologies.map(function (tech) {
    const button = createEl("button", "", tech);
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", function () { selectTech(tech); });
    container.appendChild(button);
    return button;
  });
}

function renderEducation(education) {
  const container = document.getElementById("education-list");

  education.forEach(function (record) {
    const card = createEl("article", "card");
    card.appendChild(createEl("h3", "", record.program));
    card.appendChild(createEl("p", "", record.institution + " (" + record.dates + ")"));
    card.appendChild(createEl("p", "", record.description || ""));
    container.appendChild(card);
  });
}

function renderContact(info, socialLinks) {
  const email = document.getElementById("contact-email");
  email.textContent = info.email;
  email.href = "mailto:" + info.email;

  const phone = document.getElementById("contact-phone");
  if (info.phone) {
    phone.textContent = info.phone;
    phone.href = "tel:" + (info.phoneLink || info.phone.replace(/[^+\d]/g, ""));
  } else {
    phone.closest(".contact-item").hidden = true;
  }

  const list = document.getElementById("social-links");
  socialLinks.forEach(function (social) {
    const item = createEl("li");
    const link = createEl("a", "", social.name);
    link.href = social.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    item.appendChild(link);
    list.appendChild(item);
  });
}

function renderFooter() {
  const year = new Date().getFullYear();
  document.getElementById("footer-text").textContent =
    "\u00A9 " + year + " Adrian Betantos \u00B7 Butuan City, PH";
}

// ===================================================
// Interactive features
// ===================================================

// ---------- Feature 1: mobile hamburger menu ----------
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

menuToggle.addEventListener("click", function () {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close the menu after choosing a link
navLinks.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// ---------- Feature 2: dark / light mode ----------
const themeToggle = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
}

// Start with the saved choice (if any)
let savedTheme = "light";
try {
  savedTheme = localStorage.getItem("theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
} catch (e) { /* storage not available, use light */ }
applyTheme(savedTheme);

themeToggle.addEventListener("click", function () {
  const newTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(newTheme);
  try {
    localStorage.setItem("theme", newTheme);
  } catch (e) { /* ignore */ }
});

// ---------- Feature 3: project filter (see buildFilterButtons above) ----------

// ---------- Feature 4: back-to-top button ----------
const backToTop = document.getElementById("back-to-top");

window.addEventListener("scroll", function () {
  backToTop.hidden = window.scrollY < 300; // show after scrolling down a bit
});

backToTop.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ---------- Feature 5: active navigation link ----------
const navAnchors = document.querySelectorAll("#nav-links a[href^='#']");
const sectionsToWatch = document.querySelectorAll("main section[id]");

const navObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (!entry.isIntersecting) return;
    navAnchors.forEach(function (a) {
      const active = a.getAttribute("href") === "#" + entry.target.id;
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-40% 0px -55% 0px" });

sectionsToWatch.forEach(function (s) { navObserver.observe(s); });

// ---------- Feature 6: project image lightbox ----------
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const projectsList = document.getElementById("projects-list");
let lightboxTimer;

function openLightbox(source) {
  clearTimeout(lightboxTimer);
  lightboxImage.src = source.currentSrc || source.src; // whatever the card shows now
  lightboxImage.alt = source.alt;

  // Keep the page from shifting when its scrollbar disappears
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
  document.body.style.paddingRight = scrollbarWidth + "px";
  document.documentElement.classList.add("lightbox-lock");

  lightbox.showModal();
  void lightbox.offsetWidth; // apply the start state so the animation runs
  lightbox.classList.add("is-open");
}

function closeLightbox() {
  lightbox.classList.remove("is-open"); // fade out first
  clearTimeout(lightboxTimer);
  lightboxTimer = setTimeout(function () { lightbox.close(); }, 250);
}

projectsList.addEventListener("click", function (event) {
  if (event.target.matches(".project-main-image")) openLightbox(event.target);
});

projectsList.addEventListener("keydown", function (event) {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches(".project-main-image")) {
    event.preventDefault();
    openLightbox(event.target);
  }
});

// Close on the × button or the dark backdrop (anywhere except the image)
lightbox.addEventListener("click", function (event) {
  if (event.target !== lightboxImage) closeLightbox();
});

// Escape key
lightbox.addEventListener("cancel", function (event) {
  event.preventDefault();
  closeLightbox();
});

// Restore page scrolling however the dialog was closed
lightbox.addEventListener("close", function () {
  lightbox.classList.remove("is-open");
  document.documentElement.classList.remove("lightbox-lock");
  document.body.style.paddingRight = "";
});

// ---------- Start the app ----------
loadPortfolio();
