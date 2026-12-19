export type PetalKind = "rose" | "peony" | "sunflower" | "lavender" | "lily" | "tulip";

export interface Collection {
  id: string;
  number: string;
  name: string;
  line: string;
  description: string;
  petal: PetalKind;
  palette: { deep: string; main: string; light: string };
  /** foreground ink that passes contrast on `light` and `deep` respectively */
  inkOnLight: string;
  bouquet: string;
  bouquetAlt: string;
}

export const collections: Collection[] = [
  {
    id: "eternal-roses", number: "01", name: "Eternal Roses", line: "Love in full bloom.",
    description: "Velvet garden roses gathered at their deepest crimson, tied with red satin for the words that never need saying.",
    petal: "rose", palette: { deep: "#590D22", main: "#A4133C", light: "#FFB3C1" }, inkOnLight: "#3a0716",
    bouquet: "/assets/bouquets/eternal-roses.webp", bouquetAlt: "A lush bouquet of deep red roses with green leaves",
  },
  {
    id: "peony-dreams", number: "02", name: "Peony Dreams", line: "Softness in every petal.",
    description: "Blush peonies caught between bud and bloom, layered like silk and wrapped in the hush of early summer.",
    petal: "peony", palette: { deep: "#B76E79", main: "#ECA8BA", light: "#FFF0F5" }, inkOnLight: "#5e2a34",
    bouquet: "/assets/bouquets/peony-dreams.webp", bouquetAlt: "A soft bouquet of blush pink peonies",
  },
  {
    id: "golden-sunshine", number: "03", name: "Golden Sunshine", line: "Send a little sunshine.",
    description: "Sunflowers that kept the afternoon light, carried in armfuls of gold for days that deserve warmth.",
    petal: "sunflower", palette: { deep: "#C98B19", main: "#F8C537", light: "#FFF1B8" }, inkOnLight: "#5a3a05",
    bouquet: "/assets/bouquets/golden-sunshine.webp", bouquetAlt: "A bright bouquet of golden sunflowers",
  },
  {
    id: "lavender-whisper", number: "04", name: "Lavender Whisper", line: "Beauty in the quiet.",
    description: "Hand-cut lavender sprigs with the scent of dry stone walls and slow evenings, gathered gently.",
    petal: "lavender", palette: { deep: "#493267", main: "#9676BA", light: "#E8DDF5" }, inkOnLight: "#2e1d45",
    bouquet: "/assets/bouquets/lavender-whisper.webp", bouquetAlt: "A delicate bunch of fresh lavender",
  },
  {
    id: "ivory-elegance", number: "05", name: "Ivory Elegance", line: "Purity in every bloom.",
    description: "White lilies opened in morning dew, framed by deep botanical leaves and nothing more than needed.",
    petal: "lily", palette: { deep: "#52634B", main: "#DCDDC9", light: "#FFF9EE" }, inkOnLight: "#2c3628",
    bouquet: "/assets/bouquets/ivory-elegance.webp", bouquetAlt: "An elegant bouquet of white lilies and greenery",
  },
  {
    id: "tulip-symphony", number: "06", name: "Tulip Symphony", line: "Every moment deserves flowers.",
    description: "Coral tulips that lean toward the light, arranged loosely so every stem keeps its own song.",
    petal: "tulip", palette: { deep: "#D85C55", main: "#FFA98E", light: "#FFE5D5" }, inkOnLight: "#6b221d",
    bouquet: "/assets/bouquets/tulip-symphony.webp", bouquetAlt: "A bouquet of coral and peach tulips",
  },
];

/**
 * Petal colours for a collection. Pale palettes (peony) step one shade darker
 * so the petals keep contrast against light backgrounds.
 */
export function petalColors(c: Collection, depth: 0 | 1 = 1) {
  const p = c.palette;
  if (c.petal === "peony") return { base: p.deep, tip: depth ? p.main : p.deep };
  return { base: depth ? p.main : p.deep, tip: p.light };
}
