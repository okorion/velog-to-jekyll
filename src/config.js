import path from "path";

// Base author handle to crawl.
export const VELOG_USERNAME = process.env.VELOG_USERNAME || "okorion";

export const GRAPHQL_ENDPOINT = "https://v2.velog.io/graphql";

// Local output locations.
export const POSTS_DIR = path.join(process.cwd(), "_posts");
export const IMAGES_DIR = path.join(process.cwd(), "assets", "images");

// Networking defaults to look like a real browser.
export const USER_AGENT = process.env.USER_AGENT || "Mozilla/5.0";
export const REQUEST_TIMEOUT = Number(process.env.REQUEST_TIMEOUT || 20000);
