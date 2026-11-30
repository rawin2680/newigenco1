import { isDeepStrictEqual } from 'node:util'
import detailExport from './product-details-import.json'
import schema from './api/product/content-types/product/schema.json'

const uid = 'api::product.product'
const fields = Object.keys(schema.attributes).filter(field => field !== 'blocks' && field !== 'image')

export function canRestoreProductDetails(draft: any, published: any) {
  return Boolean(draft && published && draft.blocks == null && published.blocks == null &&
    draft.image?.id === published.image?.id &&
    fields.every(field => isDeepStrictEqual(draft[field], published[field])))
}

export async function restorePublishedProductDetails(strapi: any) {
  try {
    const store = strapi.store({ type: 'core', name: 'igenco', key: 'product-details-restore-v1' })
    if (await store.get()) return

    const products = strapi.documents(uid)
    let restored = 0
    for (const { slug, blocks } of detailExport) {
      await strapi.db.transaction(async () => {
        const published = await products.findFirst({
          filters: { slug }, status: 'published', populate: 'image'
        })
        if (!published) return

        const draft = await products.findOne({
          documentId: published.documentId, status: 'draft', populate: 'image'
        })
        if (!canRestoreProductDetails(draft, published)) return

        await products.update({
          documentId: published.documentId,
          data: { blocks },
          status: 'published'
        })
        restored++
      })
    }
    await store.set({ value: true })
    strapi.log.info(`[IGENCO] Restored product details for ${restored} of ${detailExport.length} existing products`)
  } catch {
    strapi.log.warn('[IGENCO] Product detail restoration did not finish and can retry on the next startup')
  }
}
