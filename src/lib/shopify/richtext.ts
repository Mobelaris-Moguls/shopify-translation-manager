/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Convert Shopify rich text JSON to HTML for display.
 * Shopify metafield/metaobject rich_text fields use a custom JSON format
 * like: {"type":"root","children":[{"type":"paragraph","children":[...]}]}
 */
export function shopifyRichTextToHtml(value: string): string {
  try {
    const node = JSON.parse(value);
    if (node?.type === "root") return renderNode(node);
    return value; // not Shopify rich text JSON, return as-is
  } catch {
    return value; // not JSON, return as-is (probably HTML)
  }
}

/** Check if a string is Shopify rich text JSON (starts with {"type":"root") */
export function isShopifyRichTextJson(value: string): boolean {
  if (!value || !value.startsWith("{")) return false;
  try {
    const parsed = JSON.parse(value);
    return parsed?.type === "root";
  } catch {
    return false;
  }
}

function renderNode(node: any): string {
  if (!node) return "";
  if (typeof node === "string") return escapeHtml(node);

  if (node.type === "text") {
    let text = escapeHtml(node.value || "");
    if (node.bold) text = `<strong>${text}</strong>`;
    if (node.italic) text = `<em>${text}</em>`;
    return text;
  }

  const children = (node.children || []).map(renderNode).join("");

  switch (node.type) {
    case "root": return children;
    case "paragraph": return `<p>${children}</p>`;
    case "heading": return `<h${node.level || 3}>${children}</h${node.level || 3}>`;
    case "list": return node.listType === "ordered" ? `<ol>${children}</ol>` : `<ul>${children}</ul>`;
    case "list-item": return `<li>${children}</li>`;
    case "link": return `<a href="${escapeHtml(node.url || "")}">${children}</a>`;
    default: return children;
  }
}

/**
 * Convert HTML (from TipTap editor) back to Shopify rich text JSON.
 * Uses DOMParser to parse HTML and walks the DOM tree.
 */
export function htmlToShopifyRichText(html: string): string {
  if (!html || html.trim() === "") {
    return JSON.stringify({ type: "root", children: [] });
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const children = Array.from(doc.body.childNodes).map(domToNode).filter(Boolean);
  return JSON.stringify({ type: "root", children });
}

function domToNode(node: Node): any {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || "";
    if (!text) return null;
    return { type: "text", value: text };
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  // Inline formatting — collect text children with formatting flags
  if (tag === "strong" || tag === "b") {
    return flattenInline(el, { bold: true });
  }
  if (tag === "em" || tag === "i") {
    return flattenInline(el, { italic: true });
  }

  // Block elements
  const children = processChildren(el);

  if (tag === "p") return { type: "paragraph", children };
  if (tag.match(/^h[1-6]$/)) return { type: "heading", level: parseInt(tag[1]), children };
  if (tag === "ul") return { type: "list", listType: "unordered", children };
  if (tag === "ol") return { type: "list", listType: "ordered", children };
  if (tag === "li") return { type: "list-item", children };
  if (tag === "a") return { type: "link", url: el.getAttribute("href") || "", children };

  // Fallback: wrap in paragraph if it has children
  if (children.length > 0) return { type: "paragraph", children };
  return null;
}

function flattenInline(el: HTMLElement, flags: Record<string, boolean>): any {
  // For simple text content, return a single text node with flags
  if (el.childNodes.length === 1 && el.childNodes[0].nodeType === Node.TEXT_NODE) {
    return { type: "text", value: el.textContent || "", ...flags };
  }
  // For nested formatting (e.g. <strong><em>text</em></strong>)
  const results: any[] = [];
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      if (child.textContent) results.push({ type: "text", value: child.textContent, ...flags });
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const childEl = child as HTMLElement;
      const childTag = childEl.tagName.toLowerCase();
      const extraFlags = { ...flags };
      if (childTag === "strong" || childTag === "b") extraFlags.bold = true;
      if (childTag === "em" || childTag === "i") extraFlags.italic = true;
      const nested = flattenInline(childEl, extraFlags);
      if (Array.isArray(nested)) results.push(...nested);
      else if (nested) results.push(nested);
    }
  }
  return results.length === 1 ? results[0] : results;
}

function processChildren(el: HTMLElement): any[] {
  const results: any[] = [];
  for (const child of Array.from(el.childNodes)) {
    const node = domToNode(child);
    if (node === null) continue;
    if (Array.isArray(node)) results.push(...node);
    else results.push(node);
  }
  return results;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
