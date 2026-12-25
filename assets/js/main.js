// Normalize trailing slash (keep root "/" intact)
if (window.location.pathname.length > 1 && window.location.pathname.endsWith("/")) {
  history.replaceState(
    null,
    "",
    window.location.pathname.slice(0, -1) + window.location.search + window.location.hash
  );
}

async function loadComponent(id, file) {
  const element = document.getElementById(id);
  if (!element) return;
  try {
    const response = await fetch(file, { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    element.innerHTML = await response.text();
  } catch (err) {
    console.error(`Failed to load component: ${file}`, err);
  }
}

function initializeNavbar() {
  const menuToggle = document.getElementById("menuToggle");
  const navDrawer = document.getElementById("navDrawer");
  const header = document.querySelector(".site-header");

  if (!menuToggle || !navDrawer) return;

  // Highlight active route in both inline desktop/tablet nav and mobile drawer
  const currentPath = window.location.pathname.replace(/\/index\.html$/, "") || "/";
  document.querySelectorAll(".nav-inline-link, .nav-drawer-item").forEach((link) => {
    const route = link.getAttribute("data-route");
    if (route === currentPath) {
      link.setAttribute("aria-current", "page");
    }
  });

  const setOpen = (open) => {
    navDrawer.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  };

  menuToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(!navDrawer.classList.contains("is-open"));
  });

  navDrawer.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      setOpen(false);
    }
  });

  document.addEventListener("click", (e) => {
    if (!navDrawer.classList.contains("is-open")) return;
    if (header && !header.contains(e.target)) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navDrawer.classList.contains("is-open")) {
      setOpen(false);
      menuToggle.focus();
    }
  });
}

function initializeCookieBanner() {
  const consentKey = "toekoms_cookie_consent";
  let banner = document.getElementById("cookieBanner");

  if (!banner) {
    banner = document.createElement("div");
    banner.id = "cookieBanner";
    banner.className = "cookie-consent-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Cookie preferences");
    banner.innerHTML = `
      <div class="cookie-content">
        <p>
          <strong>Privacy &amp; Cookies:</strong> We use essential cookies for site functionality and optional analytics cookies to understand which pages are useful.
        </p>
      </div>
      <div class="cookie-actions">
        <button type="button" class="cookie-btn cookie-btn-decline" id="cookieDeclineBtn">Decline</button>
        <button type="button" class="cookie-btn cookie-btn-accept" id="cookieAcceptBtn">Accept</button>
      </div>
    `;
    document.body.appendChild(banner);
  }

  const savedConsent = localStorage.getItem(consentKey);
  if (!savedConsent) {
    setTimeout(() => {
      banner.classList.add("is-visible");
    }, 600);
  }

  const acceptBtn = document.getElementById("cookieAcceptBtn");
  const declineBtn = document.getElementById("cookieDeclineBtn");
  const settingsBtn = document.getElementById("cookieSettingsBtn");

  if (acceptBtn) {
    acceptBtn.addEventListener("click", () => {
      localStorage.setItem(consentKey, "accepted");
      banner.classList.remove("is-visible");
    });
  }

  if (declineBtn) {
    declineBtn.addEventListener("click", () => {
      localStorage.setItem(consentKey, "declined");
      banner.classList.remove("is-visible");
    });
  }

  if (settingsBtn) {
    settingsBtn.addEventListener("click", (e) => {
      e.preventDefault();
      banner.classList.add("is-visible");
    });
  }
}

