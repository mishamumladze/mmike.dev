/**
 * Customize mode. Containers have data-parts, the things inside them data-part.
 * A layout only becomes CSS, so React's own elements are never moved.
 */
export type Layout = { order: Record<string, string[]>; hidden: string[] };
export const emptyLayout: Layout = { order: {}, hidden: [] };

const key = "layout";
const isName = (value: unknown): value is string => typeof value === "string" && /^[\w-]+$/.test(value);

export function parseLayout(text: string | null): Layout {
  try {
    const { order, hidden } = JSON.parse(text ?? "") as Layout;
    return {
      order: Object.fromEntries(Object.entries(order).filter(([group, ids]) => isName(group) && ids.every(isName))),
      hidden: hidden.filter((id) => id.split("/").length === 2 && id.split("/").every(isName)),
    };
  } catch {
    return emptyLayout;
  }
}

export function loadLayout(): Layout {
  try {
    return parseLayout(localStorage.getItem(key));
  } catch {
    return emptyLayout;
  }
}

export function saveLayout(layout: Layout) {
  try {
    if (layout === emptyLayout) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(layout));
  } catch {}
}

/** The saved order, without parts that are gone and with new parts at the end. */
export function merged(saved: string[] = [], present: string[]): string[] {
  return [...saved.filter((id) => present.includes(id)), ...present.filter((id) => !saved.includes(id))];
}

export function moved(ids: string[], id: string, to: number): string[] {
  const rest = ids.filter((other) => other !== id);
  rest.splice(Math.max(0, Math.min(rest.length, to)), 0, id);
  return rest;
}

export function layoutCss({ order, hidden }: Layout): string {
  const rules = Object.entries(order).flatMap(([group, ids]) => [
    `[data-parts="${group}"]>[data-part]{order:99}`,
    ...ids.map((id, i) => `[data-parts="${group}"]>[data-part="${id}"]{order:${i}}`),
  ]);
  for (const name of hidden) {
    const [group, id] = name.split("/");
    rules.push(`[data-parts="${group}"]>[data-part="${id}"]{display:none!important}`);
  }
  return rules.join("\n");
}
