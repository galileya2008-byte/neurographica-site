// Convert the editable DOM back to the same Markdown used by public pages.
function wrap(text: string, marker: string) {
  return text.trim() ? text.replace(/^(\s*)([\s\S]*?)(\s*)$/, "$1" + marker + "$2" + marker + "$3") : text;
}

function destination(url: string) {
  return url.replace(/ /g, "%20").replace(/\(/g, "%28").replace(/\)/g, "%29");
}

function render(node: Node): string {
  if (node.nodeType === 3) {
    const s = (node.textContent ?? "").replace(/\u00a0/g, " ");
    if (/^\s*\n\s*$/.test(s) && node.parentElement?.matches("div,ol,ul,blockquote,li")) return "";
    return s.replace(/([\\*_`\[\]<>])/g, "\\$1")
      .replace(/^(#{1,6}|[-+])(?=\s)/gm, "\\$1").replace(/^(\d+)([.)])(?=\s)/gm, "$1\\$2");
  }
  if (!(node instanceof HTMLElement)) return "";
  const tag = node.tagName;
  if (tag === "BR") return "  \n";
  if (tag === "HR") return "\n\n---\n\n";
  if (tag === "PRE") {
    const fence = "`".repeat(Math.max(3, ...Array.from((node.textContent ?? "").matchAll(/`+/g), m => m[0].length + 1)));
    const lang = node.firstElementChild?.className.match(/language-([\w+-]+)/)?.[1] ?? "";
    return "\n\n" + fence + lang + "\n" + node.textContent?.trimEnd() + "\n" + fence + "\n\n";
  }
  if (tag === "CODE") {
    const data = node.textContent ?? "";
    const fence = data.includes("`") ? "`` " : "`";
    return fence + data + fence.trimEnd().padStart(fence.length);
  }
  if (tag === "IMG") return "![" + node.getAttribute("alt") + "](" + destination(node.getAttribute("src") || "") + ")";
  if (tag === "UL" || tag === "OL") {
    const start = Number(node.getAttribute("start") || 1);
    const lines = Array.from(node.children, (li, i) => {
      const prefix = tag === "OL" ? (start + i) + ". " : "- ";
      return prefix + render(li).trim().replace(/\n/g, "\n" + " ".repeat(prefix.length));
    });
    return "\n\n" + lines.join("\n") + "\n\n";
  }
  let body = Array.from(node.childNodes, render).join("");
  if (tag === "A") {
    const href = node.getAttribute("href");
    const title = node.getAttribute("title");
    return href ? "[" + body + "](" + destination(href) + (title ? " " + JSON.stringify(title) : "") + ")" : body;
  }
  if (/^H[1-6]$/.test(tag)) return "\n\n" + "#".repeat(Number(tag[1])) + " " + body.trim() + "\n\n";
  if (tag === "BLOCKQUOTE") return "\n\n" + body.trim().replace(/\n{3,}/g, "\n\n").replace(/^/gm, "> ") + "\n\n";
  if (tag === "DIV" || tag === "P") return "\n\n" + body.trim() + "\n\n";
  if (tag === "STRONG" || tag === "B" || /^(bold|[6-9]00)$/.test(node.style.fontWeight)) body = wrap(body, "**");
  if (tag === "EM" || tag === "I" || node.style.fontStyle === "italic") body = wrap(body, "*");
  return body;
}

export function asMarkdown(root: HTMLElement) {
  return Array.from(root.childNodes, render).join("").replace(/\n{3,}/g, "\n\n").trim();
}
