import { VELOG_USERNAME } from "./config.js";
import { gqlRequest } from "./graphqlClient.js";
import { GET_USER_SERIES_LIST } from "./queries.js";

// Fetch all series for the given user. Returns an array of series meta.
export async function fetchSeriesList() {
  const data = await gqlRequest({
    operationName: "GetUserSeriesList",
    query: GET_USER_SERIES_LIST,
    variables: { username: VELOG_USERNAME },
  });
  return data?.user?.series_list ?? [];
}
