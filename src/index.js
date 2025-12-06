import { fetchSeries } from "./fetchSeries.js";
import { fetchSeriesPosts } from "./fetchSeriesPosts.js";
import { fetchAllStandalonePosts } from "./fetchStandalonePosts.js";
import { fetchPostBody } from "./fetchPostBody.js";
import { convertToMarkdown } from "./convertToMarkdown.js";
import { downloadImages } from "./downloadImages.js";
import { saveMarkdown } from "./saveMarkdown.js";
import { VELOG_USERNAME } from "./config.js";
import { slugify } from "./slugify.js";

const dedupePosts = (seriesPosts, standalonePosts) => {
  const map = new Map();
  const add = (post, source) => {
    const slug = post.url_slug || slugify(post.title);
    if (!slug) return;
    if (map.has(slug)) return;
    map.set(slug, { ...post, url_slug: slug, source });
  };

  (seriesPosts || []).forEach((p) => add(p, "series"));
  (standalonePosts || []).forEach((p) => add(p, "standalone"));

  return Array.from(map.values());
};

async function main() {
  try {
    console.log(`Fetching series for @${VELOG_USERNAME} ...`);
    const seriesList = await fetchSeries();
    console.log(`Series discovered: ${seriesList.length}`);

    const allSeriesPosts = [];
    for (const series of seriesList) {
      console.log(
        `Series "${series.name}" (${series.url_slug}) posts fetching...`
      );
      try {
        const posts = await fetchSeriesPosts(series);
        console.log(
          `Series "${series.name}" (${series.url_slug}) posts: ${posts.length}`
        );
        posts.forEach((post) =>
          allSeriesPosts.push({
            ...post,
            series_slug: series.url_slug,
            series_name: series.name,
          })
        );
      } catch (error) {
        console.warn(
          `Series fetch failed ${series.url_slug}: ${error.message}`
        );
      }
    }

    const standalonePosts = await fetchAllStandalonePosts();

    const merged = dedupePosts(allSeriesPosts, standalonePosts);
    console.log(`Unique posts merged: ${merged.length}`);

    for (const meta of merged) {
      const slug = meta.url_slug || slugify(meta.title);
      console.log(`Processing post: ${meta.title} (${slug})`);

      const full = await fetchPostBody(slug);
      if (!full || full.is_private || full.is_temp) {
        console.log(`Skipping (private/temp or missing): ${slug}`);
        continue;
      }

      const rawBody = full.body || "";
      const markdownBody = full.is_markdown
        ? rawBody
        : await convertToMarkdown(rawBody);

      const { processedMarkdown, localImages } = await downloadImages({
        markdown: markdownBody,
        slug: full.url_slug,
      });

      try {
        const savedPath = await saveMarkdown({
          title: full.title || meta.title || slug,
          slug: full.url_slug,
          body: processedMarkdown,
          tags: full.tags,
          description: full.short_description,
          thumbnail: full.thumbnail,
          releasedAt: full.released_at || meta.released_at,
          updatedAt: full.updated_at,
          series: full.series,
          images: localImages,
        });
        console.log(`Saved -> ${savedPath}`);
      } catch (error) {
        console.warn(`Failed to save ${slug}: ${error.message}`);
      }
    }

    console.log("All posts processed.");
  } catch (error) {
    console.error("Unexpected error during conversion:", error);
    process.exit(1);
  }
}

main();
