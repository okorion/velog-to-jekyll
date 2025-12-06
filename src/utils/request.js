import axios from "axios";
import { REQUEST_TIMEOUT, USER_AGENT } from "../config.js";

const client = axios.create({
  timeout: REQUEST_TIMEOUT,
  headers: {
    "User-Agent": USER_AGENT,
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Encoding": "gzip, deflate, br",
    "Accept-Language": "en-US,en;q=0.9",
    Connection: "keep-alive",
  },
  maxRedirects: 5,
  decompress: true,
  validateStatus: (status) => status >= 200 && status < 400,
});

export async function get(url, options = {}) {
  const headers = {
    Referer: options.referer || url,
    ...options.headers,
  };

  const response = await client.get(url, {
    ...options,
    responseType: "text",
    transformResponse: [(data) => data],
    headers,
  });

  return response.data;
}
