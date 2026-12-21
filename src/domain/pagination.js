export const pageCount = (total, size) => Math.max(1, Math.ceil(total / size))

export const pageOf = (index, size) => Math.floor(index / size)

/** The items of one page, each with its index in the whole list. */
export const pageItems = (items, page, size) =>
  items.slice(page * size, (page + 1) * size).map((item, i) => ({ item, index: page * size + i }))
