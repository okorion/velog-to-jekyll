import fs from "fs/promises";
import path from "path";
import dayjs from "dayjs";
import { POSTS_DIR, VELOG_USERNAME } from "./config.js";

const ensureDir = async (dirPath) => {
  await fs.mkdir(dirPath, { recursive: true });
};

const quote = (value) => (value ?? "").toString().replace(/"/g, '\\"');

const toInlineArray = (items = []) =>
  `[${(items || [])
    .filter(Boolean)
    .map((t) => `"${quote(t)}"`)
    .join(", ")}]`;

const buildFrontMatter = ({
  title,
  releasedAt,
  updatedAt,
  slug,
  tags,
  description,
  thumbnail,
  series,
  images,
}) => {
  const dateValue = releasedAt || new Date().toISOString();
  const lines = ["---", `title: "${quote(title)}"`, `date: "${dateValue}"`];

  if (updatedAt) lines.push(`updated: "${updatedAt}"`);

  lines.push('categories: ["velog"]');
  lines.push(`tags: ${toInlineArray(tags)}`);

  if (description) lines.push(`description: "${quote(description)}"`);
  if (thumbnail) lines.push(`thumbnail: "${quote(thumbnail)}"`);

  lines.push(`velog_slug: "${quote(slug)}"`);
  lines.push(`velog_url: "https://velog.io/@${VELOG_USERNAME}/${quote(slug)}"`);

  if (series) {
    lines.push("series:");
    if (series.id) lines.push(`  id: "${quote(series.id)}"`);
    if (series.name) lines.push(`  name: "${quote(series.name)}"`);
    if (series.url_slug) lines.push(`  url_slug: "${quote(series.url_slug)}"`);
  }

  if (images && images.length) {
    lines.push("images:");
    images.forEach((img) => lines.push(`  - "${quote(img)}"`));
  }

  lines.push("---", "");

  return lines.join("\n");
};

export async function saveMarkdown({
  slug,
  title,
  body,
  tags = [],
  description,
  thumbnail,
  releasedAt,
  updatedAt,
  series,
  images = [],
}) {
  const date = releasedAt ? dayjs(releasedAt) : dayjs();
  const datePrefix = date.format("YYYY-MM-DD");
  const filename = `${datePrefix}-${slug}.md`;

  await ensureDir(POSTS_DIR);

  const frontMatter = buildFrontMatter({
    title,
    releasedAt,
    updatedAt,
    slug,
    tags,
    description,
    thumbnail,
    series,
    images,
  });

  const content = body || "";
  const filePath = path.join(POSTS_DIR, filename);
  const finalContent = `${frontMatter}${
    content.startsWith("\n") ? "" : "\n"
  }${content}`;

  await fs.writeFile(filePath, finalContent, "utf8");
  return filePath;
}
