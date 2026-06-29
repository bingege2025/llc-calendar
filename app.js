// Main app logic

document.addEventListener("DOMContentLoaded", () => {
  const formSection = document.getElementById("formSection");
  const resultsSection = document.getElementById("resultsSection");
  const generateBtn = document.getElementById("generateBtn");
  const downloadIcsBtn = document.getElementById("downloadIcs");
  const printViewBtn = document.getElementById("printView");
  const stateSelect = document.getElementById("state");
  const formationDateInput = document.getElementById("formationDate");
  const foreignOwnedCheck = document.getElementById("foreignOwned");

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

    currentEvents = generateCalendar(stateCode, formationDate, isForeignOwned);
    renderResults(stateCode, currentEvents, isForeignOwned);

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
  });

  printViewBtn.addEventListener("click", () => {
    window.print();
  });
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

      item.innerHTML = `
        <div class="calendar-item-header">
          <span class="severity-icon">${severityIcons[event.severity] || "⚪"}</span>
          <span class="calendar-item-date">${dateStr}</span>
          <span class="calendar-item-category">${event.category}</span>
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

  // Premium CTA: show 5472 urgency if applicable
  const premiumCta = document.getElementById("premiumCta");
  if (isForeignOwned) {
    premiumCta.querySelector("p").textContent =
      "As a foreign-owned LLC, Form 5472 is your most critical filing. Miss it and the IRS penalty starts at $25,000. This pack helps you stay on top of it:";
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

// --- Buy button click tracking ---
const BUY_STORAGE_KEY = "llc_calendar_buy_clicks";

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

  // Keep only last 100 entries to avoid bloat
  if (data.clicks.length > 100) data.clicks = data.clicks.slice(-100);

  localStorage.setItem(BUY_STORAGE_KEY, JSON.stringify(data));

  // Send to Formspree (replace FORM_ID with your actual form ID)
  const FORMSPREE_ID = "YOUR_FORM_ID"; // ← 改这里
  if (FORMSPREE_ID !== "YOUR_FORM_ID") {
    fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "buy_click",
        state: document.getElementById("state")?.value || "unknown",
        foreignOwned: document.getElementById("foreignOwned")?.checked || false,
        totalClicks: data.total,
        timestamp: new Date().toISOString(),
        page: window.location.href
      })
    }).catch(() => {}); // silently fail — don't block user
  }

  return data;
}

const buyBtn = document.getElementById("buyBtn");
if (buyBtn) {
  buyBtn.addEventListener("click", () => {
    const data = trackBuyClick();
    updateBuyCounter(data.total);
    alert(
      `Thanks for your interest! 🔥\n\n` +
      `This confirms demand — you're buyer #${data.total}.\n\n` +
      `Purchase flow is coming soon. We'll reach out at the email you provide when it's ready.\n\n` +
      `In the meantime, the free calendar and .ics download work right now.`
    );
  });
}

function updateBuyCounter(total) {
  const counter = document.getElementById("buyCounter");
  if (counter && total > 0) {
    counter.style.display = "block";
    counter.textContent = `🔥 ${total} ${total === 1 ? 'person' : 'people'} clicked Buy so far`;
  }
}

// Show existing counter on page load
(function initBuyCounter() {
  try {
    const stored = localStorage.getItem(BUY_STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      updateBuyCounter(data.total);
    }
  } catch (_) {}
})();
