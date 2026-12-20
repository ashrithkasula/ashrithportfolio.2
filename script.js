/* ==========================================================
   ASHRITH GOUD — INTERACTIONS & MOTION
   No external JavaScript libraries required.
   ========================================================== */
(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  // Footer year
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const nav = $("#nav");
  const navLinks = $$(".nav-link");

  function closeMenu() {
    if (!menuToggle || !nav) return;
    nav.classList.remove("open");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuToggle.classList.toggle("open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
    navLinks.forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("click", event => {
      if (nav.classList.contains("open") &&
          !nav.contains(event.target) &&
          !menuToggle.contains(event.target)) closeMenu();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  // Header, progress bar and back-to-top
  const header = $("#header");
  const progress = $("#progress");
  const backTop = $("#backTop");
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) progress.style.width = `${percent}%`;
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
    if (backTop) backTop.classList.toggle("visible", window.scrollY > 500);
    scrollTicking = false;
  }

  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollUI();

  if (backTop) {
    backTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  // Scroll reveal — reveal immediately if IntersectionObserver is unavailable
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Active section navigation
  const pageSections = $$("main section[id]");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    pageSections.forEach(section => sectionObserver.observe(section));
  }

  // Rotating role labels
  const roleText = $("#roleText");
  const roles = [
    "AI-FOCUSED DEVELOPER",
    "SOFTWARE ENGINEER IN MAKING",
    "FULL-STACK LEARNER",
    "FUTURE FDE",
    "CREATIVE PROBLEM SOLVER"
  ];
  if (roleText && !reducedMotion) {
    let index = 0;
    window.setInterval(() => {
      roleText.classList.add("changing");
      window.setTimeout(() => {
        index = (index + 1) % roles.length;
        roleText.textContent = roles[index];
        roleText.classList.remove("changing");
      }, 220);
    }, 2600);
  }

  // Pointer spotlight for cards
  $$(".skill-card, .project-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      if (event.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--mouse-x");
      card.style.removeProperty("--mouse-y");
    });
  });

  // 3D tilt for project cards
  if (finePointer && !reducedMotion) {
    $$("[data-tilt]").forEach(card => {
      let frame = null;
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 7;
        const rotateX = (0.5 - y) * 6;
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });
      });
      card.addEventListener("pointerleave", () => {
        if (frame) cancelAnimationFrame(frame);
        card.style.transform = "";
      });
    });
  }

  // Subtle magnetic hover on buttons
  if (finePointer && !reducedMotion) {
    $$(".magnetic").forEach(element => {
      element.addEventListener("pointermove", event => {
        const rect = element.getBoundingClientRect();
        const dx = event.clientX - rect.left - rect.width / 2;
        const dy = event.clientY - rect.top - rect.height / 2;
        element.style.translate = `${dx * 0.055}px ${dy * 0.08}px`;
      });
      element.addEventListener("pointerleave", () => {
        element.style.translate = "";
      });
    });
  }

  // Interactive hero illustration follows pointer
  const heroVisual = $("#heroVisual");
  const codeWindow = $(".code-window", heroVisual || document);
  if (heroVisual && codeWindow && finePointer && !reducedMotion) {
    heroVisual.addEventListener("pointermove", event => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      codeWindow.style.transform =
        `rotateY(${-8 + x * 12}deg) rotateX(${3 - y * 9}deg) translateY(-3px)`;
    });
    heroVisual.addEventListener("pointerleave", () => {
      codeWindow.style.transform = "";
    });
  }

  // Animated particle network background
  const canvas = $("#particle-canvas");
  const ctx = canvas?.getContext("2d", { alpha: true });
  if (canvas && ctx) {
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let animationFrame = 0;
    let lastFrame = 0;
    const pointer = { x: -1000, y: -1000, active: false };

    const particleAmount = () => {
      if (window.innerWidth < 600) return 28;
      if (window.innerWidth < 1000) return 48;
      return 68;
    };

    function resizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.7);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from({ length: particleAmount() }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        radius: Math.random() * 1.35 + 0.45,
        alpha: Math.random() * 0.38 + 0.12
      }));
      if (reducedMotion) drawFrame(0, true);
    }

    function drawFrame(timestamp, staticFrame = false) {
      if (!staticFrame) {
        animationFrame = requestAnimationFrame(drawFrame);
        if (timestamp - lastFrame < 32) return;
        lastFrame = timestamp;
      }

      ctx.clearRect(0, 0, width, height);
      const linkDistance = width < 600 ? 95 : 135;

      particles.forEach(p => {
        if (!staticFrame) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -5 || p.x > width + 5) p.vx *= -1;
          if (p.y < -5 || p.y > height + 5) p.vy *= -1;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance > 0 && distance < 115) {
              const force = (115 - distance) / 115;
              p.x += (dx / distance) * force * 1.1;
              p.y += (dy / distance) * force * 1.1;
            }
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(133, 190, 255, ${p.alpha})`;
        ctx.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance < linkDistance) {
            const opacity = (1 - distance / linkDistance) * 0.16;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(111, 154, 255, ${opacity})`;
            ctx.lineWidth = 0.65;
            ctx.stroke();
          }
        }
      }
    }

    function startAnimation() {
      if (!reducedMotion && !document.hidden && !animationFrame) {
        animationFrame = requestAnimationFrame(drawFrame);
      }
    }

    function stopAnimation() {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }

    window.addEventListener("pointermove", event => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    }, { passive: true });

    window.addEventListener("pointerout", event => {
      if (!event.relatedTarget) pointer.active = false;
    });

    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAnimation();
      else startAnimation();
    });

    resizeCanvas();
    startAnimation();
  }

  console.info("Ashrith Goud portfolio initialized.");
})();
