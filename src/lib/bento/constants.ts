export interface TextColorPreset {
  id: string;
  label: string;
  bgHex: string;
}

export const TEXT_COLOR_PRESETS: readonly TextColorPreset[] = [
  { id: "default", label: "Default White", bgHex: "#FFFFFF" },
  { id: "violet", label: "Soft Violet", bgHex: "#F3E8FF" },
  { id: "mint", label: "Soft Mint", bgHex: "#ECFDF5" },
  { id: "butter", label: "Warm Butter", bgHex: "#FEF9C3" },
  { id: "sky", label: "Sky Mist", bgHex: "#EFF6FF" },
  { id: "rose", label: "Blush Rose", bgHex: "#FFF1F2" },
] as const;

/** Lebar grid layout desktop (`grid_x/grid_y`). */
export const LAYOUT_COLS = 4;

/** Lebar grid layout mobile (`mobile_grid_x/mobile_grid_y`). */
export const MOBILE_COLS = 2;
