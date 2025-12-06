import fs from "fs/promises";
import path from "path";
import axios from "axios";
import { IMAGE_BASE_DIR } from "./config.js";
import { ensureDir } from "./convertToJekyll.js";

const IMAGE_REGEX = /!\[[^\]]*?\]\((.*?)\)/g;

function pickExtension(urlPath, contentType) {
  const extFromUrl = path.extname(urlPath || "").replace(/^\./, "");
  if (extFromUrl) return extFromUrl;
  if (!contentType) return "jpg";
  if (contentType.includes("png")) return "png";
  if (contentType.includes("gif")) return "gif";
  if (contentType.includes("webp")) return "webp";
  if (contentType.includes("svg")) return "svg";
  if (contentType.includes("jpeg")) return "jpg";
  return "jpg";
}

// Download remote images referenced in Markdown and rewrite URLs to local paths.
export async function downloadAndReplaceImages(markdown, slug) {
  if (!markdown) return markdown;

  const matches = [...markdown.matchAll(IMAGE_REGEX)];
  if (!matches.length) return markdown;

  const outputDir = path.join(process.cwd(), IMAGE_BASE_DIR);
  await ensureDir(outputDir);

  let updated = markdown;
  let counter = 1;

  for (const match of matches) {
    const fullMatch = match[0];
    const url = match[1];

    if (!/^https?:\/\//i.test(url)) {
      continue; // skip local or relative images
    }

    try {
      const parsed = new URL(url);
      const filename = `${slug}-${counter}.${pickExtension(
        parsed.pathname,
        null
      )}`;
      const filePath = path.join(outputDir, filename);

      const response = await axios.get(url, { responseType: "arraybuffer" });
      const ext = pickExtension(
        parsed.pathname,
        response.headers["content-type"]
      );
      const finalName = ext ? `${slug}-${counter}.${ext}` : filename;
      const finalPath = path.join(outputDir, finalName);

      await fs.writeFile(finalPath, Buffer.from(response.data));

      const localUrl = `/${IMAGE_BASE_DIR}/${finalName}`.replace(/\\/g, "/");
      const replaced = fullMatch.replace(url, localUrl);
      updated = updated.replace(fullMatch, replaced);

      counter += 1;
    } catch (error) {
      console.warn(`Failed to download image ${url}: ${error.message}`);
    }
  }

  return updated;
}
