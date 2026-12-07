"use strict";

(() => {
  const SEMESTER_DATA = [
    { semester: 1, gpa: 9.86 },
    { semester: 2, gpa: 9.73 },
    { semester: 3, gpa: 9.80 },
    { semester: 4, gpa: 9.87 },
  ];

  const EMAIL_ADDRESS = "jeevananthan8507@gmail.com";
  const THEME_STORAGE_KEY = "portfolio-theme";

  /* ---------------- Theme Toggle ---------------- */
  const root = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
    return "dark";
  }

  function applyTheme(theme) {
    const safeTheme = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", safeTheme);
    if (themeIcon) {
      themeIcon.textContent = safeTheme === "dark" ? "☀" : "☾";
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        "aria-label",
        safeTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }
  }

  applyTheme(getSavedTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Ignore storage write errors
      }
    });
  }

  /* ---------------- Mobile Navigation ---------------- */
  const menuToggleBtn = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  function setMenuOpen(isOpen) {
    if (!siteNav || !menuToggleBtn) return;
    siteNav.classList.toggle("open", isOpen);
    menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
  }

  if (menuToggleBtn && siteNav) {
    menuToggleBtn.addEventListener("click", () => {
      const isOpen = !siteNav.classList.contains("open");
      setMenuOpen(isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });
  }

  /* ---------------- Active Section Highlight ---------------- */
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const matches = link.getAttribute("href") === `#${activeId}`;
            link.classList.toggle("active", matches);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
  }

  /* ---------------- Semester GPA & CGPA Tracker ---------------- */
  const chartContainer = document.getElementById("gpa-chart-view");
  const tableContainer = document.getElementById("gpa-table-view");
  const tableBody = document.getElementById("gpa-table-body");
  const gpaSummary = document.getElementById("gpa-summary");
  const heroCgpa = document.getElementById("hero-cgpa");
  const gpaViewButtons = Array.from(document.querySelectorAll("[data-gpa-view]"));

  let runningTotal = 0;
  const enrichedSemesters = SEMESTER_DATA.map((entry, idx) => {
    runningTotal += entry.gpa;
    const cumulativeCgpa = Number((runningTotal / (idx + 1)).toFixed(2));
    return {
      semester: entry.semester,
      gpa: entry.gpa,
      cgpa: cumulativeCgpa,
    };
  });

  const latestSemester = enrichedSemesters[enrichedSemesters.length - 1];
  if (heroCgpa && latestSemester) {
    heroCgpa.textContent = `${latestSemester.cgpa.toFixed(2)} / 10`;
  }

  function selectSemester(selectedSem) {
    const match = enrichedSemesters.find((item) => item.semester === selectedSem);
    if (!match || !gpaSummary) return;

    if (chartContainer) {
      const rows = Array.from(chartContainer.querySelectorAll(".gpa-row"));
      rows.forEach((row) => {
        row.classList.toggle("selected", Number(row.dataset.semester) === selectedSem);
      });
    }

    gpaSummary.textContent =
      `Semester ${match.semester} GPA: ${match.gpa.toFixed(2)} · ` +
      `Cumulative CGPA (Sem 1–${match.semester}): ${match.cgpa.toFixed(2)} / 10`;
  }

  if (chartContainer && tableBody) {
    enrichedSemesters.forEach((item) => {
      // Build chart row safely without innerHTML
      const rowBtn = document.createElement("button");
      rowBtn.type = "button";
      rowBtn.className = "gpa-row";
      rowBtn.dataset.semester = String(item.semester);

      const labelSpan = document.createElement("span");
      labelSpan.className = "gpa-label";
      labelSpan.textContent = `Semester ${item.semester}`;

      const progressEl = document.createElement("progress");
      progressEl.className = "gpa-progress";
      progressEl.max = 10;
      progressEl.value = item.gpa;
      progressEl.setAttribute("aria-label", `Semester ${item.semester} GPA ${item.gpa.toFixed(2)} out of 10`);

      const scoreSpan = document.createElement("span");
      scoreSpan.className = "gpa-score";
      scoreSpan.textContent = item.gpa.toFixed(2);

      rowBtn.append(labelSpan, progressEl, scoreSpan);
      rowBtn.addEventListener("click", () => selectSemester(item.semester));
      chartContainer.appendChild(rowBtn);

      // Build table row safely without innerHTML
      const tr = document.createElement("tr");
      const tdSem = document.createElement("td");
      tdSem.textContent = `Semester ${item.semester}`;
      const tdGpa = document.createElement("td");
      tdGpa.textContent = item.gpa.toFixed(2);
      const tdCgpa = document.createElement("td");
      tdCgpa.textContent = item.cgpa.toFixed(2);

      tr.append(tdSem, tdGpa, tdCgpa);
      tableBody.appendChild(tr);
    });

    if (latestSemester) {
      selectSemester(latestSemester.semester);
    }
  }

  gpaViewButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.getAttribute("data-gpa-view");
      const showTable = view === "table";

      gpaViewButtons.forEach((button) => {
        const isCurrent = button === btn;
        button.classList.toggle("active", isCurrent);
        button.setAttribute("aria-pressed", String(isCurrent));
      });

      if (chartContainer) chartContainer.classList.toggle("hidden", showTable);
      if (tableContainer) tableContainer.classList.toggle("hidden", !showTable);
    });
  });

  /* ---------------- Project Filter ---------------- */
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((button) => {
        button.classList.toggle("active", button === btn);
      });

      projectCards.forEach((card) => {
        const techList = (card.getAttribute("data-tech") || "").split(/\s+/);
        const visible = filter === "all" || techList.includes(filter);
        card.classList.toggle("hidden", !visible);
      });
    });
  });

  /* ---------------- Copy Email ---------------- */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(EMAIL_ADDRESS);
        } else {
          throw new Error("Clipboard API unavailable");
        }
        copyEmailBtn.textContent = "Copied!";
      } catch {
        copyEmailBtn.textContent = "Use mail link";
      }
      window.setTimeout(() => {
        copyEmailBtn.textContent = "Copy";
      }, 2000);
    });
  }

  /* ---------------- Safe Contact Form Validation ---------------- */
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  if (contactForm && formStatus) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameVal = (document.getElementById("sender-name")?.value || "").trim();
      const emailVal = (document.getElementById("sender-email")?.value || "").trim();
      const messageVal = (document.getElementById("sender-message")?.value || "").trim();

      formStatus.className = "form-status";

      if (nameVal.length < 2) {
        formStatus.textContent = "Please enter your name (at least 2 characters).";
        formStatus.classList.add("error");
        return;
      }

      if (!emailPattern.test(emailVal)) {
        formStatus.textContent = "Please enter a valid email address.";
        formStatus.classList.add("error");
        return;
      }

      if (messageVal.length < 5) {
        formStatus.textContent = "Please enter a brief message (at least 5 characters).";
        formStatus.classList.add("error");
        return;
      }

      // Render confirmation strictly with textContent to avoid XSS
      formStatus.textContent =
        `Thank you, ${nameVal}! Your message has been validated client-side ` +
        `(not stored or transmitted; please email ${EMAIL_ADDRESS} directly to send).`;
      formStatus.classList.add("success");
    });

    contactForm.addEventListener("reset", () => {
      formStatus.className = "form-status";
      formStatus.textContent = "";
    });
  }
})();

