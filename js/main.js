/**
 * Shrey Vora Portfolio — Vanilla JS Interactions
 * Handles mobile navigation, scroll reveals, work filters, project detail hydration, and contact helpers.
 */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initScrollReveal();
  initWorkFilters();
  initProjectDetail();
  initContactActions();
});

/* --------------------------------------------------------------------------
   1. Accessible Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggleBtn = document.querySelector(".menu-toggle");
  const mobileDrawer = document.getElementById("mobile-nav");
  if (!toggleBtn || !mobileDrawer) return;

  const setOpen = (isOpen) => {
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer.classList.toggle("is-open", isOpen);
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  toggleBtn.addEventListener("click", () => {
    const currentlyOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    setOpen(!currentlyOpen);
  });

  mobileDrawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggleBtn.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggleBtn.focus();
    }
  });
}

/* --------------------------------------------------------------------------
   2. Subtle Scroll Reveal (IntersectionObserver)
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   3. Work Page Category Filtering
   -------------------------------------------------------------------------- */
function initWorkFilters() {
  const filterButtons = document.querySelectorAll("[data-filter]");
  const projectCards = document.querySelectorAll("[data-category]");
  if (!filterButtons.length || !projectCards.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter");

      filterButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");

      projectCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const shouldShow = selected === "all" || category === selected;
        card.style.display = shouldShow ? "" : "none";
      });
    });
  });
}

/* --------------------------------------------------------------------------
   4. Project Detail Page Hydration (?id=...)
   -------------------------------------------------------------------------- */
function initProjectDetail() {
  const container = document.getElementById("project-detail-root");
  if (!container || !window.PORTFOLIO_PROJECTS) return;

  const params = new URLSearchParams(window.location.search);
  const projectId = params.get("id") || window.PORTFOLIO_PROJECTS[0].id;
  const projects = window.PORTFOLIO_PROJECTS;
  const currentIndex = projects.findIndex((p) => p.id === projectId);
  const project = currentIndex >= 0 ? projects[currentIndex] : projects[0];

  document.title = `${project.title} — Shrey Vora`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", project.summary);

  document.getElementById("pd-index").textContent = `ISSUE // ${project.index}`;
  document.getElementById("pd-category").textContent = project.categoryLabel;
  document.getElementById("pd-title").textContent = project.title;
  document.getElementById("pd-summary").textContent = project.summary;
  document.getElementById("pd-role").textContent = project.role;
  document.getElementById("pd-team").textContent = project.team;
  document.getElementById("pd-year").textContent = project.year;
  document.getElementById("pd-problem").textContent = project.problem;
  document.getElementById("pd-solution").textContent = project.solution;
  document.getElementById("pd-visual-title").textContent = project.shortTitle;

  const techList = document.getElementById("pd-tech");
  techList.innerHTML = project.tech.map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join("");

  const highlightsList = document.getElementById("pd-highlights");
  highlightsList.innerHTML = project.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  const linksContainer = document.getElementById("pd-links");
  const linksHtml = [];
  if (project.repoUrl) {
    linksHtml.push(
      `<a class="btn btn-primary" href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer">View on GitHub ↗</a>`
    );
  }
  if (project.liveUrl) {
    linksHtml.push(
      `<a class="btn btn-secondary" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer">Live Preview ↗</a>`
    );
  }
  linksHtml.push(`<a class="btn btn-secondary" href="work.html">← All Projects</a>`);
  linksContainer.innerHTML = linksHtml.join("");

  const noteEl = document.getElementById("pd-placeholder-note");
  if (project.placeholderNote) {
    noteEl.textContent = project.placeholderNote;
    noteEl.style.display = "block";
  } else {
    noteEl.style.display = "none";
  }

  // Next project navigation
  const nextProject = projects[( (currentIndex >= 0 ? currentIndex : 0) + 1 ) % projects.length];
  const nextLink = document.getElementById("pd-next-link");
  if (nextLink) {
    nextLink.href = `project.html?id=${encodeURIComponent(nextProject.id)}`;
    nextLink.querySelector("[data-next-title]").textContent = nextProject.title;
  }
}

/* --------------------------------------------------------------------------
   5. Contact Page Helpers (Copy Email + Mailto Form Fallback)
   -------------------------------------------------------------------------- */
function initContactActions() {
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = "shreyvora40@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        const original = copyBtn.textContent;
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => {
          copyBtn.textContent = original;
        }, 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("c-name").value.trim();
      const email = document.getElementById("c-email").value.trim();
      const subject = document.getElementById("c-subject").value.trim() || "Portfolio Inquiry";
      const message = document.getElementById("c-message").value.trim();

      const body = `Hi Shrey,%0D%0A%0D%0AFrom: ${encodeURIComponent(name)} (${encodeURIComponent(email)})%0D%0A%0D%0A${encodeURIComponent(message)}`;
      window.location.href = `mailto:shreyvora40@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

