// Each unit's kind, and its size in that kind's base unit. Millilitres count as
// grams (1 ml = 1 g): close enough for the sauces and stocks used here.
const UNITS = {
  g: ["weight", 1],
  kg: ["weight", 1000],
  ml: ["weight", 1],
  l: ["weight", 1000],
  pc: ["piece", 1],
  pcs: ["piece", 1],
  piece: ["piece", 1],
  pieces: ["piece", 1],
  ea: ["piece", 1],
  pack: ["pack", 1],
  packs: ["pack", 1],
  pkt: ["pack", 1],
  set: ["set", 1],
};

const lookup = (unit) => UNITS[String(unit || "g").toLowerCase().trim()];

// Returns null when the units can't be compared (e.g. pieces → grams).
export function convertUnit(value, fromUnit, toUnit) {
  const from = lookup(fromUnit);
  const to = lookup(toUnit);
  if (!from || !to || from[0] !== to[0]) return null;
  return (value * from[1]) / to[1];
}
