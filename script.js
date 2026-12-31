(() => {
  "use strict";

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const header = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");

  // ---------------------------------------------------------------------------
  // Mobile Navigation Drawer
  // ---------------------------------------------------------------------------
  if (menuToggle && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navLinks.classList.contains("open")) {
        closeMenu();
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        navLinks.classList.contains("open") &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Dynamic Copyright Year
  // ---------------------------------------------------------------------------
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ---------------------------------------------------------------------------
  // Scroll Reveal Animations (IntersectionObserver)
  // ---------------------------------------------------------------------------
  const revealItems = document.querySelectorAll(".reveal, .reveal-stagger");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // ---------------------------------------------------------------------------
  // Sticky Header Shadow, Scroll Progress Bar & Active Section Highlight
  // ---------------------------------------------------------------------------
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));

  let ticking = false;
  function updateOnScroll() {
    const scrollY = window.scrollY;

    // Header shadow
    if (header) {
      header.classList.toggle("scrolled", scrollY > 12);
    }

    // Scroll progress bar
    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      scrollProgress.style.width = `${pct}%`;
    }

    // Active nav link
    const scrollPosition = scrollY + 140;
    let currentId = "home";

    // If near the very bottom of the page, highlight Contact
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
      currentId = sections[sections.length - 1]?.id || "contact";
    } else {
      for (const section of sections) {
        if (section.offsetTop <= scrollPosition) {
          currentId = section.id;
        }
      }
    }

    navAnchors.forEach((anchor) => {
      const isActive = anchor.getAttribute("href") === `#${currentId}`;
      anchor.classList.toggle("active", isActive);
      if (isActive) {
        anchor.setAttribute("aria-current", "location");
      } else {
        anchor.removeAttribute("aria-current");
      }
    });

    ticking = false;
  }

  function requestScrollUpdate() {
    if (!ticking) {
      window.requestAnimationFrame(updateOnScroll);
      ticking = true;
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  updateOnScroll();

  // ---------------------------------------------------------------------------
  // Interactive Filter Helper (Skills & Projects)
  // ---------------------------------------------------------------------------
  function setupFilter(filterContainerId, gridId) {
    const filterBar = document.getElementById(filterContainerId);
    const grid = document.getElementById(gridId);
    if (!filterBar || !grid) return;

    const buttons = Array.from(filterBar.querySelectorAll(".filter-btn"));
    const cards = Array.from(grid.children);

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.dataset.filter || "all";

        buttons.forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle("active", isCurrent);
          b.setAttribute("aria-selected", String(isCurrent));
        });

        cards.forEach((card) => {
          const matches = selected === "all" || card.dataset.category === selected;
          card.classList.toggle("is-hidden", !matches);
        });
      });
    });
  }

  setupFilter("skillFilters", "skillGrid");
  setupFilter("projectFilters", "projectGrid");

  // ---------------------------------------------------------------------------
  // One-Click Copy Email Button
  // ---------------------------------------------------------------------------
  const copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.copy || "aidaks066@gmail.com";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const tempInput = document.createElement("input");
          tempInput.value = email;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand("copy");
          document.body.removeChild(tempInput);
        }
        const originalText = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = originalText;
        }, 2000);
      } catch {
        copyBtn.textContent = "aidaks066@gmail.com";
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Interactive Contact Form (Formspree Direct Email + Graceful Fallback)
  // ---------------------------------------------------------------------------
  // Replace YOUR_FORM_ID with your actual Formspree form ID from https://formspree.io
  const FORMSPREE_ENDPOINT = "https://formspree.io/f/xnpvrzyd";

  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");

  if (contactForm && formFeedback) {
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const submitLabel = submitBtn?.querySelector("span");

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = document.getElementById("contactName")?.value.trim() || "";
      const email = document.getElementById("contactEmail")?.value.trim() || "";
      const subject = document.getElementById("contactSubject")?.value.trim() || "";
      const message = document.getElementById("contactMessage")?.value.trim() || "";

      formFeedback.classList.remove("error");

      if (!name || !email || !subject || !message) {
        formFeedback.textContent = "Please fill in all fields before sending your message.";
        formFeedback.classList.add("error");
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        formFeedback.textContent = "Please enter a valid email address.";
        formFeedback.classList.add("error");
        return;
      }

      const endpoint = contactForm.getAttribute("action") || FORMSPREE_ENDPOINT;
      const isFormspreeConfigured = endpoint && !endpoint.includes("YOUR_FORM_ID");

      if (!isFormspreeConfigured) {
        // Fallback to mailto until the user adds their Formspree Form ID
        const mailtoBody = `Name: ${name}\nEmail: ${email}\n\n${message}`;
        const mailtoUrl = `mailto:aidaks066@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;
        formFeedback.textContent = "Opening your email client to send the message. Thank you for reaching out!";
        window.location.href = mailtoUrl;
        contactForm.reset();
        return;
      }

      // Submit directly via Formspree AJAX so visitors stay on the page
      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending...";
      formFeedback.textContent = "";

      try {
        const formData = new FormData(contactForm);
        formData.set("_subject", `Portfolio Contact: ${subject}`);

        const response = await fetch(endpoint, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" }
        });

        if (response.ok) {
          formFeedback.textContent = "Message sent successfully! Thank you for reaching out — I'll get back to you soon.";
          contactForm.reset();
        } else {
          const data = await response.json().catch(() => null);
          const errorMsg = data?.errors?.map((e) => e.message).join(", ");
          formFeedback.textContent = errorMsg || "Something went wrong while sending. Please try emailing aidaks066@gmail.com directly.";
          formFeedback.classList.add("error");
        }
      } catch {
        formFeedback.textContent = "Network error. Please check your connection or email aidaks066@gmail.com directly.";
        formFeedback.classList.add("error");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "Send Message";
      }
    });
  }
})();
