/**
 * Only web URLs on a different origin open in a new tab. Relative links,
 * fragments and application protocols keep their native behavior.
 * @param {string | URL | null | undefined} href
 * @param {URL} page
 */
export function isExternalWebLink(href, page) {
  if (!href) return false;
  try {
    const url = new URL(href, page);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      url.origin !== page.origin
    );
  } catch {
    return false;
  }
}
