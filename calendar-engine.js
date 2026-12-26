// Calendar Engine — generates reference date estimates based on state + formation date + flags
// ⚠️ All generated dates are reference estimates. Users must verify with official sources.

function generateCalendar(stateCode, formationDate, isForeignOwned, options = {}) {
  const state = STATE_DATA[stateCode];
  if (!state) return [];

  const formDate = new Date(formationDate + "T00:00:00"); // formationDate is "YYYY-MM-DD"
  const formMonth = formDate.getMonth(); // 0-indexed
  const formDay = formDate.getDate();
  const formYear = formDate.getFullYear();
  const currentYear = new Date().getFullYear();
  const events = [];

  // Options
  const isFiscalYear = options.fiscalYear === "fiscal";
  const hasExtension = options.hasExtension === true;

  // Only generate for current and next year
  const years = [currentYear, currentYear + 1];

  // --- State Annual Report ---
  const report = state.annualReport;
  if (report.dueMonth !== null || report.dueDay !== null) {
    years.forEach(year => {
      let dueMonth, dueDay;

      if (report.dueMonth !== null && report.dueDay !== null) {
        // Fixed date (e.g., DE: June 1, FL: May 1, TX: May 15)
        dueMonth = report.dueMonth - 1; // 0-indexed
        dueDay = report.dueDay;
      } else {
        // Anniversary-based (e.g., WY: anniversary month day 1)
        dueMonth = formMonth;
        dueDay = report.dueDay || 1;
      }

      const dueDate = new Date(year, dueMonth, dueDay);
      // Don't generate dates more than 30 days in the past
      if (dueDate < new Date(Date.now() - 30 * 86400000)) return;

      events.push({
        id: `state-report-${year}`,
        category: "State Filing (⚠️ verify)",
        title: `${state.name} ${report.name} (reference date)`,
        description: report.description,
        dueDate: dueDate,
        cost: report.cost,
        url: report.url,
        severity: "warning",
        isReference: true
      });
    });
  }

  // --- Form 5472 (foreign-owned only) ---
  if (isForeignOwned) {
    const f5472 = FEDERAL_OBLIGATIONS.find(o => o.id === "5472");

    // If fiscal year: use 15th day of 4th month after fiscal year end
    // If calendar year + extension: use October 15
    // Default: April 15
    let f5472Month = 3; // April (0-indexed)
    let f5472Day = 15;

    if (hasExtension && !isFiscalYear) {
      // Calendar year with extension → October 15
      f5472Month = 9;
      f5472Day = 15;
    } else if (isFiscalYear) {
      // Fiscal year — reference: 15th day of 4th month after fiscal year end
      // This is complex; show a note instead of guessing
      f5472Month = 3;
      f5472Day = 15;
    }

    const noteParts = [];
    if (isFiscalYear) noteParts.push("fiscal year: verify your exact deadline");
    if (hasExtension) noteParts.push("extension filed: moved to October 15");
    const noteSuffix = noteParts.length > 0 ? ` (${noteParts.join("; ")})` : "";

    years.forEach(year => {
      const dueDate = new Date(year, f5472Month, f5472Day);
      if (dueDate < new Date(Date.now() - 30 * 86400000)) return;
      events.push({
        id: `f5472-${year}`,
        category: "Federal Filing (⚠️ verify)",
        title: `${f5472.name} (reference date${noteSuffix})`,
        description: f5472.description + (noteSuffix ? `\n\n⚠️ ${noteSuffix}` : ""),
        dueDate: dueDate,
        cost: f5472.cost,
        url: f5472.url,
        severity: "critical",
        isReference: true
      });
    });
  }

  // --- Custom user-entered dates ---
  if (options.customDates && options.customDates.length > 0) {
    options.customDates.forEach(cd => {
      const dueDate = new Date(cd.date + "T00:00:00");
      if (isNaN(dueDate.getTime())) return;
      events.push({
        id: `custom-${cd.label.replace(/\s+/g, "-").toLowerCase()}-${dueDate.getTime()}`,
        category: "✅ Self-Entered",
        title: cd.label,
        description: "You entered this deadline yourself.",
        dueDate: dueDate,
        cost: "",
        url: "",
        severity: "info",
        isCustom: true
      });
    });
  }

  // --- EIN/ITIN review ---
  const einReview = FEDERAL_OBLIGATIONS.find(o => o.id === "ein-check");
  years.forEach(year => {
    const dueDate = new Date(year, 0, 1); // January 1
    if (dueDate < new Date(Date.now() - 30 * 86400000)) return;
    events.push({
      id: `ein-${year}`,
      category: "Admin Review",
      title: einReview.name,
      description: einReview.description,
      dueDate: dueDate,
      cost: einReview.cost,
      url: einReview.url,
      severity: "info"
    });
  });

  // --- Banking review ---
  const banking = FEDERAL_OBLIGATIONS.find(o => o.id === "banking-review");
  years.forEach(year => {
    const dueDate = new Date(year, 0, 1);
    if (dueDate < new Date(Date.now() - 30 * 86400000)) return;
    events.push({
      id: `banking-${year}`,
      category: "Admin Review",
      title: banking.name,
      description: banking.description,
      dueDate: dueDate,
      cost: banking.cost,
      url: banking.url,
      severity: "info"
    });
  });

  // --- Registered Agent Renewal ---
  years.forEach(year => {
    const dueDate = new Date(year, formMonth, formDay);
    if (dueDate < new Date(Date.now() - 30 * 86400000)) return;
    events.push({
      id: `agent-${year}`,
      category: "Admin Review",
      title: REGISTERED_AGENT_REMINDER.name,
      description: REGISTERED_AGENT_REMINDER.description,
      dueDate: dueDate,
      cost: REGISTERED_AGENT_REMINDER.cost,
      url: state.registeredAgent ? state.annualReport.url : null,
      severity: "warning"
    });
  });

  // Sort by due date
  events.sort((a, b) => a.dueDate - b.dueDate);

  return events;
}

function getSummary(stateCode, events) {
  const critical = events.filter(e => e.severity === "critical");
  const warnings = events.filter(e => e.severity === "warning");
  const state = STATE_DATA[stateCode];

  return {
    stateName: state ? state.name : stateCode,
    totalEvents: events.length,
    criticalCount: critical.length,
    warningCount: warnings.length,
    stateNotes: state ? state.notes : "",
    hasForeignObligations: critical.length > 0
  };
}

function parseCustomDates(raw) {
  if (!raw || !raw.trim()) return [];
  const results = [];
  const lines = raw.split("\n");
  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;
    // Expect format: Label: YYYY-MM-DD
    const idx = trimmed.lastIndexOf(":");
    if (idx < 0) return;
    const label = trimmed.substring(0, idx).trim();
    const dateStr = trimmed.substring(idx + 1).trim();
    if (!label || !dateStr) return;
    results.push({ label, date: dateStr });
  });
  return results;
}
