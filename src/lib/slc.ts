import type { SlcType } from "./types";

/**
 * SLC version options PMD must choose from when raising a request.
 * The order here is the order shown in the dropdown.
 */
export const SLC_OPTIONS: ReadonlyArray<{ value: SlcType; label: string }> = [
  { value: "NEW_SLC", label: "New SLC Portal" },
  { value: "OLD_SLC", label: "Old SLC Portal" },
  { value: "BOTH", label: "Both" },
];

export function isSlcType(value: unknown): value is SlcType {
  return SLC_OPTIONS.some((option) => option.value === value);
}

/** Display label; requests created before this field existed have no value. */
export function slcLabel(value: SlcType | null | undefined) {
  return SLC_OPTIONS.find((option) => option.value === value)?.label ?? "Not specified";
}
