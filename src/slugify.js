// Convert arbitrary text into a lowercase, hyphen-separated slug.
export function slugify(text) {
  const normalized = (text || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip accents
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase();

  const slug = normalized.replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "post";
}
