import exportedDetails from './product-details-import.json'

const detailsBySlug = new Map(exportedDetails.map(({ slug, blocks }) => [slug, blocks]))

export function productDetailBlocks(product: { slug?: string | null; blocks?: unknown }) {
  // An explicit empty array is an editorial choice. Only unset CMS data uses the export.
  return product.blocks ?? detailsBySlug.get(product.slug ?? '') ?? null
}
