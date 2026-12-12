const SITE = 'http://pianow.invalid'

// The page to open after logging in. The value comes from the address bar, so anything
// that would lead off this site, or back to the login pages, becomes the home page.
export function safeRedirect(value: string | null | undefined): string {
  if (!value?.startsWith('/')) return '/'
  try {
    // Parsed the way a browser would, which also catches forms like "//other.site" and "/\other.site"
    const url = new URL(value, SITE)
    if (url.origin !== SITE || url.pathname.startsWith('/auth/')) return '/'
    return url.pathname + url.search + url.hash
  } catch {
    return '/'
  }
}
