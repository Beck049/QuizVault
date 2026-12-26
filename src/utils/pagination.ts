export type PaginationItem = number | 'ellipsis-left' | 'ellipsis-right'

function pageRange(first: number, last: number): number[] {
  return Array.from({ length: last - first + 1 }, (_, index) => first + index)
}

export function getPaginationItems(
  currentPage: number,
  totalPages: number,
  maxVisibleItems = 7,
): PaginationItem[] {
  if (!Number.isSafeInteger(totalPages) || totalPages < 1) return []
  const page = Number.isFinite(currentPage)
    ? Math.max(1, Math.min(totalPages, Math.trunc(currentPage)))
    : 1
  // Five slots can represent both endpoints, the current page and both gaps.
  const limit = Number.isSafeInteger(maxVisibleItems) ? Math.max(5, maxVisibleItems) : 7
  if (totalPages <= limit) return pageRange(1, totalPages)
  const middleCount = limit - 4
  const first = page - Math.floor((middleCount - 1) / 2)
  const last = first + middleCount - 1

  if (first <= 2) return [...pageRange(1, limit - 2), 'ellipsis-right', totalPages]
  if (last >= totalPages - 1)
    return [1, 'ellipsis-left', ...pageRange(totalPages - limit + 3, totalPages)]
  return [1, 'ellipsis-left', ...pageRange(first, last), 'ellipsis-right', totalPages]
}
