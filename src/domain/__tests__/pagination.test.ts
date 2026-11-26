import { describe, expect, it } from 'vitest';
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS, paginateItems } from '../pagination';

describe('paginateItems', () => {
  const sample = Array.from({ length: 12 }, (_, index) => ({ id: index + 1 }));

  it('defaults to page size 5 with 1-based range bounds', () => {
    expect(DEFAULT_PAGE_SIZE).toBe(5);
    expect(PAGE_SIZE_OPTIONS).toEqual([5, 10, 20]);

    const page1 = paginateItems(sample, 1, DEFAULT_PAGE_SIZE);
    expect(page1).toEqual({
      items: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }],
      currentPage: 1,
      pageSize: 5,
      totalItems: 12,
      totalPages: 3,
      startItem: 1,
      endItem: 5,
    });

    const page3 = paginateItems(sample, 3, 5);
    expect(page3).toEqual({
      items: [{ id: 11 }, { id: 12 }],
      currentPage: 3,
      pageSize: 5,
      totalItems: 12,
      totalPages: 3,
      startItem: 11,
      endItem: 12,
    });
  });

  it('supports page sizes 10 and 20 and clamps out-of-range pages', () => {
    const size10 = paginateItems(sample, 2, 10);
    expect(size10.items).toEqual([{ id: 11 }, { id: 12 }]);
    expect(size10.totalPages).toBe(2);
    expect(size10.startItem).toBe(11);
    expect(size10.endItem).toBe(12);

    const size20 = paginateItems(sample, 99, 20);
    expect(size20.currentPage).toBe(1);
    expect(size20.totalPages).toBe(1);
    expect(size20.items).toHaveLength(12);
    expect(size20.startItem).toBe(1);
    expect(size20.endItem).toBe(12);
  });

  it('handles empty arrays cleanly', () => {
    expect(paginateItems([], 2, 5)).toEqual({
      items: [],
      currentPage: 1,
      pageSize: 5,
      totalItems: 0,
      totalPages: 1,
      startItem: 0,
      endItem: 0,
    });
  });
});
