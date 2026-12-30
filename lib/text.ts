export type Tree = { [key: string]: string | Tree };

/** Fill {placeholders}. Unknown names are left as they are so mistakes stay visible. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));
}

/** Copy of `base` with every non-empty string from `override` on top. */
export function overlay<T extends Tree>(base: T, override: Tree | undefined): T {
  const out: Tree = {};
  for (const [key, value] of Object.entries(base)) {
    const other = override?.[key];
    if (typeof value === "string") {
      out[key] = typeof other === "string" && other.trim() ? other : value;
    } else {
      out[key] = overlay(value, typeof other === "object" ? other : undefined);
    }
  }
  return out as T;
}

export function hasText(tree: Tree): boolean {
  return Object.values(tree).some((v) => (typeof v === "string" ? v.trim() !== "" : hasText(v)));
}
