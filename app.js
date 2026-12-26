// Main app logic — VPS Expiry Guardian style: user-in-control calendar

document.addEventListener("DOMContentLoaded", () => {
  const formSection = document.getElementById("formSection");
  const resultsSection = document.getElementById("resultsSection");
  const generateBtn = document.getElementById("generateBtn");
  const downloadIcsBtn = document.getElementById("downloadIcs");
  const downloadJsonBtn = document.getElementById("downloadJson");
  const printViewBtn = document.getElementById("printView");
  const stateSelect = document.getElementById("state");
  const formationDateInput = document.getElementById("formationDate");
  const foreignOwnedCheck = document.getElementById("foreignOwned");
  const fiscalYearSelect = document.getElementById("fiscalYear");
  const hasExtensionCheck = document.getElementById("hasExtension");
  const customDatesInput = document.getElementById("customDates");

  let currentEvents = [];
  let currentStateCode = "";

  generateBtn.addEventListener("click", () => {
    const stateCode = stateSelect.value;
    const formationDate = formationDateInput.value;

    if (!stateCode) {
      alert("Please select your state of formation.");
      return;
    }
    if (!formationDate) {
      alert("Please enter your LLC formation date.");
      return;
    }

    currentStateCode = stateCode;
    const isForeignOwned = foreignOwnedCheck.checked;
    const customDates = parseCustomDates(customDatesInput.value);

    const options = {
      fiscalYear: fiscalYearSelect.value,
      hasExtension: hasExtensionCheck.checked,
      customDates: customDates
    };

    currentEvents = generateCalendar(stateCode, formationDate, isForeignOwned, options);
    renderResults(stateCode, currentEvents, isForeignOwned);
    trackEvent("calendar_generated", {
      state: stateCode,
      formationDate,
      foreignOwned: isForeignOwned,
      fiscalYear: options.fiscalYear,
      hasExtension: options.hasExtension,
      customDateCount: customDates.length,
      deadlineCount: currentEvents.length
    });

    formSection.style.display = "none";
    resultsSection.style.display = "block";
    resultsSection.scrollIntoView({ behavior: "smooth" });
  });

  downloadIcsBtn.addEventListener("click", () => {
    if (currentEvents.length === 0) return;
    const stateName = STATE_DATA[currentStateCode]?.name || currentStateCode;
    const ics = generateICS(currentEvents, stateName);
    const filename = `llc-calendar-${currentStateCode.toLowerCase()}.ics`;
    downloadICS(ics, filename);
    trackEvent("ics_downloaded", {
      state: currentStateCode,
      deadlineCount: currentEvents.length,
      filename
    });
  });

  downloadJsonBtn.addEventListener("click", () => {
    if (currentEvents.length === 0) return;
    const exportData = {
      exportedAt: new Date().toISOString(),
      state: currentStateCode,
      stateName: STATE_DATA[currentStateCode]?.name || currentStateCode,
      events: currentEvents.map(e => ({
        title: e.title,
        category: e.category,
        description: e.description,
        dueDate: e.dueDate.toISOString().split("T")[0],
        cost: e.cost,
        url: e.url,
        severity: e.severity
      }))
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `llc-calendar-${currentStateCode.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    trackEvent("json_backup_downloaded", {
      state: currentStateCode,
      deadlineCount: currentEvents.length
    });
  });

  printViewBtn.addEventListener("click", () => {
    trackEvent("print_view_clicked", {
      state: currentStateCode,
      deadlineCount: currentEvents.length
    });
    window.print();
  });

  initInterestForm();
  initBuyButton();
  initBuyCounter();
});

function renderResults(stateCode, events, isForeignOwned) {
  const summary = getSummary(stateCode, events);
  const state = STATE_DATA[stateCode];

  // Summary box
  const summaryBox = document.getElementById("summaryBox");
  summaryBox.innerHTML = `
    <div class="summary-grid">
      <div class="summary-item">
        <span class="summary-label">State</span>
        <span class="summary-value">${summary.stateName}</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">Total Deadlines</span>
        <span class="summary-value">${summary.totalEvents}</span>
      </div>
      <div class="summary-item ${summary.criticalCount > 0 ? 'critical' : ''}">
        <span class="summary-label">Critical</span>
        <span class="summary-value">${summary.criticalCount}</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">State Notes</span>
        <span class="summary-value small-text">${summary.stateNotes}</span>
      </div>
    </div>
  `;

  // Calendar list
  const calendarList = document.getElementById("calendarList");
  calendarList.innerHTML = "";

  // Group by year
  const eventsByYear = {};
  events.forEach(e => {
    const year = e.dueDate.getFullYear();
    if (!eventsByYear[year]) eventsByYear[year] = [];
    eventsByYear[year].push(e);
  });

  Object.keys(eventsByYear).sort().forEach(year => {
    const yearBlock = document.createElement("div");
    yearBlock.className = "year-block";
    yearBlock.innerHTML = `<h3>📅 ${year}</h3>`;

    eventsByYear[year].forEach(event => {
      const item = document.createElement("div");
      item.className = `calendar-item severity-${event.severity}`;

      const dateStr = event.dueDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
      });

      const severityIcons = {
        critical: "🔴",
        warning: "🟡",
        info: "🔵"
      };

      // Show badge for reference vs custom
      let badgeHtml = "";
      if (event.isReference) {
        badgeHtml = '<span class="ref-badge">⚠️ reference date — verify</span>';
      } else if (event.isCustom) {
        badgeHtml = '<span class="custom-badge">✅ your date</span>';
      }

      item.innerHTML = `
        <div class="calendar-item-header">
          <span class="severity-icon">${severityIcons[event.severity] || "⚪"}</span>
          <span class="calendar-item-date">${dateStr}</span>
          <span class="calendar-item-category">${event.category}</span>
          ${badgeHtml}
        </div>
        <h4>${event.title}</h4>
        <p>${event.description}</p>
        <div class="calendar-item-meta">
          ${event.cost ? `<span class="meta-cost">💰 ${event.cost}</span>` : ""}
          ${event.url ? `<a href="${event.url}" target="_blank" rel="noopener" class="meta-link">🔗 Official source →</a>` : ""}
        </div>
      `;
      yearBlock.appendChild(item);
    });

    calendarList.appendChild(yearBlock);
  });

  // CTA: show 5472 urgency if applicable
  const premiumCta = document.getElementById("premiumCta");
  if (isForeignOwned) {
    premiumCta.querySelector("p").textContent =
      "Foreign-owned LLCs have Form 5472 as their most critical annual filing. The penalty for missing it starts at $25,000. This pack helps you stay on top of it:";
  } else {
    premiumCta.querySelector("p").textContent =
      "We are testing demand before opening checkout. Join the early access list if you would pay for the full pack:";
  }
}

// Allow regenerating from results page
document.addEventListener("click", (e) => {
  if (e.target.id === "backToForm") {
    document.getElementById("formSection").style.display = "block";
    document.getElementById("resultsSection").style.display = "none";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

// --- Demand validation tracking ---
const BUY_STORAGE_KEY = "llc_calendar_buy_clicks";
const EVENT_STORAGE_KEY = "llc_calendar_events";
const FORMSPREE_ID = "xlgywrqy";

function getTrackingContext() {
  return {
    state: document.getElementById("state")?.value || "unknown",
    foreignOwned: document.getElementById("foreignOwned")?.checked || false,
    page: window.location.href,
    timestamp: new Date().toISOString()
  };
}

function trackEvent(eventName, details = {}) {
  const payload = {
    event: eventName,
    ...getTrackingContext(),
    ...details
  };

  try {
    const stored = localStorage.getItem(EVENT_STORAGE_KEY);
    const events = stored ? JSON.parse(stored) : [];
    events.push(payload);
    localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(events.slice(-200)));
  } catch (_) {}

  fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).catch(() => {});

  return payload;
}

function trackBuyClick() {
  let data = { total: 0, clicks: [] };
  try {
    const stored = localStorage.getItem(BUY_STORAGE_KEY);
    if (stored) data = JSON.parse(stored);
  } catch (_) {}

  data.total++;
  data.clicks.push({
    timestamp: new Date().toISOString(),
    state: document.getElementById("state")?.value || "unknown",
    foreignOwned: document.getElementById("foreignOwned")?.checked || false
  });

  if (data.clicks.length > 100) data.clicks = data.clicks.slice(-100);

  localStorage.setItem(BUY_STORAGE_KEY, JSON.stringify(data));
  trackEvent("paid_pack_interest_clicked", { totalClicks: data.total, price: 9 });

  return data;
}

function initBuyButton() {
  const buyBtn = document.getElementById("buyBtn");
  if (!buyBtn) return;

  buyBtn.addEventListener("click", () => {
    const data = trackBuyClick();
    updateBuyCounter(data.total);
    const emailInput = document.getElementById("interestEmail");
    if (emailInput) emailInput.focus();
    alert(
      `Thanks for your interest.\n\n` +
      `You are interested visitor #${data.total}.\n\n` +
      `Leave your email below to be notified when checkout opens.`
    );
  });
}

function initInterestForm() {
  const form = document.getElementById("interestForm");
  const emailInput = document.getElementById("interestEmail");
  const message = document.getElementById("interestMessage");
  if (!form || !emailInput || !message) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();

    if (!emailInput.checkValidity()) {
      message.textContent = "Please enter a valid email.";
      return;
    }

    trackEvent("waitlist_email_submitted", { email, priceInterest: 9 });
    message.textContent = "You are on the waitlist. Thanks for helping validate the idea.";
    emailInput.value = "";
  });
}

function updateBuyCounter(total) {
  const counter = document.getElementById("buyCounter");
  if (counter && total > 0) {
    counter.style.display = "block";
    counter.textContent = `${total} ${total === 1 ? 'person has' : 'people have'} clicked paid-pack interest so far`;
  }
}

function initBuyCounter() {
  try {
    const stored = localStorage.getItem(BUY_STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      updateBuyCounter(data.total);
    }
  } catch (_) {}
}
