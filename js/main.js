(() => {
  const root = document.documentElement;
  // Light-first default (brighter site). Toggle still available.
  const stored = localStorage.getItem("valire-theme");
  const initial = stored === "dark" ? "dark" : "light";
  if (!stored) localStorage.setItem("valire-theme", "light");
  root.setAttribute("data-theme", initial);

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("valire-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#1a0f0a" : "#f7f4ef");
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    });
  };

  applyTheme(initial);

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  });

  const header = document.querySelector(".site-header");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  const loader = document.querySelector(".page-loader");
  const yearEls = document.querySelectorAll("[data-year]");

  yearEls.forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  const raw = location.pathname.replace(/\/+$/, "") || "/";
  const path = raw.endsWith(".html")
    ? raw.split("/").pop().replace(".html", "") || "index"
    : raw === "/"
      ? "index"
      : raw.split("/").filter(Boolean).pop();

  document.querySelectorAll("[data-nav]").forEach((link) => {
    const href = (link.getAttribute("href") || "").replace(/\/+$/, "");
    const key =
      href === "/" || href === "" || href.endsWith("index.html")
        ? "index"
        : href.split("/").filter(Boolean).pop();
    if (key === path) link.classList.add("is-active");
  });

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 16);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (mobileNav) {
    const setOpen = (open) => {
      mobileNav.classList.toggle("is-open", open);
      document.querySelectorAll("[data-nav-toggle]").forEach((btn) => {
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.body.style.overflow = open ? "hidden" : "";
    };

    document.querySelectorAll("[data-nav-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => setOpen(!mobileNav.classList.contains("is-open")));
    });

    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setOpen(false));
    });
  }

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  window.addEventListener("load", () => {
    if (loader) setTimeout(() => loader.classList.add("is-done"), 200);
  });

  const form = document.querySelector("[data-contact-form]");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = form.querySelector("[data-form-status]");
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const message = String(data.get("message") || "").trim();

      if (!name || !email || !message) {
        if (status) {
          status.textContent = "Please complete all fields.";
          status.className = "mt-4 text-sm text-red-600";
        }
        return;
      }

      if (status) {
        status.textContent = "Thank you. Your message has been noted — we will respond shortly.";
        status.className = "mt-4 text-sm";
        status.style.color = "var(--gold)";
      }
      form.reset();
    });
  }
})();
