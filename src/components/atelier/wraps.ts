export type WrapId = "ivory" | "blush" | "botanical";

export interface WrapStyle {
  id: WrapId;
  name: string;
  detail: string;
  paper: string;
  shade: string;
  fold: string;
  ribbon: string;
  ribbonShade: string;
}

export const WRAPS: WrapStyle[] = [
  { id: "ivory", name: "Ivory", detail: "Ivory paper, gold ribbon", paper: "#F7ECDD", shade: "#E7D6BF", fold: "#CDB895", ribbon: "#C5A46D", ribbonShade: "#9C7E4A" },
  { id: "blush", name: "Blush", detail: "Blush paper, burgundy ribbon", paper: "#F4C9D3", shade: "#E5A9B9", fold: "#C98597", ribbon: "#792B43", ribbonShade: "#4F1A2B" },
  { id: "botanical", name: "Botanical", detail: "Botanical green paper, cream ribbon", paper: "#61745A", shade: "#4C5D46", fold: "#3A4835", ribbon: "#F4EAD5", ribbonShade: "#CDBF9F" },
];

export const wrapById = (id: WrapId) => WRAPS.find((w) => w.id === id)!;
