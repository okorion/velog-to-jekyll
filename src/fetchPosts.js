import { VELOG_USERNAME } from "./config.js";
import { gqlRequest } from "./graphqlClient.js";

// Paginate through Velog posts (max 100 per request enforced by API).
export async function fetchAllPosts() {
  const query = `
    query($username: String!, $limit: Int!, $cursor: ID) {
      posts(username: $username, limit: $limit, cursor: $cursor) {
        id
        title
        url_slug
        released_at
        updated_at
        tags
      }
    }
  `;

  const allPosts = [];
  let cursor = null;
  const limit = 100;

  while (true) {
    const data = await gqlRequest({
      operationName: "Posts",
      query,
      variables: { username: VELOG_USERNAME, limit, cursor },
    });

    const posts = data?.posts ?? [];
    if (!posts.length) break;

    allPosts.push(...posts);
    cursor = posts[posts.length - 1].id;
  }

  return allPosts;
}

// Backward-compatible alias used by the main script.
export const fetchPosts = fetchAllPosts;
