import fetch from "node-fetch";
import { GRAPHQL_ENDPOINT, VELOG_USERNAME } from "./config.js";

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

  let allPosts = [];
  let cursor = null;
  const limit = 100;

  while (true) {
    const res = await fetch(GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        variables: {
          username: VELOG_USERNAME,
          cursor,
          limit,
        },
      }),
    });

    const json = await res.json();

    if (json.errors) {
      throw new Error(
        "GraphQL error during pagination: " + JSON.stringify(json.errors)
      );
    }

    const posts = json.data.posts;

    if (!posts || posts.length === 0) break;

    allPosts = [...allPosts, ...posts];

    // 다음 페이지 준비
    cursor = posts[posts.length - 1].id;

    // 마지막 페이지 도달
    if (posts.length < limit) break;
  }

  return allPosts;
}

// Backward-compatible alias used by the main script.
export const fetchPosts = fetchAllPosts;
