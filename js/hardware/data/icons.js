/*
 * icons.js — one simple line icon per component category.
 *
 * Each icon is the inside of an SVG with viewBox "0 0 24 24", drawn with lines
 * (stroke) in the current text colour. HW.icon("cpu") returns the full <svg>.
 * To change an icon, edit its shapes; to add one, use the category id as key.
 */
HW.ICONS = {
  motherboard: `
    <rect x="3" y="3" width="18" height="18" rx="1"/>
    <rect x="7" y="6" width="5" height="5"/>
    <path d="M15 5v7M17.5 5v7M6 15h12M6 18h9"/>`,
  bios: `
    <rect x="7" y="7" width="10" height="10" rx="1"/>
    <path d="M9 4v3M12 4v3M15 4v3M9 17v3M12 17v3M15 17v3M4 9h3M4 12h3M4 15h3M17 9h3M17 12h3M17 15h3"/>
    <path d="M10 10h4v4"/>`,
  cpu: `
    <rect x="5" y="5" width="14" height="14" rx="1"/>
    <rect x="8.5" y="8.5" width="7" height="7"/>
    <path d="M8 2v3M12 2v3M16 2v3M8 19v3M12 19v3M16 19v3M2 8h3M2 12h3M2 16h3M19 8h3M19 12h3M19 16h3"/>`,
  cooler: `
    <circle cx="12" cy="12" r="9"/>
    <circle cx="12" cy="12" r="1.6"/>
    <path d="M12 10.4C11 7 12.5 5 15 4.6M13.4 12.8c3.2.8 4.6 2.6 3.9 5M10.7 12.9C8.4 15.3 6.2 15.3 4.6 13.4"/>`,
  ram: `
    <path d="M2 7h20v9h-9l-1 1.5-1-1.5H2z"/>
    <rect x="4.5" y="9.5" width="3" height="4"/>
    <rect x="10.5" y="9.5" width="3" height="4"/>
    <rect x="16.5" y="9.5" width="3" height="4"/>
    <path d="M4 19v-3M8 19v-3M16 19v-3M20 19v-3"/>`,
  gpu: `
    <rect x="2" y="6" width="18" height="11" rx="1"/>
    <circle cx="7.5" cy="11.5" r="3"/>
    <circle cx="14.5" cy="11.5" r="3"/>
    <path d="M20 8h2v7h-2M5 17v2h8v-2"/>`,
  psu: `
    <rect x="3" y="4" width="18" height="16" rx="1"/>
    <circle cx="11" cy="12" r="5"/>
    <path d="M7 12h8M11 8v8M18 8v2M18 14v2"/>`,
  ssd: `
    <path d="M2 8h18v8H2zM20 10h2v4h-2"/>
    <rect x="5" y="10" width="4" height="4"/>
    <rect x="11" y="10" width="4" height="4"/>`,
  hdd: `
    <rect x="4" y="2" width="16" height="20" rx="1.5"/>
    <circle cx="11" cy="10" r="5"/>
    <circle cx="11" cy="10" r="1"/>
    <path d="M17 19l-5-8"/>
    <circle cx="17" cy="19" r="0.8"/>`,
  io: `
    <rect x="2" y="4" width="20" height="16" rx="1"/>
    <rect x="5" y="7" width="4" height="3"/>
    <rect x="5" y="13" width="4" height="3"/>
    <rect x="12" y="7" width="5" height="4"/>
    <circle cx="13" cy="15" r="1.2"/>
    <circle cx="17" cy="15" r="1.2"/>`,
  pcie: `
    <path d="M3 5h16v11H3z"/>
    <path d="M19 3v18M5 16v3M7 16v3M9 16v3M11 16v3M13 16v3"/>
    <rect x="6" y="8" width="5" height="5"/>`,
  monitor: `
    <rect x="2" y="3" width="20" height="13" rx="1"/>
    <path d="M12 16v4M8 21h8"/>`,
  keyboard: `
    <rect x="2" y="6" width="20" height="12" rx="1.5"/>
    <path d="M6 10h0M9 10h0M12 10h0M15 10h0M18 10h0M6 13h0M18 13h0M8 15h8"/>
    <path d="M9 13h6" />`,
  mouse: `
    <rect x="6" y="3" width="12" height="18" rx="6"/>
    <path d="M12 3v6M6 9h12"/>`,
};

HW.icon = function (categoryId, className = "icon") {
  const inner = HW.ICONS[categoryId] || "";
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
};
