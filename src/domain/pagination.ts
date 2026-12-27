export const pageCount = (total: number, size: number) => Math.max(1, Math.ceil(total / size))

export const pageOf = (index: number, size: number) => Math.floor(index / size)

/** The items of one page, each with its index in the whole list. */
export const pageItems = <T>(items: T[], page: number, size: number) =>
  items.slice(page * size, (page + 1) * size).map((item, i) => ({ item, index: page * size + i }))
