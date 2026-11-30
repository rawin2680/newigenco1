import exportedDetails from './product-details-import.json'

const detailsBySlug = new Map(exportedDetails.map(({ slug, blocks }) => [slug, blocks]))

export function originalProductDetailBlocks(product: { slug?: string | null; detailRoute?: string | null }) {
  const routeSlug = product.detailRoute?.trim().match(/^\/products\/([^/?#]+)\/?$/)?.[1]
  return detailsBySlug.get(product.slug?.trim().toLowerCase() ?? '') ??
    detailsBySlug.get(routeSlug?.toLowerCase() ?? '') ?? null
}

export function productDetailBlocks(product: Parameters<typeof originalProductDetailBlocks>[0] & { blocks?: unknown }) {
  // An explicit empty array is an editorial choice. Only unset CMS data uses the export.
  return product.blocks ?? originalProductDetailBlocks(product)
}
