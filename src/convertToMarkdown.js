import TurndownService from "turndown";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

turndown.addRule("fencedPreCode", {
  filter: (node) =>
    node.nodeName === "PRE" && node.firstChild?.nodeName === "CODE",
  replacement: (content, node) => {
    const codeNode = node.firstChild;
    const languageClass =
      (codeNode.getAttribute && codeNode.getAttribute("class")) || "";
    const lang = (languageClass.match(/language-([\w-]+)/i) || [])[1] || "";
    const codeText = codeNode.textContent || "";
    return `\n\n\`\`\`${lang}\n${codeText.trim()}\n\`\`\`\n\n`;
  },
});

const stripInlineStyles = (html) =>
  (html || "")
    .replace(/\sstyle="[^"]*"/gi, "")
    .replace(/\sstyle='[^']*'/gi, "");

export function convertHtmlToMarkdown(html) {
  if (!html) return "";
  const cleaned = stripInlineStyles(html);
  return turndown.turndown(cleaned);
}

export function convertToMarkdown(html) {
  return convertHtmlToMarkdown(html);
}
