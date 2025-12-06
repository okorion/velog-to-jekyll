import { VELOG_USERNAME } from "./config.js";
import { gqlRequest } from "./graphqlClient.js";
import { GET_USER_POSTS } from "./queries.js";

export async function fetchAllStandalonePosts() {
  console.log(`Fetching standalone posts for @${VELOG_USERNAME} ...`);

  const limit = 30;
  let cursor = null;
  let all = [];

  while (true) {
    const res = await gqlRequest({
      operationName: "GetUserPosts",
      query: GET_USER_POSTS,
      variables: {
        username: VELOG_USERNAME,
        limit,
        cursor,
      },
    });

    const posts = res?.posts ?? [];
    if (posts.length === 0) break;

    all = all.concat(posts);
    cursor = posts[posts.length - 1].id;
  }

  console.log(`Standalone posts collected: ${all.length}`);
  return all;
}
