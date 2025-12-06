import dayjs from "dayjs";
import { slugify } from "./slugify.js";

// Merge series posts and standalone posts, dedupe by id or url_slug (fallback to slugified title), and sort by released_at desc.
export function mergePosts(seriesPosts, standalonePosts) {
  const merged = new Map();

  const ingest = (post, source) => {
    const key = post.id || post.url_slug || slugify(post.title);
    if (!key) return;
    if (merged.has(key)) return; // keep first occurrence (series preferred when fed first)
    merged.set(key, { ...post, source });
  };

  // Prioritize series posts by ingesting them first
  (seriesPosts || []).forEach((p) => ingest(p, "series"));
  (standalonePosts || []).forEach((p) => ingest(p, "standalone"));

  const list = Array.from(merged.values());

  list.sort((a, b) => {
    const dateA = a.released_at ? dayjs(a.released_at) : dayjs(0);
    const dateB = b.released_at ? dayjs(b.released_at) : dayjs(0);
    return dateB.valueOf() - dateA.valueOf();
  });

  return list;
}
