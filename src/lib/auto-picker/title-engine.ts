export function generateTitle(destination?: string, theme?: string, tourType?: string): string {
  const dest = destination || "Incredible India";
  const tType = tourType?.toLowerCase() || "";
  const th = theme?.toLowerCase() || "";

  if (tType.includes("honeymoon") || th.includes("romantic")) {
    return `Romantic ${dest} Escape`;
  }
  
  if (tType.includes("luxury") || th.includes("luxury")) {
    return `Luxury ${dest} Getaway`;
  }

  if (tType.includes("family")) {
    return `Family Fun in ${dest}`;
  }

  if (tType.includes("corporate") || tType.includes("executive")) {
    return `${dest} Executive Retreat`;
  }

  if (th.includes("heritage") || tType.includes("cultural")) {
    return `Discover Incredible ${dest}`;
  }

  if (th.includes("spiritual") || tType.includes("pilgrimage")) {
    return `Sacred Journey to ${dest}`;
  }

  // Fallback generic titles
  return `The Ultimate ${dest} Experience`;
}
