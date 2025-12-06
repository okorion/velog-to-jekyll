import { gqlRequest } from "./graphqlClient.js";
import { VELOG_USERNAME } from "./config.js";
import { GET_SERIES } from "./queries.js";

export async function fetchSeriesPosts(series) {
  const res = await gqlRequest({
    operationName: "Series",
    query: GET_SERIES,
    variables: {
      username: VELOG_USERNAME,
      url_slug: series.url_slug,
    },
  });

  const s = res?.series;
  if (!s || !s.series_posts) return [];

  return s.series_posts.map((item) => ({
    id: item.post.id,
    title: item.post.title,
    url_slug: item.post.url_slug,
    released_at: item.post.released_at,
    short_description: item.post.short_description,
    thumbnail: item.post.thumbnail,
    series_slug: series.url_slug,
  }));
}
