export const GET_USER_SERIES_LIST = `
  query GetUserSeriesList($username: String!) {
    user(username: $username) {
      id
      series_list {
        id
        name
        description
        url_slug
        thumbnail
        updated_at
        posts_count
      }
    }
  }
`;

export const GET_SERIES = `
  query Series($username: String, $url_slug: String) {
    series(username: $username, url_slug: $url_slug) {
      id
      name
      user {
        id
        username
        profile {
          id
          display_name
          short_bio
          thumbnail
          profile_links
        }
      }
      series_posts {
        id
        index
        post {
          id
          title
          thumbnail
          short_description
          url_slug
          released_at
        }
      }
    }
  }
`;

export const READ_POST = `
  query ReadPost($username: String, $url_slug: String) {
    post(username: $username, url_slug: $url_slug) {
      id
      title
      released_at
      updated_at
      tags
      body
      short_description
      is_markdown
      is_private
      is_temp
      thumbnail
      comments_count
      url_slug
      likes
      liked
      user {
        id
        username
        is_followed
        profile {
          id
          display_name
          thumbnail
          short_bio
          profile_links
        }
        velog_config {
          title
        }
      }
      series {
        id
        name
        url_slug
        series_posts {
          id
          post {
            id
            title
            url_slug
            user {
              id
              username
            }
          }
        }
      }
      linked_posts {
        previous {
          id
          title
          url_slug
          user {
            id
            username
          }
        }
        next {
          id
          title
          url_slug
          user {
            id
            username
          }
        }
      }
    }
  }
`;

export const GET_USER_POSTS = `
  query GetUserPosts($username: String!, $limit: Int, $cursor: ID) {
    posts(username: $username, limit: $limit, cursor: $cursor) {
      id
      title
      url_slug
      released_at
      short_description
      thumbnail
    }
  }
`;
