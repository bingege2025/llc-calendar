// State-specific filing rules for US LLCs
// Key sources: state Secretary of State websites, IRS, FinCEN
// Last updated: 2026-06-29
// ⚠️ Always verify with official sources before relying on this data.

const STATE_DATA = {
  DE: {
    name: "Delaware",
    annualReport: {
      name: "Annual Franchise Tax",
      dueDay: 1,
      dueMonth: 6, // June 1
      description: "Delaware Annual Franchise Tax — $300 minimum for most LLCs",
      url: "https://corp.delaware.gov/paytaxes/",
      cost: "$300 (minimum)"
    },
    registeredAgent: true,
    notes: "One of the most popular states for non-residents. No state income tax for LLCs with no DE-source income."
  },
  WY: {
    name: "Wyoming",
    annualReport: {
      name: "Annual Report",
      dueDay: 1,
      dueMonth: null, // anniversary month, day 1
      description: "Wyoming Annual Report — due on the 1st day of your LLC's anniversary month",
      url: "https://sos.wyo.gov/Business/AnnualReports.aspx",
      cost: "$60 minimum"
    },
    registeredAgent: true,
    notes: "No state income tax. Popular for privacy (no member names on public record)."
  },
  NM: {
    name: "New Mexico",
    annualReport: {
      name: "Biennial Report (Corporations only)",
      dueDay: null,
      dueMonth: null,
      description: "New Mexico does NOT require LLCs to file annual reports. Corporations file biennially on the 15th day of the 4th month after fiscal year end.",
      url: "https://www.sos.nm.gov/business-services/",
      cost: "N/A for LLCs"
    },
    registeredAgent: true,
    notes: "No annual report for LLCs. Low maintenance. But check if your registered agent has separate requirements."
  },
  NV: {
    name: "Nevada",
    annualReport: {
      name: "Annual List of Officers",
      dueDay: null, // last day of anniversary month
      dueMonth: null, // anniversary month
      description: "Nevada Annual List — due by the last day of your LLC's anniversary month",
      url: "https://www.nvsos.gov/sos/businesses/commercial-recordings",
      cost: "$150"
    },
    registeredAgent: true,
    notes: "No state income tax. Annual List is mandatory; Business License renewal is separate."
  },
  TX: {
    name: "Texas",
    annualReport: {
      name: "Franchise Tax Report",
      dueDay: 15,
      dueMonth: 5, // May 15
      description: "Texas Franchise Tax Report — due May 15 each year. No tax due if revenue under $2.47M threshold, but you still must file.",
      url: "https://comptroller.texas.gov/taxes/franchise/",
      cost: "$0 if under threshold (filing still required)"
    },
    registeredAgent: true,
    notes: "No personal income tax. Public Information Report (PIR) is also due May 15."
  },
  FL: {
    name: "Florida",
    annualReport: {
      name: "Annual Report",
      dueDay: 1,
      dueMonth: 5, // May 1
      description: "Florida Annual Report — due May 1 each year. Not tied to formation anniversary.",
      url: "https://dos.fl.gov/sunbiz/",
      cost: "$138.75"
    },
    registeredAgent: true,
    notes: "No personal income tax. Annual Report due date is fixed (May 1), not anniversary-based."
  },
  CA: {
    name: "California",
    annualReport: {
      name: "Annual Franchise Tax + Statement of Information",
      dueDay: 15,
      dueMonth: 4, // April 15 (franchise tax), SOI due anniversary month
      description: "California: $800 minimum Franchise Tax due April 15. Statement of Information due by end of anniversary month.",
      url: "https://www.ftb.ca.gov/file/business/",
      cost: "$800 minimum franchise tax + $20 SOI"
    },
    registeredAgent: true,
    notes: "Most expensive state for small LLCs ($800/year minimum). Not recommended for non-residents unless you have CA-source income."
  },
  NY: {
    name: "New York",
    annualReport: {
      name: "Biennial Statement",
      dueDay: null, // anniversary month
      dueMonth: null,
      description: "New York Biennial Statement — due every 2 years in your LLC's anniversary month",
      url: "https://dos.ny.gov/business-entity-filings",
      cost: "$9"
    },
    registeredAgent: true,
    notes: "NY requires publishing your LLC formation in two newspapers (costly!). Biennial filing reduces frequency."
  },
  CO: {
    name: "Colorado",
    annualReport: {
      name: "Periodic Report",
      dueDay: null, // anniversary month
      dueMonth: null,
      description: "Colorado Periodic Report — due in your LLC's anniversary month",
      url: "https://www.coloradosos.gov/biz/BusinessEntityCriteria.do",
      cost: "$10"
    },
    registeredAgent: true,
    notes: "Low cost, straightforward. $10 Periodic Report is one of the cheapest state filings."
  },
  WA: {
    name: "Washington",
    annualReport: {
      name: "Annual Report",
      dueDay: null,
      dueMonth: null, // anniversary month
      description: "Washington Annual Report — due by end of your LLC's anniversary month",
      url: "https://www.sos.wa.gov/corps/",
      cost: "$60"
    },
    registeredAgent: true,
    notes: "No personal income tax. B&O tax applies if you have WA-source revenue."
  },
  OR: {
    name: "Oregon",
    annualReport: {
      name: "Annual Report",
      dueDay: null,
      dueMonth: null, // anniversary month
      description: "Oregon Annual Report — due in your LLC's anniversary month",
      url: "https://sos.oregon.gov/business/Pages/default.aspx",
      cost: "$100"
    },
    registeredAgent: true,
    notes: "State income tax applies."
  },
  AZ: {
    name: "Arizona",
    annualReport: {
      name: "Annual Report",
      dueDay: null,
      dueMonth: null, // anniversary month
      description: "Arizona Annual Report — due in your LLC's anniversary month. No filing fee required.",
      url: "https://azsos.gov/business",
      cost: "$0 (no fee)"
    },
    registeredAgent: true,
    notes: "No annual report fee. Low maintenance state."
  },
  UT: {
    name: "Utah",
    annualReport: {
      name: "Annual Renewal",
      dueDay: null,
      dueMonth: null, // anniversary month
      description: "Utah Annual Renewal — due in your LLC's anniversary month",
      url: "https://corporations.utah.gov/",
      cost: "$18"
    },
    registeredAgent: true,
    notes: "Low cost. Straightforward process."
  },
  MT: {
    name: "Montana",
    annualReport: {
      name: "Annual Report",
      dueDay: 15,
      dueMonth: 4, // April 15
      description: "Montana Annual Report — due April 15 each year",
      url: "https://sosmt.gov/business/",
      cost: "$20"
    },
    registeredAgent: true,
    notes: "No sales tax. Low maintenance costs."
  },
  SD: {
    name: "South Dakota",
    annualReport: {
      name: "Annual Report",
      dueDay: null,
      dueMonth: null, // anniversary month
      description: "South Dakota Annual Report — due in your LLC's anniversary month",
      url: "https://sdsos.gov/business-services/default.aspx",
      cost: "$50"
    },
    registeredAgent: true,
    notes: "No state income tax. Simple compliance."
  }
};

