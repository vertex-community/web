(() => {
  "use strict";

  window.__vertexCommuneReady = true;

  const root = document.documentElement;
  const body = document.body;
  const header = document.querySelector("[data-header]");
  const progressBar = document.querySelector(".scroll-progress span");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector("#mobile-menu");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll state + reading progress ---------- */

  let scrollTicking = false;

  const updateScrollState = () => {
    const y = window.scrollY || window.pageYOffset;
    const viewport = window.innerHeight;
    const pageHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    const max = Math.max(1, pageHeight - viewport);

    if (header) {
      header.classList.toggle("is-scrolled", y > 26);
    }

    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
    }

    scrollTicking = false;
  };

  const requestScrollUpdate = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollState);
    }
  };

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  updateScrollState();

  /* ---------- Mobile menu ---------- */

  let menuOpen = false;

  const focusableInMenu = () =>
    mobileMenu
      ? Array.from(mobileMenu.querySelectorAll("a[href], button:not([disabled])"))
      : [];

  const setMenu = (open, returnFocus = false) => {
    if (!mobileMenu || !menuToggle) return;
    menuOpen = open;
    body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    mobileMenu.setAttribute("aria-hidden", String(!open));

    if (open) {
      window.setTimeout(() => {
        const first = focusableInMenu()[0];
        if (first) first.focus({ preventScroll: true });
      }, 120);
    } else if (returnFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => setMenu(!menuOpen));

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (!menuOpen) return;

      if (event.key === "Escape") {
        event.preventDefault();
        setMenu(false, true);
        return;
      }

      if (event.key !== "Tab") return;

      const focusables = [menuToggle, ...focusableInMenu()];
      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900 && menuOpen) setMenu(false);
    });
  }

  /* ---------- Reveal on scroll ---------- */

  const revealElements = Array.from(document.querySelectorAll(".reveal"));

  revealElements.forEach((element) => {
    const delay = element.getAttribute("data-delay");
    if (delay) {
      element.style.setProperty("--delay", `${delay}ms`);
    }
  });

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  /* ---------- Active navigation ---------- */

  const navLinks = Array.from(document.querySelectorAll(".desktop-nav a"));
  const navSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && navSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );

    navSections.forEach((section) => navObserver.observe(section));
  }

  /* ---------- Hero visual parallax ---------- */

  const hero = document.querySelector(".hero");
  const heroVisual = document.querySelector(".hero-visual");
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  if (hero && heroVisual && finePointer && !prefersReducedMotion) {
    let parallaxFrame = null;

    hero.addEventListener(
      "pointermove",
      (event) => {
        if (parallaxFrame) window.cancelAnimationFrame(parallaxFrame);
        parallaxFrame = window.requestAnimationFrame(() => {
          const rect = hero.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          heroVisual.style.setProperty("--px", (x * 18).toFixed(2));
          heroVisual.style.setProperty("--py", (y * 14).toFixed(2));
          parallaxFrame = null;
        });
      },
      { passive: true }
    );

    hero.addEventListener("pointerleave", () => {
      heroVisual.style.setProperty("--px", "0");
      heroVisual.style.setProperty("--py", "0");
    });
  }

  /* ---------- Particle halo ---------- */

  const particleCanvas = document.querySelector("[data-particles]");
  const stage = document.querySelector("[data-vertex]");

  if (particleCanvas && stage && particleCanvas.getContext) {
    const context = particleCanvas.getContext("2d");
    const palette = ["#ef3b52", "#8a4df5", "#b98cff", "#ff8fa0"];
    const particles = [];
    const count = 3200;
    let width = 0;
    let height = 0;
    let rafId = null;
    let startedAt = 0;

    for (let i = 0; i < count; i += 1) {
      const isDust = Math.random() < 0.08;
      const angle = Math.random() * Math.PI * 2;
      let dx = 0;
      let dy = 0;

      if (isDust) {
        do {
          dx = (Math.random() * 2 - 1) * 0.42;
          dy = (Math.random() * 2 - 1) * 0.42;
        } while (Math.abs(dx) + Math.abs(dy) > 0.42);
      }

      particles.push({
        isDust,
        angle,
        dx,
        dy,
        base: isDust ? 0 : 0.36 + Math.random() * 0.1,
        size: isDust ? 0.35 + Math.random() * 0.55 : 0.6 + Math.random() * 1.1,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: isDust ? 0.06 + Math.random() * 0.14 : 0.2 + Math.random() * 0.45,
        wobble: 0.002 + Math.random() * 0.009,
        phase: Math.random() * Math.PI * 2
      });
    }

    const resizeParticles = () => {
      const rect = stage.getBoundingClientRect();
      const size = Math.round(Math.min(rect.width, rect.height));
      if (!size) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = size;
      height = size;
      particleCanvas.width = Math.round(size * dpr);
      particleCanvas.height = Math.round(size * dpr);
      particleCanvas.style.width = `${size}px`;
      particleCanvas.style.height = `${size}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (prefersReducedMotion) drawParticles(0);
    };

    const drawParticles = (now) => {
      if (!width) return;

      const t = (now - startedAt) * 0.00022;
      const center = width / 2;

      context.globalCompositeOperation = "source-over";
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";

      for (const particle of particles) {
        let x;
        let y;

        if (particle.isDust) {
          x = center + particle.dx * width;
          y = center + particle.dy * width;
        } else {
          const angle =
            particle.angle + Math.sin(t * 0.4 + particle.phase) * 0.003;
          const denominator = Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle));
          const radius =
            ((particle.base + Math.sin(t * 1.2 + particle.phase) * particle.wobble) /
              denominator) *
            width;
          x = center + Math.cos(angle) * radius;
          y = center + Math.sin(angle) * radius;
        }

        const alpha =
          particle.alpha * (0.72 + 0.28 * Math.sin(t * 2.2 + particle.phase));

        context.globalAlpha = Math.min(1, alpha);
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(x, y, particle.size, 0, Math.PI * 2);
        context.fill();
      }

      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
    };

    const animateParticles = (now) => {
      if (!document.hidden && stage.offsetParent !== null) {
        drawParticles(now);
      }
      rafId = window.requestAnimationFrame(animateParticles);
    };

    resizeParticles();

    if (prefersReducedMotion) {
      drawParticles(0);
    } else {
      startedAt = performance.now();
      rafId = window.requestAnimationFrame(animateParticles);
    }

    window.addEventListener("resize", resizeParticles, { passive: true });

    if ("ResizeObserver" in window) {
      const particleObserver = new ResizeObserver(resizeParticles);
      particleObserver.observe(stage);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !prefersReducedMotion && !rafId) {
        startedAt = performance.now();
        rafId = window.requestAnimationFrame(animateParticles);
      }
    });
  }

  /* ---------- Year ---------- */

  const year = document.querySelector("[data-year]");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
