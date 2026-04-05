/**
 * Minimal custom image loader to avoid edge image optimization requests.
 * Keeps URLs stable for long-term CDN caching.
 */
export default function imageLoader({ src }) {
  return src
}
