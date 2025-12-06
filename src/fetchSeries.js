import { gqlRequest } from "./graphqlClient.js";
import { VELOG_USERNAME } from "./config.js";
import { GET_USER_SERIES_LIST } from "./queries.js";

export async function fetchSeries() {
  const res = await gqlRequest({
    operationName: "GetUserSeriesList",
    query: GET_USER_SERIES_LIST,
    variables: { username: VELOG_USERNAME },
  });

  const user = res?.user;
  if (!user || !user.series_list) return [];

  return user.series_list.map((s) => ({
    id: s.id,
    name: s.name,
    url_slug: s.url_slug,
    thumbnail: s.thumbnail,
    posts_count: s.posts_count,
  }));
}
