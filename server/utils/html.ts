import sanitizeHtml from 'sanitize-html'

/**
 * Sanitizes CMS rich text (CKEditor HTML) before it is rendered with v-html.
 * Same allow-list as the WordPress migration (scripts/migrate-wp/transform.mjs),
 * plus link rel/target. Images must end up on the same-origin /media proxy —
 * anything else is dropped so the browser never requests another host (CLAUDE.md rule 4).
 */
const ALLOWED_TAGS = [
  'p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'blockquote',
  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'figure', 'figcaption', 'br',
]

const UPLOADS_RE = /^(?:https?:\/\/[^/]+)?\/uploads\/([A-Za-z0-9._/-]+)$/

/** `/uploads/x.png` or `https://cms/uploads/x.png` → `/media/x.png`; anything else → null. */
export function toMediaSrc(src: string | undefined): string | null {
  if (!src) return null
  if (/^\/media\/[A-Za-z0-9._/-]+$/.test(src) && !src.includes('..')) return src
  const m = UPLOADS_RE.exec(src)
  if (!m || m[1]!.includes('..')) return null
  return `/media/${m[1]}`
}

export function sanitizeBody(html: string | null | undefined): string {
  if (!html) return ''
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: { a: ['href', 'rel', 'target'], img: ['src', 'alt'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesAppliedToAttributes: ['href'],
    disallowedTagsMode: 'discard',
    transformTags: {
      h1: 'h2',
      h5: 'h4',
      h6: 'h4',
      a: (tagName, attribs) => {
        const out: Record<string, string> = {}
        if (attribs.href) out.href = attribs.href
        if (attribs.target === '_blank') out.target = '_blank'
        out.rel = 'noopener'
        return { tagName, attribs: out }
      },
      img: (tagName, attribs) => {
        const src = toMediaSrc(attribs.src)
        return { tagName, attribs: src ? { src, alt: attribs.alt ?? '' } : {} }
      },
    },
    // An <img> whose src was rejected above has no src left → drop it.
    exclusiveFilter: frame => frame.tag === 'img' && !frame.attribs.src,
  })
}
