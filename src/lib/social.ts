/**
 * Contact links people put on their profile. Users paste whatever they have —
 * a full URL, a share link with tracking junk, or just "@nick" — and we keep only
 * the handle, so the stored value is clean and links are always built by us.
 */

export interface Socials {
  instagram: string | null
  facebook: string | null
  contactEmail: string | null
}

const IG_HANDLE = /^[a-z0-9._]{1,30}$/
// Facebook usernames: letters, digits and dots, min 5 chars. profile.php?id=… keeps the numeric id.
const FB_HANDLE = /^[a-z0-9.]{5,50}$/i

function stripUrl(raw: string, hosts: string[]): string | null {
  let value = raw.trim()
  if (!value) return null
  // Anything with a slash or a dot-domain in front is a link, with or without https://
  if (/^https?:\/\//i.test(value) || /^[a-z0-9.-]+\.[a-z]{2,}\//i.test(value)) {
    try {
      const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
      const host = url.hostname.toLowerCase().replace(/^(www|m|web)\./, '')
      if (!hosts.includes(host)) return null
      if (url.pathname === '/profile.php') return url.searchParams.get('id') ? `id:${url.searchParams.get('id')}` : null
      value = url.pathname.split('/').filter(Boolean)[0] ?? ''
    } catch {
      return null
    }
  }
  return value.replace(/^@/, '')
}

/** "https://www.instagram.com/tomas.k/?igsh=…" | "@tomas.k" | "tomas.k" → "tomas.k" */
export function parseInstagram(raw: string): string | null {
  const handle = stripUrl(raw, ['instagram.com', 'instagr.am'])?.toLowerCase()
  if (!handle || handle.startsWith('id:')) return null
  if (['p', 'reel', 'reels', 'stories', 'explore'].includes(handle)) return null
  return IG_HANDLE.test(handle) ? handle : null
}

/** "facebook.com/tomas.kotik" → "tomas.kotik", "facebook.com/profile.php?id=123" → "id:123" */
export function parseFacebook(raw: string): string | null {
  const handle = stripUrl(raw, ['facebook.com', 'fb.com'])
  if (!handle) return null
  if (/^id:\d{5,20}$/.test(handle)) return handle
  if (/^\d{5,20}$/.test(handle)) return `id:${handle}`
  return FB_HANDLE.test(handle) && !['share', 'groups', 'pages', 'people'].includes(handle.toLowerCase())
    ? handle
    : null
}

export function parseEmail(raw: string): string | null {
  const value = raw.trim().toLowerCase()
  if (!value) return null
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 254 ? value : null
}

export const instagramUrl = (handle: string) => `https://instagram.com/${handle}`
export const facebookUrl = (handle: string) =>
  handle.startsWith('id:') ? `https://facebook.com/profile.php?id=${handle.slice(3)}` : `https://facebook.com/${handle}`
export const facebookLabel = (handle: string) => (handle.startsWith('id:') ? 'Facebook profil' : handle)

export const hasSocials = (s: Partial<Socials>) => Boolean(s.instagram || s.facebook || s.contactEmail)
