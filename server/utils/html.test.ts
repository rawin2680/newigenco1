import { describe, expect, it } from 'vitest'
import { sanitizeBody, toMediaSrc } from './html'

describe('sanitizeBody', () => {
  const out = sanitizeBody(
    '<p onclick="x">a</p><script>b</script><a href="javascript:alert(1)">c</a>'
    + '<iframe src="//x"></iframe><img src="/uploads/p.png" onerror="y">',
  )

  it('strips scripts, handlers, javascript: links and iframes', () => {
    for (const bad of ['script', 'onclick', 'javascript:', 'iframe', 'onerror']) {
      expect(out).not.toContain(bad)
    }
    expect(out).toContain('<p>a</p>')
    expect(out).toContain('c</a>')
  })

  it('rewrites uploads to the same-origin media proxy', () => {
    expect(out).toContain('src="/media/p.png"')
  })

  it('drops images from any other host', () => {
    const html = sanitizeBody('<p>x</p><img src="https://evil.example/a.png"><img src="//cdn.x/b.png">')
    expect(html).not.toContain('<img')
  })

  it('forces rel=noopener on links', () => {
    expect(sanitizeBody('<a href="https://igenco.co.th" target="_blank">x</a>'))
      .toBe('<a href="https://igenco.co.th" target="_blank" rel="noopener">x</a>')
  })

  it('returns empty string for empty input', () => {
    expect(sanitizeBody(null)).toBe('')
  })
})

describe('toMediaSrc', () => {
  it('maps absolute CMS uploads and rejects traversal', () => {
    expect(toMediaSrc('http://cms:1337/uploads/a.jpg')).toBe('/media/a.jpg')
    expect(toMediaSrc('/uploads/../etc/passwd')).toBeNull()
    expect(toMediaSrc('/media/a.jpg')).toBe('/media/a.jpg')
  })
})
