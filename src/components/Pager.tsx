import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

// Client-side paging of a list the page already loaded.
// shortcut: every row is still fetched; switch the API to LIMIT/OFFSET when a list reaches thousands of rows.
export function usePaged<T>(items: T[] | undefined, size = 20) {
  const list = items || [];
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(list.length / size));
  useEffect(() => setPage(1), [list.length]); // new search/filter → back to page 1
  const p = Math.min(page, pages);
  return { rows: list.slice((p - 1) * size, p * size), page: p, pages, setPage, total: list.length, size };
}

export function Pager({ page, pages, setPage, total, size }: Omit<ReturnType<typeof usePaged>, "rows">) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-2 px-2 py-3 text-sm text-muted-foreground">
      <span>
        {(page - 1) * size + 1}–{Math.min(page * size, total)} of {total}
      </span>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </Button>
        <span aria-live="polite">
          Page {page} of {pages}
        </span>
        <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>
          Next
        </Button>
      </div>
    </nav>
  );
}
