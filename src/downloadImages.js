import fs from "fs/promises";
import path from "path";
import axios from "axios";
import { IMAGES_DIR } from "./config.js";

const MARKDOWN_IMAGE_REGEX = /!\[[^\]]*?\]\((.*?)\)/g;
const HTML_IMAGE_REGEX = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;

const ensureDir = async (dirPath) => {
  await fs.mkdir(dirPath, { recursive: true });
};

const pickExtension = (urlPath, contentType) => {
  const extFromUrl = path
    .extname((urlPath || "").split("?")[0])
    .replace(/\./, "");
  if (extFromUrl) return extFromUrl;
  if (!contentType) return "jpg";
  const lowered = contentType.toLowerCase();
  if (lowered.includes("png")) return "png";
  if (lowered.includes("gif")) return "gif";
  if (lowered.includes("webp")) return "webp";
  if (lowered.includes("svg")) return "svg";
  if (lowered.includes("jpeg")) return "jpg";
  return "jpg";
};

const collectImageUrls = (content) => {
  const urls = new Set();
  for (const match of content.matchAll(MARKDOWN_IMAGE_REGEX)) {
    if (match[1]) urls.add(match[1]);
  }
  for (const match of content.matchAll(HTML_IMAGE_REGEX)) {
    if (match[1]) urls.add(match[1]);
  }
  return Array.from(urls).filter((u) => /^https?:\/\//i.test(u));
};

export async function downloadImages({ markdown, slug }) {
  if (!markdown || !slug) {
    return { processedMarkdown: markdown || "", localImages: [] };
  }

  const urls = collectImageUrls(markdown);
  if (!urls.length) {
    return { processedMarkdown: markdown, localImages: [] };
  }

  const targetDir = path.join(IMAGES_DIR, slug);
  await ensureDir(targetDir);

  let updated = markdown;
  let counter = 1;
  const localImages = [];

  for (const url of urls) {
    try {
      const response = await axios.get(url, { responseType: "arraybuffer" });
      const parsed = new URL(url);
      const ext = pickExtension(
        parsed.pathname,
        response.headers["content-type"]
      );
      const filename = `${slug}-${counter}.${ext}`;
      const filePath = path.join(targetDir, filename);

      await fs.writeFile(filePath, Buffer.from(response.data));

      const relativePath = path
        .join("assets", "images", slug, filename)
        .replace(/\\/g, "/");
      localImages.push(relativePath);

      const escapedUrl = url.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&");
      const regex = new RegExp(escapedUrl, "g");
      updated = updated.replace(regex, relativePath);

      counter += 1;
    } catch (error) {
      console.warn(`Failed to download image ${url}: ${error.message}`);
    }
  }

  return { processedMarkdown: updated, localImages };
}
