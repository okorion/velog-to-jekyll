import fetch from "node-fetch";
import { GRAPHQL_ENDPOINT, VELOG_USERNAME } from "./config.js";

// Fetch the full body for a single post using url_slug.
const POST_QUERY = `
  query Post($username: String!, $url_slug: String!) {
    post(username: $username, url_slug: $url_slug) {
      title
      body
      tags
      released_at
      updated_at
    }
  }
`;

export async function fetchPostBody(urlSlug) {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: POST_QUERY,
      variables: { username: VELOG_USERNAME, url_slug: urlSlug },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Failed to fetch post body for ${urlSlug}: ${response.status} ${text}`
    );
  }

  const { data, errors } = await response.json();
  if (errors && errors.length) {
    throw new Error(`GraphQL errors for ${urlSlug}: ${JSON.stringify(errors)}`);
  }

  if (!data?.post) {
    throw new Error(`Post not found for slug: ${urlSlug}`);
  }

  return data.post;
}
