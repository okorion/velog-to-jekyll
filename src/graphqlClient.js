import axios from "axios";
import { GRAPHQL_ENDPOINT, USER_AGENT, REQUEST_TIMEOUT } from "./config.js";

const ENDPOINT = GRAPHQL_ENDPOINT || "https://v2.velog.io/graphql";

export async function gqlRequest({ operationName, query, variables }) {
  try {
    const response = await axios.post(
      ENDPOINT,
      { operationName, query, variables },
      {
        timeout: REQUEST_TIMEOUT,
        headers: {
          Accept: "application/json, text/plain, */*",
          "Content-Type": "application/json",
          "User-Agent": USER_AGENT || "Mozilla/5.0",
          "Accept-Encoding": "gzip, compress, deflate, br",
        },
      }
    );

    const { data, errors } = response.data || {};
    if (errors && errors.length) {
      throw new Error(
        `GraphQL ${operationName || "<unknown>"} failed (status ${
          response.status
        }): ${JSON.stringify(errors)}`
      );
    }

    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        `GraphQL ${operationName || "<unknown>"} HTTP ${response.status}`
      );
    }

    return data;
  } catch (error) {
    const status = error.response?.status;
    const gqlErrors = error.response?.data?.errors;
    const statusPart = status ? `status ${status}` : "no-status";
    const errorsPart = gqlErrors ? ` errors: ${JSON.stringify(gqlErrors)}` : "";
    const message = `GraphQL ${
      operationName || "<unknown>"
    } request failed (${statusPart})${errorsPart}`;
    const wrapped = new Error(message);
    wrapped.cause = error;
    throw wrapped;
  }
}
