// Calendar Engine — generates maintenance events based on state + formation date + flags

function generateCalendar(stateCode, formationDate, isForeignOwned) {
  const state = STATE_DATA[stateCode];
  if (!state) return [];

  const formDate = new Date(formationDate + "-01"); // formationDate is "YYYY-MM"
  const formMonth = formDate.getMonth(); // 0-indexed
  const formDay = formDate.getDate(); // day of month (1)
  const formYear = formDate.getFullYear();
  const currentYear = new Date().getFullYear();
  const events = [];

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
      // Don't generate past dates (with 30-day grace window)
      if (dueDate < new Date(Date.now() - 30 * 86400000)) return;

      events.push({
        id: `state-report-${year}`,
        category: "State Filing",
        title: `${state.name} ${report.name}`,
        description: report.description,
        dueDate: dueDate,
        cost: report.cost,
        url: report.url,
        severity: "warning"
      });
    });
  }

  // --- Form 5472 (foreign-owned only) ---
  if (isForeignOwned) {
    const f5472 = FEDERAL_OBLIGATIONS.find(o => o.id === "5472");
    years.forEach(year => {
      const dueDate = new Date(year, 3, 15); // April 15
      if (dueDate < new Date(Date.now() - 30 * 86400000)) return;
      events.push({
        id: `f5472-${year}`,
        category: "Federal Filing",
        title: f5472.name,
        description: f5472.description,
        dueDate: dueDate,
        cost: f5472.cost,
        url: f5472.url,
        severity: "critical"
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
    // Registered agent typically renews on formation anniversary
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
