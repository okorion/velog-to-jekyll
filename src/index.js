import { fetchAllPosts } from "./fetchPosts.js";
import { fetchPostBody } from "./fetchPostBody.js";
import { downloadAndReplaceImages } from "./downloadImages.js";
import { buildFrontMatter, writePostFile } from "./convertToJekyll.js";
import { VELOG_USERNAME } from "./config.js";
import { slugify } from "./slugify.js";

async function main() {
  try {
    console.log(`Fetching posts for @${VELOG_USERNAME} ...`);
    const posts = await fetchAllPosts();
    console.log(`Found ${posts.length} posts.`);

    for (const post of posts) {
      const urlSlug = post.url_slug;
      console.log(`Processing: ${post.title} (${urlSlug})`);

      const detailed = await fetchPostBody(urlSlug);
      const releasedAt = detailed.released_at || post.released_at || new Date();
      const tags = detailed.tags || post.tags || [];
      const slug = slugify(urlSlug || detailed.title);

      const markdownWithLocalImages = await downloadAndReplaceImages(
        detailed.body,
        slug
      );
      const frontMatter = buildFrontMatter({
        title: detailed.title,
        date: releasedAt,
        tags,
      });
      const finalContent = `${frontMatter}\n${markdownWithLocalImages}\n`;

      const savedPath = await writePostFile(
        { slug, date: releasedAt },
        finalContent
      );
      console.log(`Saved -> ${savedPath}`);
    }

    console.log("All posts processed.");
  } catch (error) {
    console.error("Error during conversion:", error);
    process.exitCode = 1;
  }
}

main();
