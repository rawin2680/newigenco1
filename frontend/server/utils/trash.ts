// Soft-delete helpers shared by the delete, restore and trash endpoints.
// A deleted product/news row keeps its slug as "<slug>--deleted-<id>": the original slug is
// free for new rows, and restoring can take it back when nobody has reused it.

const SUFFIX = /--deleted-\d+$/

export const deletedSlug = (slug: string | null | undefined, id: number): string | null =>
  slug ? `${slug.replace(SUFFIX, '')}--deleted-${id}`.slice(0, 190) : null

export const originalSlug = (slug: string | null | undefined): string | null =>
  slug ? slug.replace(SUFFIX, '') || null : null

/** Pick a slug that no other row uses: the wanted one, else wanted-<id>, else null. */
export const freeSlug = async (
  wanted: string | null,
  id: number,
  taken: (slug: string) => Promise<boolean>
): Promise<string | null> => {
  if (!wanted) return null
  if (!(await taken(wanted))) return wanted
  const alt = `${wanted}-${id}`
  return (await taken(alt)) ? null : alt
}

export const TRASH_UIDS = {
  product: 'api::product.product',
  news: 'api::news-article.news-article',
  inquiry: 'api::inquiry.inquiry'
} as const
