// ICS Generator — creates iCalendar (.ics) file client-side
// RFC 5545 compliant

function generateICS(events, stateName) {
  const lines = [];

  lines.push("BEGIN:VCALENDAR");
  lines.push("VERSION:2.0");
  lines.push("PRODID:-//LLC Maintenance Calendar//EN");
  lines.push("CALSCALE:GREGORIAN");
  lines.push("METHOD:PUBLISH");
  lines.push(`X-WR-CALNAME:LLC Maintenance Calendar — ${stateName}`);
  lines.push(`X-WR-CALDESC:Annual maintenance deadlines for your ${stateName} LLC`);

  events.forEach(event => {
    const dtstamp = formatICSDate(new Date());
    const dtstart = formatICSDate(event.dueDate);
    // Due date events are single-day; add 1 day for all-day end
    const dtend = formatICSDate(new Date(event.dueDate.getTime() + 86400000));
    const uid = `${event.id}-${formatICSDate(event.dueDate)}@llc-calendar`;

    lines.push("BEGIN:VEVENT");
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`DTSTART;VALUE=DATE:${dtstart}`);
    lines.push(`DTEND;VALUE=DATE:${dtend}`);
    lines.push(`UID:${uid}`);

    const escapedTitle = escapeICSText(event.title);
    lines.push(`SUMMARY:${escapedTitle}`);

    const category = event.category || "Maintenance";
    lines.push(`CATEGORIES:${category}`);

    // Build description
    let desc = event.description.replace(/\n/g, "\\n");
    if (event.cost) desc += `\\n\\nCost: ${event.cost}`;
    if (event.url) desc += `\\n\\nOfficial link: ${event.url}`;
    desc += `\\n\\n⚠️ Not legal advice. Verify all deadlines with official sources.`;
    lines.push(`DESCRIPTION:${escapeICSText(desc)}`);

    // Priority: 1=high (critical), 5=normal (warning), 9=low (info)
    let priority = 5;
    if (event.severity === "critical") priority = 1;
    else if (event.severity === "info") priority = 9;
    lines.push(`PRIORITY:${priority}`);

    // Alarm: 7 days before
    lines.push("BEGIN:VALARM");
    lines.push("TRIGGER:-P7D");
    lines.push("ACTION:DISPLAY");
    lines.push(`DESCRIPTION:Reminder: ${escapeICSText(event.title)} is due in 7 days`);
    lines.push("END:VALARM");

    // Alarm: 1 day before
    lines.push("BEGIN:VALARM");
    lines.push("TRIGGER:-P1D");
    lines.push("ACTION:DISPLAY");
    lines.push(`DESCRIPTION:Due tomorrow: ${escapeICSText(event.title)}`);
    lines.push("END:VALARM");

    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");

  return lines.join("\r\n");
}

function formatICSDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function escapeICSText(text) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function downloadICS(icsContent, filename) {
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
