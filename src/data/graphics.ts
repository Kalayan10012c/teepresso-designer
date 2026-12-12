export interface GraphicItem {
  id: string;
  name: string;
  category: "Shapes" | "Badges" | "Sports" | "Arrows & Lines" | "Logos";
  viewBox: string;
  pathMarkup: string;
  defaultColor: string;
}

export const graphicsLibrary: GraphicItem[] = [
  {
    id: "star-classic",
    name: "Classic Star",
    category: "Shapes",
    viewBox: "0 0 100 100",
    defaultColor: "#5A3421",
    pathMarkup: `<polygon points="50,5 63,36 96,38 71,60 79,93 50,75 21,93 29,60 4,38 37,36" fill="CURRENT_COLOR"/>`,
  },
  {
    id: "heart-solid",
    name: "Heart",
    category: "Shapes",
    viewBox: "0 0 100 100",
    defaultColor: "#E71935",
    pathMarkup: `<path d="M50 88 C50 88 10 62 10 34 C10 18 23 10 35 10 C43 10 48 15 50 20 C52 15 57 10 65 10 C77 10 90 18 90 34 C90 62 50 88 50 88 Z" fill="CURRENT_COLOR"/>`,
  },
  {
    id: "circle-ring",
    name: "Badge Ring",
    category: "Shapes",
    viewBox: "0 0 100 100",
    defaultColor: "#142747",
    pathMarkup: `<circle cx="50" cy="50" r="42" fill="none" stroke="CURRENT_COLOR" stroke-width="8"/><circle cx="50" cy="50" r="30" fill="none" stroke="CURRENT_COLOR" stroke-width="3" stroke-dasharray="6 4"/>`,
  },
  {
    id: "hexagon-frame",
    name: "Hexagon Emblem",
    category: "Shapes",
    viewBox: "0 0 100 100",
    defaultColor: "#5A3421",
    pathMarkup: `<polygon points="50,6 90,28 90,72 50,94 10,72 10,28" fill="none" stroke="CURRENT_COLOR" stroke-width="7" stroke-linejoin="round"/>`,
  },
  {
    id: "coffee-cup",
    name: "Teepresso Cup",
    category: "Badges",
    viewBox: "0 0 100 100",
    defaultColor: "#5A3421",
    pathMarkup: `<path d="M22 40 H72 V64 C72 78 60 86 47 86 C34 86 22 78 22 64 Z" fill="CURRENT_COLOR"/><path d="M72 45 H80 C86 45 89 50 89 55 C89 61 85 65 79 65 H72" fill="none" stroke="CURRENT_COLOR" stroke-width="6"/><path d="M36 28 C36 20 42 18 40 12 M48 28 C48 20 54 18 52 12 M60 28 C60 20 66 18 64 12" fill="none" stroke="CURRENT_COLOR" stroke-width="4" stroke-linecap="round"/>`,
  },
  {
    id: "shield-crest",
    name: "Team Crest",
    category: "Badges",
    viewBox: "0 0 100 100",
    defaultColor: "#142747",
    pathMarkup: `<path d="M18 14 L50 6 L82 14 V48 C82 70 67 85 50 94 C33 85 18 70 18 48 Z" fill="CURRENT_COLOR"/><path d="M26 22 L50 15 L74 22 V47 C74 64 62 76 50 83 C38 76 26 64 26 47 Z" fill="none" stroke="#FFFFFF" stroke-width="3"/>`,
  },
  {
    id: "crown-royal",
    name: "Crown",
    category: "Badges",
    viewBox: "0 0 100 100",
    defaultColor: "#C87936",
    pathMarkup: `<path d="M12 74 L8 30 L32 48 L50 20 L68 48 L92 30 L88 74 Z" fill="CURRENT_COLOR"/><rect x="12" y="78" width="76" height="9" rx="3" fill="CURRENT_COLOR"/>`,
  },
  {
    id: "lightning-bolt",
    name: "Lightning",
    category: "Sports",
    viewBox: "0 0 100 100",
    defaultColor: "#F4C400",
    pathMarkup: `<polygon points="56,6 20,54 46,54 38,94 80,42 54,42" fill="CURRENT_COLOR"/>`,
  },
  {
    id: "jersey-number-10",
    name: "Varsity #10",
    category: "Sports",
    viewBox: "0 0 120 100",
    defaultColor: "#111820",
    pathMarkup: `<text x="60" y="74" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-size="72" font-weight="900" fill="CURRENT_COLOR">10</text>`,
  },
  {
    id: "trophy-cup",
    name: "Champions Cup",
    category: "Sports",
    viewBox: "0 0 100 100",
    defaultColor: "#C87936",
    pathMarkup: `<path d="M28 14 H72 V38 C72 54 62 64 50 64 C38 64 28 54 28 38 Z" fill="CURRENT_COLOR"/><path d="M28 20 H16 C16 34 21 42 28 44 M72 20 H84 C84 34 79 42 72 44" fill="none" stroke="CURRENT_COLOR" stroke-width="5"/><rect x="45" y="64" width="10" height="14" fill="CURRENT_COLOR"/><rect x="32" y="78" width="36" height="9" rx="2" fill="CURRENT_COLOR"/>`,
  },
  {
    id: "arrow-forward",
    name: "Bold Arrow",
    category: "Arrows & Lines",
    viewBox: "0 0 100 100",
    defaultColor: "#5A3421",
    pathMarkup: `<path d="M10 42 H60 V22 L92 50 L60 78 V58 H10 Z" fill="CURRENT_COLOR"/>`,
  },
  {
    id: "divider-ribbon",
    name: "Divider Line",
    category: "Arrows & Lines",
    viewBox: "0 0 160 40",
    defaultColor: "#29231F",
    pathMarkup: `<rect x="6" y="17" width="54" height="6" rx="3" fill="CURRENT_COLOR"/><polygon points="80,6 92,20 80,34 68,20" fill="CURRENT_COLOR"/><rect x="100" y="17" width="54" height="6" rx="3" fill="CURRENT_COLOR"/>`,
  },
  {
    id: "company-monogram",
    name: "Brand Monogram",
    category: "Logos",
    viewBox: "0 0 100 100",
    defaultColor: "#5A3421",
    pathMarkup: `<rect x="10" y="10" width="80" height="80" rx="18" fill="none" stroke="CURRENT_COLOR" stroke-width="7"/><text x="50" y="64" text-anchor="middle" font-family="Georgia, serif" font-size="44" font-weight="700" fill="CURRENT_COLOR">TP</text>`,
  },
  {
    id: "mountain-brand",
    name: "Peak Outdoor",
    category: "Logos",
    viewBox: "0 0 120 100",
    defaultColor: "#064D48",
    pathMarkup: `<polygon points="12,82 48,22 72,60 84,42 108,82" fill="CURRENT_COLOR"/><polygon points="48,22 57,37 48,34 40,38" fill="#FFFFFF"/>`,
  },
];

export function buildGraphicSvgDataUrl(
  graphic: GraphicItem,
  color: string
): string {
  const filledMarkup = graphic.pathMarkup.replaceAll("CURRENT_COLOR", color);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${graphic.viewBox}">${filledMarkup}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
