if (
  window.location.pathname.length > 1 &&
  window.location.pathname.endsWith("/")
) {
  history.replaceState(
    null,
    "",
    window.location.pathname.slice(0, -1) +
      window.location.search +
      window.location.hash,
  );
}

function ensureSkipLink() {
  if (document.querySelector(".skip-link")) return;
  const main = document.querySelector("main");
  if (!main) return;
  if (!main.id) main.id = "main-content";
  const skipLink = document.createElement("a");
  skipLink.className = "skip-link";
  skipLink.href = `#${main.id}`;
  skipLink.textContent = "Skip to content";
  document.body.insertBefore(skipLink, document.body.firstChild);
}

async function loadComponent(id, file) {
  const element = document.getElementById(id);
  if (!element) return;
  try {
    const response = await fetch(file, { cache: "no-cache" });
    if (!response.ok) throw new Error(`Unable to load ${file}: ${response.status}`);
    element.innerHTML = await response.text();
  } catch (error) {
    element.setAttribute("data-component-error", file);
    console.error(error);
  }
}

function normalizePath(path) {
  if (!path || path === "/") return "/";
  return path.replace(/\/index\.html$/, "").replace(/\/$/, "");
}

function setActiveNavigation() {
  const currentPath = normalizePath(window.location.pathname);
  const navLinks = document.querySelectorAll(".nav-menu-links a, .footer a");
  navLinks.forEach((link) => {
    const linkPath = normalizePath(new URL(link.href, window.location.origin).pathname);
    if (linkPath === currentPath) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function initializeNavbar() {
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const navbar = document.querySelector(".navbar");

  if (!menuToggle || !navMenu) return;

  const setOpen = (open) => {
    navMenu.classList.toggle("active", open);
    document.body.classList.toggle("nav-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = !navMenu.classList.contains("active");
    setOpen(isOpen);
  });

  navMenu.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (link) setOpen(false);
  });

  document.addEventListener("click", (e) => {
    if (!navMenu.classList.contains("active")) return;
    if (!navbar.contains(e.target) && !navMenu.contains(e.target)) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navMenu.classList.contains("active")) {
      setOpen(false);
      menuToggle.focus();
    }
  });

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        navbar.classList.toggle("scrolled", window.scrollY > 50);
        ticking = false;
      });
      ticking = true;
    }
  });
}

function initializeScrollAnimations() {
  const animatedElements = document.querySelectorAll(
    "[data-animate], [data-animate-stagger], .section-heading",
  );
  if (!animatedElements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
  );

  animatedElements.forEach((el) => observer.observe(el));
}

function initializeReadinessQuiz() {
  const quizForm = document.getElementById("readiness-quiz");
  if (!quizForm) return;

  const questions = quizForm.querySelectorAll(".quiz-question");
  const resultSection = document.getElementById("quiz-result");
  const scoreEl = document.getElementById("quiz-score");
  const totalEl = document.getElementById("quiz-total");
  const verdictEl = document.getElementById("quiz-verdict");
  const answers = {};

  questions.forEach((q) => {
    const btns = q.querySelectorAll(".quiz-btn");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = q.dataset.question;
        const val = btn.dataset.value === "yes";
        answers[qid] = val;

        btns.forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");

        updateResult();
      });
    });
  });

  function updateResult() {
    const answered = Object.keys(answers).length;
    const total = questions.length;
    const yesCount = Object.values(answers).filter(Boolean).length;

    if (answered === total) {
      resultSection.style.display = "block";
      scoreEl.textContent = yesCount;
      totalEl.textContent = total;

      if (yesCount === total) {
        verdictEl.textContent = "All safeguarding requirements met. You are in a strong position for a Level 1 self-assessment.";
      } else if (yesCount >= total - 2) {
        verdictEl.textContent = "Close to meeting all requirements. A focused remediation effort should close the remaining gaps.";
      } else {
        verdictEl.textContent = "Several gaps remain. A structured assessment and remediation plan would help prioritize what to close first.";
      }
    }
  }

  const clearBtn = document.getElementById("quiz-clear");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      Object.keys(answers).forEach((k) => delete answers[k]);
      questions.forEach((q) => {
        q.querySelectorAll(".quiz-btn").forEach((b) => b.classList.remove("selected"));
      });
      resultSection.style.display = "none";
    });
  }
}

function initializeContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const honeypot = form.querySelector('[name="website"]');
    if (honeypot && honeypot.value) return;

    const consent = form.querySelector('[name="consent"]');
    if (consent && !consent.checked) {
      alert("Please agree to the privacy statement to submit your inquiry.");
      return;
    }

    const btn = form.querySelector('[type="submit"]');
    btn.textContent = "Sending...";
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = "Inquiry sent";
      form.reset();
    }, 1500);
  });
}

async function initializeSite() {
  ensureSkipLink();

  await Promise.all([
    loadComponent("navbar-container", "/components/navbar.html"),
    loadComponent("footer-container", "/components/footer.html"),
  ]);

  initializeNavbar();
  setActiveNavigation();
  initializeScrollAnimations();
  initializeReadinessQuiz();
  initializeContactForm();
}

initializeSite();
