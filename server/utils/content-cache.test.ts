import { describe, expect, it } from 'vitest'
import { contentKey } from './content-cache'

describe('contentKey', () => {
  it('keeps slugs that differ only in punctuation apart', () => {
    expect(contentKey('/api/content/products/a-b')).not.toBe(contentKey('/api/content/products/ab'))
  })
  it('includes the query string', () => {
    expect(contentKey('/api/content/posts?page=1')).not.toBe(contentKey('/api/content/posts?page=2'))
  })
  it('is word-characters only, so Nitro does not rewrite it', () => {
    expect(contentKey('/api/content/products/i-huris?x=1')).toMatch(/^\w+$/)
  })
})
