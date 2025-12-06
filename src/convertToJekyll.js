import fs from "fs/promises";
import path from "path";
import dayjs from "dayjs";
import { POSTS_DIR } from "./config.js";

// Ensure a directory exists (noop if already present).
export async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

// Build Jekyll front matter with the required layout, title, date, and tags.
export function buildFrontMatter({ title, date, tags = [] }) {
  const safeTitle = (title || "").replace(/"/g, '\\"');
  const dateValue = date || new Date();
  const dateStr = dayjs(dateValue).format("YYYY-MM-DD HH:mm:ss ZZ");
  const tagLines = (tags || []).map((tag) => `  - ${tag}`).join("\n");
  const tagsBlock = tagLines || "  - untagged";

  return `---\nlayout: post\ntitle: "${safeTitle}"\ndate: ${dateStr}\ntags:\n${tagsBlock}\n---\n`;
}

// Write the final Markdown file using Jekyll's date-prefixed filename convention.
export async function writePostFile(meta, markdownContent) {
  const postsPath = path.isAbsolute(POSTS_DIR)
    ? POSTS_DIR
    : path.join(process.cwd(), POSTS_DIR);

  await ensureDir(postsPath);

  const datePrefix = dayjs(meta.date || new Date()).format("YYYY-MM-DD");
  const filename = `${datePrefix}-${meta.slug}.md`;
  const filePath = path.join(postsPath, filename);

  await fs.writeFile(filePath, markdownContent, "utf8");
  return filePath;
}
