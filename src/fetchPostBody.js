import { gqlRequest } from "./graphqlClient.js";
import { VELOG_USERNAME } from "./config.js";
import { READ_POST } from "./queries.js";

export async function fetchPostBody(url_slug) {
  const res = await gqlRequest({
    operationName: "ReadPost",
    query: READ_POST,
    variables: {
      username: VELOG_USERNAME,
      url_slug,
    },
  });

  const p = res?.post;
  if (!p) return null;

  return {
    id: p.id,
    title: p.title,
    body: p.body,
    is_markdown: p.is_markdown,
    released_at: p.released_at,
    updated_at: p.updated_at,
    tags: p.tags,
    short_description: p.short_description,
    thumbnail: p.thumbnail,
    url_slug: p.url_slug,
    is_private: p.is_private,
    is_temp: p.is_temp,
    series: p.series,
  };
}
