"use client";
import { useEffect, useState } from "react";
import { n } from "@/lib/format";

export const PAGE_SIZE = 40;

/**
 * Show a long list 40 at a time. `resetKey` (the search text, the chosen filter…) takes it back to the
 * first 40 whenever it changes.
 */
export function useShowMore<T>(items: T[], resetKey: string, pageSize = PAGE_SIZE) {
  const [limit, setLimit] = useState(pageSize);
  useEffect(() => setLimit(pageSize), [resetKey, pageSize]);
  return {
    visible: items.slice(0, limit),
    rest: Math.max(0, items.length - limit),
    more: () => setLimit((l) => l + pageSize),
  };
}

export function ShowMoreButton({ rest, onClick, className = "" }: { rest: number; onClick: () => void; className?: string }) {
  if (rest <= 0) return null;
  return (
    <div className={`flex justify-center ${className}`}>
      <button type="button" className="btn-ghost" onClick={onClick}>
        نمایش بیشتر ({n(rest)} مورد دیگر)
      </button>
    </div>
  );
}
