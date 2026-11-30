import { isDeepStrictEqual } from 'node:util'
import archive from './news-details-import.json'
import schema from './api/news-article/content-types/news-article/schema.json'

const attributes = Object.keys(schema.attributes).filter(key => key !== 'coverImage')

export async function restorePublishedNewsDetails(strapi: any) {
  try {
    const store = strapi.store({ type: 'core', name: 'igenco', key: 'news-details-restore-v1' })
    if (await store.get()) return

    const news = strapi.documents('api::news-article.news-article')
    let restored = 0
    for (const { title, dateText, content, blocks } of archive) {
      await strapi.db.transaction(async () => {
        const published = await news.findFirst({
          filters: { title, dateText }, status: 'published', populate: 'coverImage'
        })
        if (!published || published.content !== content || published.detail != null || published.blocks != null) return

        const draft = await news.findOne({
          documentId: published.documentId, status: 'draft', populate: 'coverImage'
        })
        if (!draft || draft.coverImage?.id !== published.coverImage?.id ||
          !attributes.every(key => isDeepStrictEqual(draft[key], published[key]))) return

        await news.update({
          documentId: published.documentId,
          status: 'published',
          data: { detail: { detailHeading: published.title, newsEditor: {
            legacyId: published.legacyId, slug: published.slug, seoTitle: published.seoTitle ?? '',
            seoDescription: published.seoDescription ?? '', blocks
          } } }
        })
        restored++
      })
    }
    await store.set({ value: true })
    strapi.log.info(`[IGENCO] Restored original content for ${restored} of ${archive.length} news articles`)
  } catch {
    strapi.log.warn('[IGENCO] News restoration can retry on the next startup')
  }
}