function initializeContactIntake() {
  const form = document.getElementById("intakeForm");
  if (!form) return;

  const loadTime = Date.now();
  let numA = 6;
  let numB = 3;
  let selectedTopic = "";

  const challengeEl = document.getElementById("ctChallengeLabel");
  const newChallengeBtn = document.getElementById("ctNewChallenge");
  const topicInput = document.getElementById("ctTopicInput");
  const topicButtons = form.querySelectorAll(".topic-pill");
  const statusEl = document.getElementById("ctFormStatus");

  const updateChallenge = () => {
    numA = 2 + Math.floor(Math.random() * 8);
    numB = 1 + Math.floor(Math.random() * 8);
    if (challengeEl) {
      challengeEl.textContent = `What is ${numA} plus ${numB}?`;
    }
  };

  if (challengeEl) {
    challengeEl.textContent = `What is ${numA} plus ${numB}?`;
  }

  if (newChallengeBtn) {
    newChallengeBtn.addEventListener("click", updateChallenge);
  }

  topicButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      topicButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      selectedTopic = btn.getAttribute("data-topic") || btn.textContent.trim();
      if (topicInput) topicInput.value = selectedTopic;
    });
  });

  // Pre-fill topic & note from URL query parameters if provided
  const params = new URLSearchParams(window.location.search);
  const preTopic = params.get("topic");
  const preNote = params.get("note");
  if (preTopic) {
    const match = Array.from(topicButtons).find(
      (btn) => (btn.getAttribute("data-topic") || btn.textContent.trim()).toLowerCase() === preTopic.toLowerCase()
    );
    if (match) match.click();
  }
  const detailInput = document.getElementById("ct-detail");
  if (preNote && detailInput && !detailInput.value.trim()) {
    detailInput.value = preNote;
  }

  const showStatus = (type, message) => {
    if (!statusEl) return;
    statusEl.className = `form-status-msg ${type === "error" ? "is-error" : "is-info"}`;
    statusEl.textContent = message;
    statusEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Clear previous invalid states
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));

    const honeypot = document.getElementById("ct-website");
    if (honeypot && honeypot.value.trim() !== "") {
      showStatus("error", "Automated submission detected. Please try again.");
      return;
    }

    if (Date.now() - loadTime < 2000) {
      showStatus("error", "Please take a moment to review your inquiry before submitting.");
      return;
    }

    const nameEl = document.getElementById("ct-name");
    const orgEl = document.getElementById("ct-org");
    const emailEl = document.getElementById("ct-email");
    const detailsEl = document.getElementById("ct-detail");
    const humanEl = document.getElementById("ct-human");
    const consentEl = document.getElementById("ct-consent");

    const errors = [];
    if (!nameEl || !nameEl.value.trim()) {
      nameEl?.classList.add("is-invalid");
      errors.push("Full name is required.");
    }
    if (!orgEl || !orgEl.value.trim()) {
      orgEl?.classList.add("is-invalid");
      errors.push("Organization is required.");
    }
    const emailVal = emailEl?.value.trim() || "";
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      emailEl?.classList.add("is-invalid");
      errors.push("A valid work email is required.");
    }
    if (!selectedTopic) {
      errors.push("Please select what you need help with.");
    }
    if (!detailsEl || !detailsEl.value.trim()) {
      detailsEl?.classList.add("is-invalid");
      errors.push("Please tell us more about your situation.");
    }
    const humanAnswer = parseInt(humanEl?.value.trim() || "", 10);
    if (Number.isNaN(humanAnswer) || humanAnswer !== numA + numB) {
      humanEl?.classList.add("is-invalid");
      errors.push("Please enter the correct verification sum.");
    }
    if (!consentEl || !consentEl.checked) {
      errors.push("Please agree to the privacy statement before sending.");
    }

    if (errors.length > 0) {
      showStatus("error", errors[0]);
      return;
    }

    // Frontend-only clean integration point
    const endpoint = form.getAttribute("data-endpoint");
    if (!endpoint) {
      showStatus(
        "info",
        "Your inquiry details are validated. Because this static site does not yet have a form provider endpoint configured, please email info@toekomsdigital.com directly or connect your form provider URL to #intakeForm[data-endpoint]."
      );
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      payload._replyto = emailVal;
      payload._subject = `New project inquiry: ${selectedTopic} — ${nameEl.value.trim()}`;
      const res = await fetch(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json", Accept: "application/json" }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && String(data.success) === "true") {
        form.reset();
        topicButtons.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-pressed", "false");
        });
        selectedTopic = "";
        updateChallenge();
        showStatus("info", "Success — your inquiry has been sent to info@toekomsdigital.com. You will hear back within one business day.");
      } else {
        showStatus(
          "error",
          data.message
            ? `Submission failed — ${data.message} Please email info@toekomsdigital.com directly.`
            : "Submission failed — we could not send your inquiry right now. Please email info@toekomsdigital.com directly."
        );
      }
    } catch {
      showStatus("error", "Submission failed — network error while sending your inquiry. Please email info@toekomsdigital.com directly.");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

function initializeReadinessCheck() {
  const container = document.getElementById("readinessQuestions");
  if (!container) return;

  const items = [
    { id: "ac1", text: "You limit system access to authorized users only, with named individual accounts.", ref: "Access control \u00b7 AC.L1-b.1.i" },
    { id: "ac2", text: "Former employees and contractors lose access the day they leave.", ref: "Access control \u00b7 AC.L1-b.1.ii" },
    { id: "ia1", text: "Every user has a unique login, and shared or generic accounts are not in use.", ref: "Identification & authentication \u00b7 IA.L1-b.1.v" },
    { id: "ia2", text: "Default vendor passwords have been changed on all systems and devices.", ref: "Identification & authentication \u00b7 IA.L1-b.1.vi" },
    { id: "sc1", text: "A firewall separates your internal network from the public internet.", ref: "System & communications \u00b7 SC.L1-b.1.x" },
    { id: "si1", text: "Antivirus or endpoint protection runs on every workstation and server.", ref: "System & information integrity \u00b7 SI.L1-b.1.xii" },
    { id: "si2", text: "Operating system and application updates are applied on a regular schedule.", ref: "System & information integrity \u00b7 SI.L1-b.1.xiv" },
    { id: "pe1", text: "Physical access to servers, network gear and work areas is restricted to staff.", ref: "Physical protection \u00b7 PE.L1-b.1.viii" }
  ];

  const answers = {};
  const countEl = document.getElementById("readinessYesCount");
  const totalEl = document.getElementById("readinessTotal");
  const barEl = document.getElementById("readinessBar");
  const verdictEl = document.getElementById("readinessVerdict");
  const noteEl = document.getElementById("readinessNote");
  const gapsWrap = document.getElementById("readinessGapsWrap");
  const gapsList = document.getElementById("readinessGapsList");
  const copyBtn = document.getElementById("readinessCopyBtn");
  const consultLink = document.getElementById("readinessConsultLink");
  const resetBtn = document.getElementById("readinessReset");

  const getUnmetItems = () => items.filter((q) => answers[q.id] === false);

  const renderResult = () => {
    const vals = Object.values(answers);
    const yesCount = vals.filter((v) => v === true).length;
    const answered = vals.length;
    const total = items.length;
    const pct = Math.round((yesCount / total) * 100);
    const unmet = getUnmetItems();

    if (countEl) countEl.textContent = String(yesCount);
    if (totalEl) totalEl.textContent = `of ${total} met`;
    if (barEl) barEl.style.width = `${pct}%`;

    let verdict;
    if (answered === 0) {
      verdict = "Answer the questions to see where you stand.";
    } else if (answered < total) {
      verdict = `Keep going \u2014 ${total - answered} left to answer.`;
    } else if (yesCount === total) {
      verdict = "A strong starting position. The next question is whether you can evidence each of these in writing, which is what an assessor will actually ask for.";
    } else if (yesCount >= 6) {
      verdict = "Close. A small number of gaps like these are usually straightforward to close, and are the cheapest kind to fix early.";
    } else if (yesCount >= 3) {
      verdict = "Meaningful gaps. These are common and fixable, but they will need a plan and documented evidence before an assessment.";
    } else {
      verdict = "Significant gaps. Worth treating as a project with a real timeline rather than a checklist to catch up on later.";
    }

    if (verdictEl) verdictEl.textContent = verdict;
    if (noteEl) {
      noteEl.textContent = answered === 0
        ? "Nothing answered yet."
        : `${answered} of ${total} answered \u00b7 ${pct}% of all requirements met`;
    }

    if (gapsWrap && gapsList) {
      gapsList.innerHTML = "";
      if (unmet.length > 0) {
        gapsWrap.hidden = false;
        unmet.forEach((g) => {
          const li = document.createElement("li");
          li.textContent = `${g.ref}: ${g.text}`;
          gapsList.appendChild(li);
        });
      } else {
        gapsWrap.hidden = true;
      }
    }

    if (consultLink) {
      if (answered > 0) {
        const gapRefs = unmet.map((g) => g.ref.split("\u00b7").pop().trim()).join(", ");
        const noteText = unmet.length > 0
          ? `CMMC Level 1 Readiness Check: ${yesCount} of ${total} met. Unmet controls: ${gapRefs}.`
          : `CMMC Level 1 Readiness Check: ${yesCount} of ${total} met. Looking to verify written evidence.`;
        consultLink.href = `/contact?topic=${encodeURIComponent("Compliance & CMMC")}&note=${encodeURIComponent(noteText)}`;
      } else {
        consultLink.href = `/contact?topic=${encodeURIComponent("Compliance & CMMC")}`;
      }
    }
  };

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const yesCount = Object.values(answers).filter((v) => v === true).length;
      const unmet = getUnmetItems();
      const lines = [
        `CMMC Level 1 Readiness Check: ${yesCount} of ${items.length} met`,
        ...(unmet.length ? ["Identified gaps:", ...unmet.map((g) => `- ${g.ref}: ${g.text}`)] : ["No gaps marked."])
      ];
      try {
        await navigator.clipboard.writeText(lines.join("\n"));
        copyBtn.textContent = "Copied";
        setTimeout(() => {
          copyBtn.textContent = "Copy summary";
        }, 1800);
      } catch {
        copyBtn.textContent = "Copy failed";
      }
    });
  }

  const renderQuestions = () => {
    container.innerHTML = "";
    items.forEach((q) => {
      const row = document.createElement("div");
      row.className = "readiness-q-row";

      const info = document.createElement("div");
      info.style.cssText = "display: flex; flex-direction: column; gap: 5px; flex-grow: 1;";

      const title = document.createElement("div");
      title.style.cssText = "font-size: 16.5px; font-weight: 500; line-height: 1.5;";
      title.textContent = q.text;

      const ref = document.createElement("div");
      ref.style.cssText = "font-size: 14px; color: #6B6A63;";
      ref.textContent = q.ref;

      info.appendChild(title);
      info.appendChild(ref);

      const actions = document.createElement("div");
      actions.className = "readiness-q-actions";

      const yesBtn = document.createElement("button");
      yesBtn.type = "button";
      yesBtn.className = `readiness-btn${answers[q.id] === true ? " is-yes" : ""}`;
      yesBtn.textContent = "Yes";
      yesBtn.setAttribute("aria-pressed", String(answers[q.id] === true));
      yesBtn.addEventListener("click", () => {
        answers[q.id] = true;
        renderQuestions();
        renderResult();
      });

      const noBtn = document.createElement("button");
      noBtn.type = "button";
      noBtn.className = `readiness-btn${answers[q.id] === false ? " is-no" : ""}`;
      noBtn.textContent = "Not yet";
      noBtn.setAttribute("aria-pressed", String(answers[q.id] === false));
      noBtn.addEventListener("click", () => {
        answers[q.id] = false;
        renderQuestions();
        renderResult();
      });

      actions.appendChild(yesBtn);
      actions.appendChild(noBtn);

      row.appendChild(info);
      row.appendChild(actions);
      container.appendChild(row);
    });
  };

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      Object.keys(answers).forEach((k) => delete answers[k]);
      renderQuestions();
      renderResult();
    });
  }

  renderQuestions();
  renderResult();
}

function initializeScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const targets = document.querySelectorAll(
    ".practice-card, .industry-home-cell, .industry-detail-card, .service-item-card, .training-path-card, .dark-feature-card, .green-feature-card, .light-cta-card, .warm-feature-card"
  );
  if (!targets.length || !("IntersectionObserver" in window)) return;

  targets.forEach((el) => el.setAttribute("data-reveal", ""));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

async function initializeSite() {
  await Promise.all([
    loadComponent("navbar-container", "/components/navbar.html"),
    loadComponent("footer-container", "/components/footer.html")
  ]);

  initializeNavbar();
  initializeScrollReveal();
  initializeCookieBanner();
  initializeContactIntake();
  initializeReadinessCheck();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeSite);
} else {
  initializeSite();
}