// Federal obligations that apply regardless of state
const FEDERAL_OBLIGATIONS = [
  {
    id: "5472",
    name: "Form 5472 + pro forma 1120",
    description: "IRS Form 5472 — required for foreign-owned single-member LLCs. Filed together with pro forma Form 1120. Reports transactions between the LLC and its foreign owner or related parties.",
    dueDay: 15,
    dueMonth: 4, // April 15
    condition: "foreignOwned",
    url: "https://www.irs.gov/instructions/i5472",
    cost: "Penalty: $25,000+ for failure to file",
    severity: "critical"
  },
  {
    id: "ein-check",
    name: "EIN / ITIN Document Review",
    description: "Review your EIN confirmation letter (CP 575) and ensure IRS records are current. If you use an ITIN, verify it hasn't expired.",
    dueDay: 1,
    dueMonth: 1, // January
    condition: "all",
    url: "https://www.irs.gov/businesses/small-businesses-self-employed/employer-id-numbers",
    cost: "N/A",
    severity: "info"
  },
  {
    id: "banking-review",
    name: "Business Banking & KYC Review",
    description: "Review your US business bank account, Wise/Payoneer/Mercury status. Ensure KYC documents are current. Some banks require annual re-verification.",
    dueDay: 1,
    dueMonth: 1, // January
    condition: "all",
    url: "https://www.mercury.com/",
    cost: "N/A",
    severity: "info"
  }
];

// Registered agent reminder (universal)
const REGISTERED_AGENT_REMINDER = {
  id: "registered-agent",
  name: "Registered Agent Renewal",
  description: "Your registered agent service typically renews annually on the anniversary of when you signed up. Check your agent's billing date — common agents are Northwest, LegalZoom, ZenBusiness, Wyoming Registered Agent Services.",
  condition: "all",
  cost: "Typically $50–$150/year",
  severity: "warning"
};
